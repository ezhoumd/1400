# Framegrab

A local web app that saves up to ten YouTube videos per batch for authorized offline viewing. It prepares three videos concurrently, selects QuickTime-compatible H.264 video and AAC audio up to 720p or 1080p, and can prepare matching SRT caption files without making subtitle availability part of the video download.

## Install the macOS app

Open `dist/Framegrab-1.0.0-arm64.dmg`, drag **Framegrab** into Applications, and launch it normally. The app bundles both yt-dlp and FFmpeg, starts its private download service automatically, and does not require Homebrew, Python, a terminal, or a visible localhost address.

This local build is not notarized with an Apple Developer certificate. If macOS blocks the first launch, Control-click **Framegrab**, choose **Open**, then confirm once.

To rebuild the installer:

```bash
npm run app:dmg
```

For desktop-app development:

```bash
npm run app:dev
```

## Requirements

- Node.js 20+
- Python 3

Install `yt-dlp` without Homebrew:

```bash
python3 -m pip install --user --upgrade yt-dlp
```

FFmpeg is installed locally with the project's npm dependencies, so no system package manager is required.

## Run locally

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:5174`. Paste up to ten direct YouTube video URLs, one per line; choose 720p or 1080p; optionally select a caption language; and select **Prepare offline videos**. Up to three videos download concurrently. Completed temporary files are removed after six hours or when the service restarts and the operating system clears its temporary directory.

The MATH 1400 study hub remains at the repository root and normally runs on port 5173, so both apps can run at the same time.

## Production-style local run

```bash
npm run build
npm start
```

## Notes

- Framegrab intentionally disables playlist expansion. Add direct video links one per line for batch preparation.
- Captions download separately as `.srt` files, using creator-provided captions first and automatic captions as a fallback. Keeping subtitles separate prevents a caption conversion failure from breaking the MP4. Put the MP4 and SRT in the same folder; most desktop players let you select the SRT from their subtitle menu.
- The selected resolution is a maximum; if a video has no 1080p stream, the best lower resolution is used.
- Framegrab deliberately prefers H.264 (`avc1`) video and AAC (`mp4a`) audio so the resulting MP4 plays correctly in QuickTime. A lower H.264 resolution may be selected when YouTube offers higher resolutions only as VP9 or AV1.
- Some private, age-restricted, regional, paid, or DRM-protected videos may not be downloadable.
- Download only content you own or have permission to save, and follow YouTube's terms and applicable law.
