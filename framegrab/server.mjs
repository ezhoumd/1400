import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { mkdir, readFile, readdir, rm, stat } from 'node:fs/promises'
import { extname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { spawn } from 'node:child_process'
import { tmpdir } from 'node:os'
import { randomUUID } from 'node:crypto'
import ffmpegPath from 'ffmpeg-static'
import { buildCaptionArgs, buildDownloadArgs, captionLanguages, validateYouTubeUrl } from './lib/download.mjs'

export async function startFramegrabServer(options = {}) {
  const isDev = options.isDev ?? false
  const requestedPort = options.port ?? 5174
  const root = options.root ? resolve(options.root) : resolve('.')
  const ytDlpPath = options.ytDlpPath || process.env.FRAMEGRAB_YTDLP || null
  const executableFfmpegPath = ffmpegPath?.replace('app.asar', 'app.asar.unpacked')
  const jobsRoot = join(tmpdir(), 'framegrab-downloads')
  const jobs = new Map()
  const maxConcurrentJobs = 3
  await mkdir(jobsRoot, { recursive: true })

  let vite
  if (isDev) {
    const { createServer: createViteServer } = await import('vite')
    vite = await createViteServer({ root, server: { middlewareMode: true }, appType: 'spa' })
  }

  const json = (res, status, body) => {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
    res.end(JSON.stringify(body))
  }

  function attachmentHeader(filename, fallback) {
    const safe = filename.replace(/["\\/\r\n]/g, '_')
    const ascii = safe.replace(/[^\x20-\x7E]/g, '_').slice(0, 180) || fallback
    return `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(safe)}`
  }

  const publicJob = job => ({
    id: job.id, status: job.status, quality: job.quality, progress: job.progress,
    speed: job.speed, eta: job.eta, title: job.title, captions: job.captions,
    language: job.language, filename: job.filename, captionFilename: job.captionFilename,
    captionAvailable: Boolean(job.captionFile), captionWarning: job.captionWarning, error: job.error,
  })

  async function readBody(req) {
    let body = ''
    for await (const chunk of req) {
      body += chunk
      if (body.length > 12_000) throw new Error('Request is too large.')
    }
    return JSON.parse(body || '{}')
  }

  function spawnYtDlp(args) {
    return ytDlpPath
      ? spawn(ytDlpPath, args, { stdio: ['ignore', 'pipe', 'pipe'] })
      : spawn('python3', ['-m', 'yt_dlp', ...args], { stdio: ['ignore', 'pipe', 'pipe'] })
  }

  function runJob(job) {
    job.status = 'downloading'
    const outputTemplate = join(job.directory, '%(title).180B [%(id)s].%(ext)s')
    const args = buildDownloadArgs({ url: job.url, quality: job.quality, outputTemplate, ffmpegLocation: executableFfmpegPath })
    const child = spawnYtDlp(args)
    job.process = child
    let errorOutput = ''
    const handleLine = line => {
      if (line.startsWith('meta:')) job.title = line.slice(5).trim()
      if (line.startsWith('file:')) {
        job.file = line.slice(5).trim()
        job.filename = job.file.split('/').pop()
      }
      if (line.startsWith('progress:')) {
        const [percent = '0', speed = '', eta = ''] = line.slice(9).split('|')
        job.progress = Math.min(100, Math.max(0, Number.parseFloat(percent.replace('%', '').trim()) || 0))
        job.speed = speed.trim().replace('Unknown', '')
        job.eta = eta.trim().replace('Unknown', '')
      }
    }
    let stdoutBuffer = ''
    child.stdout.on('data', chunk => {
      stdoutBuffer += chunk.toString()
      const lines = stdoutBuffer.split(/\r?\n/)
      stdoutBuffer = lines.pop() || ''
      lines.forEach(handleLine)
    })
    child.stderr.on('data', chunk => { errorOutput = (errorOutput + chunk.toString()).slice(-5000) })
    child.on('error', error => { job.status = 'error'; job.error = error.message })
    child.on('close', async code => {
      if (stdoutBuffer) handleLine(stdoutBuffer)
      if (code === 0 && job.file) {
        try {
          await stat(job.file)
          job.progress = 100
          if (job.captions) return runCaptionJob(job)
          job.status = 'complete'
        } catch { job.status = 'error'; job.error = 'The download finished but the output file was not found.' }
      } else if (job.status !== 'error') {
        job.status = 'error'
        const useful = errorOutput.split(/\r?\n/).filter(Boolean).pop()
        job.error = useful?.replace(/^ERROR:\s*/, '') || 'yt-dlp could not download this video. It may be private, restricted, or unavailable.'
      }
      scheduleJobs()
    })
  }

  function runCaptionJob(job) {
    job.status = 'captioning'
    job.speed = ''
    job.eta = ''
    const outputTemplate = join(job.directory, 'captions.%(ext)s')
    const args = buildCaptionArgs({ url: job.url, outputTemplate, ffmpegLocation: executableFfmpegPath, language: job.language })
    const child = spawnYtDlp(args)
    job.process = child
    let errorOutput = ''
    child.stdout.resume()
    child.stderr.on('data', chunk => { errorOutput = (errorOutput + chunk.toString()).slice(-3000) })
    child.on('error', error => { job.captionWarning = error.message })
    child.on('close', async code => {
      try {
        const files = await readdir(job.directory)
        const captionName = files.find(name => name.toLowerCase().endsWith('.srt'))
        if (captionName) {
          job.captionFile = join(job.directory, captionName)
          job.captionFilename = `${(job.filename || 'video').replace(/\.[^.]+$/, '')}.${job.language}.srt`
        } else {
          const useful = errorOutput.split(/\r?\n/).filter(Boolean).pop()?.replace(/^ERROR:\s*/, '')
          job.captionWarning = code === 0 ? 'No captions were available in the selected language.' : useful || 'Captions could not be downloaded.'
        }
      } catch { job.captionWarning = 'Captions could not be located after download.' }
      job.status = 'complete'
      scheduleJobs()
    })
  }

  function scheduleJobs() {
    const running = [...jobs.values()].filter(job => job.status === 'downloading' || job.status === 'captioning').length
    const available = Math.max(0, maxConcurrentJobs - running)
    ;[...jobs.values()].filter(job => job.status === 'queued').slice(0, available).forEach(runJob)
  }

  const server = createServer(async (req, res) => {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`)
    try {
      if (req.method === 'POST' && url.pathname === '/api/jobs') {
        const body = await readBody(req)
        const quality = Number(body.quality)
        const urls = Array.isArray(body.urls) ? [...new Set(body.urls)] : body.url ? [body.url] : []
        const captions = body.captions === true
        const language = typeof body.language === 'string' ? body.language : 'en'
        if (!urls.length || urls.length > 10) return json(res, 400, { error: 'Paste between 1 and 10 video links.' })
        if (urls.some(videoUrl => !validateYouTubeUrl(videoUrl))) return json(res, 400, { error: 'Every line must be a valid HTTPS YouTube video link.' })
        if (![720, 1080].includes(quality)) return json(res, 400, { error: 'Choose 720p or 1080p.' })
        if (captions && !captionLanguages.has(language)) return json(res, 400, { error: 'Choose a supported caption language.' })
        if (!executableFfmpegPath) return json(res, 503, { error: 'The bundled FFmpeg binary is unavailable. Reinstall Framegrab.' })
        const created = []
        for (const videoUrl of urls) {
          const id = randomUUID()
          const directory = join(jobsRoot, id)
          await mkdir(directory)
          const job = { id, url: videoUrl, quality, captions, language, directory, status: 'queued', progress: 0, speed: '', eta: '', title: '', createdAt: Date.now() }
          jobs.set(id, job)
          created.push(job)
        }
        scheduleJobs()
        return json(res, 202, { jobs: created.map(publicJob) })
      }
      const match = url.pathname.match(/^\/api\/jobs\/([a-f0-9-]+)(\/file|\/captions)?$/)
      if (req.method === 'GET' && match) {
        const job = jobs.get(match[1])
        if (!job) return json(res, 404, { error: 'Download not found or expired.' })
        if (!match[2]) return json(res, 200, publicJob(job))
        if (match[2] === '/captions') {
          if (job.status !== 'complete' || !job.captionFile) return json(res, 404, { error: 'Captions are not available for this video.' })
          const info = await stat(job.captionFile)
          const filename = job.captionFilename || 'captions.srt'
          res.writeHead(200, { 'Content-Type': 'application/x-subrip; charset=utf-8', 'Content-Length': info.size, 'Content-Disposition': attachmentHeader(filename, 'captions.srt') })
          return createReadStream(job.captionFile).pipe(res)
        }
        if (job.status !== 'complete' || !job.file) return json(res, 409, { error: 'The file is not ready.' })
        const info = await stat(job.file)
        const filename = job.filename || 'video.mp4'
        res.writeHead(200, { 'Content-Type': 'video/mp4', 'Content-Length': info.size, 'Content-Disposition': attachmentHeader(filename, 'video.mp4') })
        return createReadStream(job.file).pipe(res)
      }
      if (url.pathname.startsWith('/api/')) return json(res, 404, { error: 'Not found.' })
      if (vite) return vite.middlewares(req, res)
      const pathname = url.pathname === '/' ? '/index.html' : url.pathname
      let filePath = join(root, 'dist', pathname)
      try { await stat(filePath) } catch { filePath = join(root, 'dist', 'index.html') }
      const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png' }
      res.writeHead(200, { 'Content-Type': types[extname(filePath)] || 'application/octet-stream' })
      res.end(await readFile(filePath))
    } catch (error) {
      json(res, 500, { error: error instanceof Error ? error.message : 'Unexpected server error.' })
    }
  })

  const cleanup = setInterval(async () => {
    const cutoff = Date.now() - 6 * 60 * 60 * 1000
    for (const [id, job] of jobs) if (job.createdAt < cutoff && !['queued', 'downloading', 'captioning'].includes(job.status)) {
      jobs.delete(id)
      await rm(job.directory, { recursive: true, force: true })
    }
  }, 30 * 60 * 1000)

  await new Promise((resolveListen, rejectListen) => {
    server.once('error', rejectListen)
    server.listen(requestedPort, '127.0.0.1', resolveListen)
  })
  const address = server.address()
  const port = typeof address === 'object' && address ? address.port : requestedPort
  let closed = false
  return {
    url: `http://127.0.0.1:${port}`,
    async close() {
      if (closed) return
      closed = true
      clearInterval(cleanup)
      for (const job of jobs.values()) job.process?.kill()
      await vite?.close()
      await new Promise(resolveClose => server.close(resolveClose))
    },
  }
}

const isDirectRun = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url
if (isDirectRun) {
  const instance = await startFramegrabServer({ port: Number(process.env.PORT || 5174), isDev: process.argv.includes('--dev') })
  console.log(`Framegrab ready at ${instance.url}`)
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, async () => {
    await instance.close()
    process.exit(0)
  })
}
