import { FormEvent, useEffect, useMemo, useState } from 'react'

type Quality = 720 | 1080
type JobStatus = 'queued' | 'downloading' | 'captioning' | 'complete' | 'error'

type DownloadJob = {
  id: string
  status: JobStatus
  quality: Quality
  progress: number
  speed: string
  eta: string
  title: string
  captions: boolean
  language: string
  captionAvailable?: boolean
  captionFilename?: string
  captionWarning?: string
  filename?: string
  error?: string
}

const captionLanguages = [
  ['en', 'English'], ['es', 'Spanish'], ['fr', 'French'], ['de', 'German'],
  ['pt', 'Portuguese'], ['ja', 'Japanese'], ['ko', 'Korean'], ['zh', 'Chinese'],
]

function isYouTubeUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be', 'music.youtube.com'].includes(url.hostname.toLowerCase())
  } catch {
    return false
  }
}

function jobStatus(job: DownloadJob) {
  if (job.status === 'queued') return 'Waiting for an open download slot…'
  if (job.status === 'downloading') return `${job.progress.toFixed(1)}% · ${job.speed || 'starting'}${job.eta ? ` · ${job.eta} remaining` : ''}`
  if (job.status === 'captioning') return 'The MP4 is ready. Fetching captions separately so they cannot interrupt the video…'
  if (job.status === 'complete' && job.captionWarning) return `Video ready. ${job.captionWarning}`
  if (job.status === 'complete') return `Video and audio are merged${job.captionAvailable ? '; matching SRT captions are ready' : ''}.`
  return job.error || 'The download could not be completed.'
}

function App() {
  const [links, setLinks] = useState('')
  const [quality, setQuality] = useState<Quality>(1080)
  const [captions, setCaptions] = useState(false)
  const [language, setLanguage] = useState('en')
  const [jobs, setJobs] = useState<DownloadJob[]>([])
  const [message, setMessage] = useState('')
  const activeIds = jobs.filter(job => job.status === 'queued' || job.status === 'downloading' || job.status === 'captioning').map(job => job.id)
  const busy = activeIds.length > 0
  const allFinished = jobs.length > 0 && !busy

  useEffect(() => {
    if (!activeIds.length) return
    const timer = window.setInterval(async () => {
      try {
        const updates = await Promise.all(activeIds.map(async id => {
          const response = await fetch(`/api/jobs/${id}`)
          if (!response.ok) throw new Error('Could not read download status.')
          return response.json() as Promise<DownloadJob>
        }))
        const byId = new Map(updates.map(job => [job.id, job]))
        setJobs(current => current.map(job => byId.get(job.id) || job))
      } catch (error) {
        setMessage(error instanceof Error ? error.message : 'The local service stopped responding.')
      }
    }, 850)
    return () => window.clearInterval(timer)
  }, [activeIds.join(',')])

  const parsedLinks = useMemo(() => [...new Set(links.split(/\r?\n/).map(link => link.trim()).filter(Boolean))], [links])

  async function startDownloads(event: FormEvent) {
    event.preventDefault()
    setMessage('')
    setJobs([])
    if (!parsedLinks.length) return setMessage('Paste at least one YouTube video link.')
    if (parsedLinks.length > 10) return setMessage('You can prepare up to 10 videos in one batch.')
    if (parsedLinks.some(link => !isYouTubeUrl(link))) return setMessage('Every line must be a valid youtube.com or youtu.be video link.')
    try {
      const response = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ urls: parsedLinks, quality, captions, language }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Could not start the downloads.')
      setJobs(data.jobs)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not start the downloads.')
    }
  }

  function reset() {
    setJobs([])
    setLinks('')
    setMessage('')
  }

  return <main>
    <header className="site-header">
      <a className="brand" href="#top" aria-label="Framegrab home"><span className="brand-mark" aria-hidden="true"><i /><i /></span><strong>FRAMEGRAB</strong></a>
      <span className="local-badge"><i /> Runs locally</span>
    </header>

    <section className="hero" id="top">
      <div className="hero-copy">
        <p className="eyebrow">OFFLINE VIDEO UTILITY</p>
        <h1>Keep the videos<br />worth <em>replaying.</em></h1>
        <p className="lede">Save up to ten YouTube videos as QuickTime-ready H.264 MP4s with AAC audio. Add matching SRT captions and prepare three videos at once.</p>

        <form className="download-card" onSubmit={startDownloads}>
          <label htmlFor="video-urls">YouTube video links <span className="label-note">ONE PER LINE · MAX 10</span></label>
          <div className="url-field multi-url-field">
            <span aria-hidden="true">↗</span>
            <textarea id="video-urls" rows={4} value={links} onChange={event => setLinks(event.target.value)} placeholder={'https://youtube.com/watch?v=…\nhttps://youtu.be/…'} disabled={busy} />
            {links && !busy && <button type="button" className="clear" onClick={() => setLinks('')} aria-label="Clear links">×</button>}
          </div>
          <p className="link-count">{parsedLinks.length || 0} / 10 videos</p>

          <fieldset disabled={busy}>
            <legend>Video quality</legend>
            <div className="quality-options">
              <label className={quality === 720 ? 'selected' : ''}><input type="radio" name="quality" value="720" checked={quality === 720} onChange={() => setQuality(720)} /><span><b>720p</b><small>HD · QuickTime H.264</small></span><i aria-hidden="true" /></label>
              <label className={quality === 1080 ? 'selected' : ''}><input type="radio" name="quality" value="1080" checked={quality === 1080} onChange={() => setQuality(1080)} /><span><b>1080p</b><small>Full HD · QuickTime H.264</small></span><i aria-hidden="true" /></label>
            </div>
          </fieldset>

          <fieldset className="caption-settings" disabled={busy}>
            <legend>Captions</legend>
            <label className="caption-toggle">
              <input type="checkbox" checked={captions} onChange={event => setCaptions(event.target.checked)} />
                <span><b>Prepare matching captions</b><small>Downloads a safe SRT file after the MP4 finishes</small></span>
              <i aria-hidden="true" />
            </label>
            {captions && <label className="language-select"><span>Caption language</span><select value={language} onChange={event => setLanguage(event.target.value)}>{captionLanguages.map(([code, name]) => <option value={code} key={code}>{name}</option>)}</select></label>}
          </fieldset>

          {!jobs.length && <button className="primary" type="submit" disabled={!parsedLinks.length}><span>Prepare {parsedLinks.length > 1 ? `${parsedLinks.length} offline videos` : 'offline video'}</span><b aria-hidden="true">↓</b></button>}
          {message && <p className="notice error" role="alert">{message}</p>}

          {!!jobs.length && <div className="batch-panel" aria-live="polite">
            <div className="batch-summary"><span>BATCH PROGRESS</span><b>{jobs.filter(job => job.status === 'complete').length} of {jobs.length} ready</b><small>Up to three downloads run simultaneously.</small></div>
            <div className="job-list">{jobs.map((job, index) => <article className={`job-panel ${job.status}`} key={job.id}>
              <div className="job-heading">
                <span className="job-icon">{job.status === 'complete' ? '✓' : job.status === 'error' ? '!' : index + 1}</span>
                <div><small>{job.status === 'complete' ? 'READY TO SAVE' : job.status === 'error' ? 'DOWNLOAD STOPPED' : job.status === 'queued' ? 'QUEUED' : job.status === 'captioning' ? 'FETCHING CAPTIONS' : 'WORKING LOCALLY'}</small><strong>{job.title || `Video ${index + 1} · ${job.quality}p`}</strong></div>
              </div>
              {(job.status === 'queued' || job.status === 'downloading' || job.status === 'captioning') && <div className="progress-track"><i style={{ width: `${job.status === 'captioning' ? 100 : Math.max(job.status === 'queued' ? 0 : 2, job.progress)}%` }} /></div>}
              <p>{jobStatus(job)}</p>
              {job.status === 'complete' && <div className="result-downloads">
                <a className="save-button" href={`/api/jobs/${job.id}/file`} download={job.filename || 'video.mp4'}>Save MP4 <span>↓</span></a>
                {job.captionAvailable && <a className="caption-button" href={`/api/jobs/${job.id}/captions`} download={job.captionFilename || 'captions.srt'}>Save captions (.SRT) <span>CC</span></a>}
              </div>}
            </article>)}</div>
            {allFinished && <button className="another-batch" type="button" onClick={reset}>Prepare another batch</button>}
          </div>}

          <p className="permission-note"><span>ⓘ</span> Download only videos you own or have permission to save. Each pasted link prepares one video; playlists are not expanded.</p>
        </form>
      </div>

      <aside className="visual" aria-label="Video conversion illustration">
        <div className="orbit orbit-one" /><div className="orbit orbit-two" />
        <div className="video-frame"><div className="frame-top"><span /><span /><span /><b>youtube.com</b></div><div className="frame-picture"><span className="play">▶</span><i className="horizon" /><i className="sun" /></div><div className="frame-lines"><b /><span /><span /></div></div>
        <div className="flow-line"><i>↓</i></div>
        <div className="file-card"><span className="file-icon">MP4<small>+ SRT</small></span><div><b>Ready offline</b><small>video + audio + caption file</small></div><strong>1080</strong></div>
        <span className="visual-tag tag-one">BATCH × 10</span><span className="visual-tag tag-two">CAPTIONS READY</span>
      </aside>
    </section>

    <section className="how-it-works"><p className="eyebrow">THREE SIMPLE STEPS</p><div>
      <article><span>01</span><h2>Paste the links</h2><p>Add one direct YouTube video link per line, with up to ten in a batch.</p></article>
      <article><span>02</span><h2>Choose your extras</h2><p>Pick 720p or 1080p and optionally prepare captions in your preferred language.</p></article>
      <article><span>03</span><h2>Save each MP4</h2><p>Three prepare concurrently, and every finished video gets its own save button.</p></article>
    </div></section>
    <footer><strong>FRAMEGRAB</strong><p>Local utility for personal, authorized offline viewing.</p><span>Built for quiet replays.</span></footer>
  </main>
}

export default App
