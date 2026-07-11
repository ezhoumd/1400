# Penn MATH 1400 Study Hub

A local-first Vite, React, and TypeScript study site for Penn MATH 1400 placement and final preparation. KaTeX, problems, lessons, exam data, and progress tools are bundled locally; the app has no backend, CDN links, analytics, or external API calls.

## 1. Install

```bash
npm install
```

## 2. Start the development server

```bash
npm run dev
```

## 3. Open the local URL

Open the URL Vite prints in the terminal, normally `http://localhost:5173`.

## 4. Create a production build

```bash
npm run build
```

The finished static site is written to `dist/`. To test that build locally, run `npm run preview` and open the displayed local URL.

## 5. Use the site offline

Run `npm install` once while dependencies are available. After that, development and production builds need no internet connection. All lessons, problem banks, KaTeX code, and KaTeX fonts are local. Keep the local Vite or preview server running, then use its localhost URL without internet access. No remote service is contacted by the app.

Progress is stored on the current device in browser `localStorage` under `math1400-study-data`. If storage is unavailable or full, the app continues running, although new progress may not persist.

## 6. Add more problems

- General practice problems: edit `src/practiceBank.ts` and follow the `BankProblem` objects already present.
- Quiz questions: edit `src/quizBank.ts`.
- Placement Companion sets: edit `src/placementCompanion.ts`.
- Old final-style questions: edit `src/oldExamBank.ts`.
- Topic lessons and checkpoints: edit `src/topicContent.ts`.

Give every problem a unique ID. Write mathematical prompts and answers as LaTeX strings, escaping backslashes in TypeScript—for example, `'\\frac{1}{2}'`. Include topic, subtopic, difficulty/source tags, hint, correct answer, worked solution, common mistake, and estimated time where the schema requests them. Run `npm run build` after editing to catch schema or LaTeX-string mistakes.

## 7. Export or import progress

Open **Settings / Reset Data** in the site.

- Choose **Export progress** to save a JSON backup.
- Choose **Import progress** and select a previously exported JSON file to restore it.

Import replaces the current browser data after validating and migrating the saved structure. Export before clearing browser storage, switching browsers, or resetting the study hub.

## Keyboard shortcuts

Problem-solving views support:

- `N` — next problem
- `H` — show or hide the hint
- `S` — show or hide the solution
- `B` — bookmark the active problem

Shortcuts are ignored while typing in an input, textarea, or select control.
