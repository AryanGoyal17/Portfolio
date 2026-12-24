# Reference code, Part 2

Working code, tested against this repo (lint, build, Chromium at 390 and 1440px, both themes) before the plan was written. Paths match where each file goes in the app.

How to use it: when a substep names a file here, start from it instead of writing it again. Adapt names or class names if the repo has moved on, keep the behaviour and the comments, and run Prettier afterwards. Never import from `docs/`.

| File | Used in | Note |
| --- | --- | --- |
| `part2-content.js` | 11.3 | Content to merge into `src/data/`. Not an app file. |
| `src/data/skills.js` | 11.3 | |
| `src/sections/skills/*` | 13.2 | Plain three.js. A React Three Fiber version of the same scene was 247 kB gzipped instead of 136 kB. |
| `src/components/Dialog/*` | 14.1 | Native `<dialog>`. |
| `src/data/answers.js`, `src/lib/ask/*` | 15.3, 16.2 | Relative imports on purpose: the Vercel function has no `@` alias. |
| `api/ask.js`, `scripts/vite-api-dev.mjs` | 16.2 | Tested with a fake Gemini reply. The first real call happens in 16.2. |
| `src/lib/intro.js`, `src/components/Intro/Intro.jsx` | 17.1 | |
| `src/sections/hero/useHeroScan.js` | 17.2 | The Part 1 file with three small changes. |
| `vite.config.js` | 16.2, 18.1 | Final state after both substeps. |
