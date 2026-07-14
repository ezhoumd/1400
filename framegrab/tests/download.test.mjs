import assert from 'node:assert/strict'
import test from 'node:test'
import { buildCaptionArgs, buildDownloadArgs, validateYouTubeUrl } from '../lib/download.mjs'

test('accepts supported YouTube URLs and rejects lookalikes', () => {
  assert.equal(validateYouTubeUrl('https://www.youtube.com/watch?v=abc123'), true)
  assert.equal(validateYouTubeUrl('https://youtu.be/abc123'), true)
  assert.equal(validateYouTubeUrl('http://youtube.com/watch?v=abc123'), false)
  assert.equal(validateYouTubeUrl('https://youtube.com.example.com/watch?v=abc123'), false)
  assert.equal(validateYouTubeUrl('not a url'), false)
})

test('builds a single-video 1080p download with merged audio', () => {
  const args = buildDownloadArgs({ url: 'https://youtu.be/abc123', quality: 1080, outputTemplate: '/tmp/%(title)s.%(ext)s', ffmpegLocation: '/app/ffmpeg' })
  assert.ok(args.includes('--no-playlist'))
  assert.ok(args.includes('--merge-output-format'))
  assert.equal(args[args.indexOf('--ffmpeg-location') + 1], '/app/ffmpeg')
  assert.match(args[args.indexOf('--format') + 1], /bestvideo\[height<=1080\]\[vcodec\^=avc1\].*bestaudio\[acodec\^=mp4a\]/)
  assert.equal(args[args.indexOf('--postprocessor-args') + 1], 'Merger+ffmpeg:-movflags +faststart')
})

test('builds a separate SRT caption download in the requested language', () => {
  const args = buildCaptionArgs({ url: 'https://youtu.be/abc123', outputTemplate: '/tmp/x', language: 'es' })
  assert.ok(args.includes('--skip-download'))
  assert.ok(args.includes('--write-subs'))
  assert.ok(args.includes('--write-auto-subs'))
  assert.ok(args.includes('--convert-subs'))
  assert.ok(!args.includes('--embed-subs'))
  assert.equal(args[args.indexOf('--sub-langs') + 1], 'es')
})

test('maps Chinese to YouTube simplified Chinese captions', () => {
  const args = buildCaptionArgs({ url: 'https://youtu.be/abc123', outputTemplate: '/tmp/x', language: 'zh' })
  assert.equal(args[args.indexOf('--sub-langs') + 1], 'zh-Hans')
})

test('rejects unsupported caption languages', () => {
  assert.throws(() => buildCaptionArgs({ url: 'https://youtu.be/abc123', outputTemplate: '/tmp/x', language: '../../bad' }), /caption language/)
})

test('rejects unsupported quality values', () => {
  assert.throws(() => buildDownloadArgs({ url: 'https://youtu.be/abc123', quality: 2160, outputTemplate: '/tmp/x' }), /Quality/)
})
