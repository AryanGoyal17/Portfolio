# Aryan Goyal — Portfolio

Personal portfolio site for Aryan Goyal (2nd-year B.E. AI & Data Science, TIET Patiala). Audience: internship recruiters first, research labs second. The design idea: **a vision model scanning the page and locking onto what matters** (detection boxes, confidence tags, one scan line), kept professional and easy to read.

The site is built step by step from a numbered plan. Each session gets one substep prompt (e.g. "Step 5.2"). Do only that substep.

## Read before writing code

1. This file.
2. `docs/design-system/README.md` — brand rules, colour/type/motion rules, the detection motif.
3. `docs/design-system/tokens.json` — exact token values (source of truth for colours, type, spacing, radius, shadows, sizes). Component guidelines: `docs/design-system/components/*.md`.
4. `docs/design-spec.md` — section-by-section layout spec for what is designed so far.
5. `docs/design/` — PNG exports of the approved mockups, and `docs/design/reference/*.html`, the mockup source. The reference HTML is for exact values and structure only; it uses a design-tool format (`<x-dc>`, inline styles). Never copy it into the app.

## Stack (decided — do not change)

- React + Vite, **plain JavaScript** (no TypeScript).
- **Tailwind CSS v4** via `@tailwindcss/vite`, reading the design tokens as CSS variables through `@theme`.
- **GSAP** (incl. ScrollTrigger, Flip, etc. from the `gsap` package) for all animation. No second animation library.
- `lucide-react` for icons (1.75 stroke).
- Fonts self-hosted with Fontsource: Space Grotesk, Inter, JetBrains Mono.
- Fonts: display = "Space Grotesk Variable", sans = "Inter Variable", mono = "JetBrains Mono Variable" (Fontsource names; tokens.json uses the plain family names).
- Single page, anchor navigation (`#work`, `#about`, …). **No router.**
- No UI component library. All components hand-built.
- Later steps only (do not install until asked): three / @react-three/fiber / @react-three/drei, cmdk.
- Hosting: Vercel.

## Folder structure

```
src/
  main.jsx, App.jsx
  styles/        tokens.css (generated from tokens.json), base.css, index.css
  components/    reusable UI (DetectionFrame, Button, Chip, …) — one folder per component
  sections/      one component per page section (Navbar, Hero, QuickFacts, Work, Contact, Footer)
  hooks/         custom hooks (useTheme, useActiveSection, useReducedMotion, …)
  context/       ThemeContext
  data/          ALL content as plain JS (site.js, projects.js, links.js)
  lib/           helpers (motion constants, gsap setup)
public/          favicon, resume.pdf placeholder
docs/            design system, spec, mockups (read-only reference)
```

## Rules

- **Never run `git add`, `git commit`, `git push` or any other git command that changes history or the index.** Aryan reviews and commits himself. Read-only git (`git status`, `git diff`) is fine.
- Do only the substep you were given. No drive-by refactors, no extra features.
- No new dependency unless the prompt names it.
- **Content lives only in `src/data/`.** Never hardcode copy in components. Never invent facts, numbers, dates or metrics; keep `[placeholder]` text as given.
- **Use tokens, never raw values.** No hex colours, font names or magic spacing in components; use the Tailwind theme names or CSS variables generated from `tokens.json`.
- Dark is the default theme; light must work equally. Check both.
- Every animation respects `prefers-reduced-motion` (show the final state, no movement) and never hides or delays content.
- Accessibility: real `<a>`/`<button>`, visible focus ring, `aria-label` on icon-only buttons, decorative brackets `aria-hidden`, contrast 4.5:1, touch targets ≥ 44px.
- Mobile first; must work at 375px, 768px, 1024px and 1440px.
- `npm run build` and `npm run lint` must pass at the end of every substep.
- **Reporting:** end with a short summary: files created/changed (paths only), what to check in the browser, anything you were unsure about. Do not paste whole files.

## Commands

- `npm run dev` — dev server
- `npm run build` — production build
- `npm run lint` — ESLint
- `npm run format` — Prettier

## Progress

Current part: **Part 1 — foundation and first screen**.
Completed substeps: substeps till 2.4 have been completed, through 5.1

## Visual checks
- If a dev server is already running at http://localhost:5173, verify each substep's Check items in a new Chrome tab with Claude in Chrome. Do not start another dev server.
- Only open localhost. Report what you saw and anything that looks wrong. Do not change code during a visual check unless asked.
- If no dev server is running, skip the visual check and say so.
- javascript_tool is allowed only on the http://localhost:5173 tab opened for the visual check. Use it only to read layout and style facts (for example getComputedStyle, element sizes, scroll position, document.documentElement.dataset.theme), to toggle the theme, scroll, or emulate a viewport for checks, and to read console state.
- Never use javascript_tool on any other site or tab. Never read or write cookies, localStorage keys unrelated to the theme, or tokens. Never submit forms or make network requests with it, and don't change page code with it. Fix problems in the source files, not in the browser.

## Progress tracking
- At the end of every substep, after lint and build pass, update the "Completed substeps" line in this file to include the substep you just finished (for example "through 4.1"). Change nothing else in this file.
- This applies to every substep, even if the substep prompt doesn't mention it.
- Never run git add, commit or push.