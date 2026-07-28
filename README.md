# MATH 1400 Study Hub

A local-first Vite, React, and TypeScript study site for MATH 1400 placement and final preparation. KaTeX, problems, lessons, exam data, and progress tools are bundled locally; the app has no backend, CDN links, analytics, or external API calls.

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
- Method playbooks for a concept: edit `src/examConcepts.ts`.
- Topic lessons and checkpoints: edit `src/topicContent.ts`.

Give every problem a unique ID. Write mathematical prompts and answers as LaTeX strings, escaping backslashes in TypeScript—for example, `'\\frac{1}{2}'`. Include topic, subtopic, difficulty/source tags, hint, correct answer, worked solution, common mistake, and estimated time where the schema requests them. Run `npm run build` after editing to catch schema or LaTeX-string mistakes.

Prose fields (`detail`, `checks`, `commonMistake`) are rendered as text, with only `$…$` spans typeset. Anything that needs real typesetting belongs in a `math` field, which is passed to KaTeX whole.

### Old exam questions

Each entry in `src/oldExamBank.ts` carries a full teaching record, not just an answer:

- `steps` — the worked solution as ordered `{title, detail, math?}` objects.
- `answer` — the complete conclusion; add `gradedAnswer` and `answerPrompt` when the question has several parts and the answer box should grade only one.
- `checks` — verifications that catch a wrong answer before the paper is handed in.
- `conceptId` — links to a playbook in `src/examConcepts.ts`.
- `errorPatterns` — specific wrong answers with the wrong route named. These take priority over every generic diagnosis rule, so use them for the traps a question is actually built around.

## 7. How answer checking works

`src/mathExpression.ts` converts a LaTeX answer into a plain infix expression, parses it, and evaluates it numerically. `src/answerAnalysis.ts` uses that to compare answers by value rather than by spelling, so `(2x-\sin 2x)/4` is accepted against `x/2-\sin(2x)/4`. Comparison runs in order: literal match, classification words, intervals, numeric value, then sampled function values (which also absorb the `+ C` of an indefinite integral).

When an answer is wrong, `analyzeAnswer` names the specific slip — sign, reciprocal, a missing factorial, degrees for radians, an untested endpoint, differentiating instead of integrating — rather than only reporting that the values differ. A problem's own `errorPatterns` always win over these generic rules.

Both modules are pure functions with no React dependency, so new rules can be checked by calling `analyzeAnswer(response, accepted)` directly.

## 8. Export or import progress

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
