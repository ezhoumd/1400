# Penn MATH 1400 Study Hub

A local, offline-first Vite + React + TypeScript study site for MATH 1400 placement and final preparation. It includes topic review, practice problems, a timed quiz, an exam bank organizer, a mistake log, a KaTeX formula sheet, progress tracking, and reset controls.

## Run locally

```bash
npm install
npm run dev
```

Then open the local address shown by Vite. For a production build, run `npm run build` and serve the generated `dist` directory with any static file server.

No external API, CDN, backend, account, or internet connection is used by the app. KaTeX and its fonts are bundled locally. Study progress is stored in the browser's `localStorage` under `math1400-study-data`.

## Content

The sample curriculum and practice dataset live in `src/data.ts`. Add instructor-provided exam PDFs to `public/exams/` and link them from the exam dataset if desired.
