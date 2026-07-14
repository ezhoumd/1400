const allowedHosts = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be'])
export const captionLanguages = new Set(['en', 'es', 'fr', 'de', 'pt', 'ja', 'ko', 'zh'])

export function validateYouTubeUrl(value) {
  if (typeof value !== 'string' || value.length > 2048) return false
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && allowedHosts.has(url.hostname.toLowerCase())
  } catch {
    return false
  }
}

export function buildDownloadArgs({ url, quality, outputTemplate, ffmpegLocation }) {
  if (!validateYouTubeUrl(url)) throw new Error('Invalid YouTube URL.')
  if (![720, 1080].includes(quality)) throw new Error('Quality must be 720 or 1080.')
  const format = [
    `bestvideo[height<=${quality}][vcodec^=avc1][ext=mp4]+bestaudio[acodec^=mp4a][ext=m4a]`,
    `bestvideo[height<=${quality}][vcodec^=avc1]+bestaudio[acodec^=mp4a]`,
    `best[height<=${quality}][vcodec^=avc1][acodec^=mp4a][ext=mp4]`,
  ].join('/')
  return [
    '--no-playlist', '--newline', '--no-warnings', '--progress',
    '--progress-template', 'download:progress:%(progress._percent_str)s|%(progress._speed_str)s|%(progress._eta_str)s',
    '--print', 'before_dl:meta:%(title)s', '--print', 'after_move:file:%(filepath)s',
    '--merge-output-format', 'mp4',
    ...(ffmpegLocation ? ['--ffmpeg-location', ffmpegLocation] : []),
    '--postprocessor-args', 'Merger+ffmpeg:-movflags +faststart',
    '--format', format, '--output', outputTemplate, url,
  ]
}

export function buildCaptionArgs({ url, outputTemplate, ffmpegLocation, language = 'en' }) {
  if (!validateYouTubeUrl(url)) throw new Error('Invalid YouTube URL.')
  if (!captionLanguages.has(language)) throw new Error('Unsupported caption language.')
  const youtubeLanguage = language === 'zh' ? 'zh-Hans' : language
  return [
    '--no-playlist', '--skip-download', '--no-warnings',
    '--write-subs', '--write-auto-subs', '--sub-langs', youtubeLanguage,
    '--sub-format', 'srt/best', '--convert-subs', 'srt',
    ...(ffmpegLocation ? ['--ffmpeg-location', ffmpegLocation] : []),
    '--output', outputTemplate, url,
  ]
}
