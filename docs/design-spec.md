# Design spec — Part 1 sections

Approved direction: **B v2 "Scan & detect"** (dark default). Mockups: `docs/design/b-v2-desktop.png`, `docs/design/scan-storyboard.png`, `docs/design/mobile-first-screen.png`; values in `docs/design/reference/*.html`. Tokens and rules: `docs/design-system/`.

Sections in page order for Part 1: Navbar → Hero → Quick facts → Selected work → Contact strip → Footer. (About, Skills, Experience, full project list, preloader, ⌘K palette, chatbot and 404 come in later parts. Nav links for those sections exist now and point to anchors that will be added later.)

Global: content container max-width 1200px, side padding 32px (≥1024px) / 20px (<640px) / 24px between. 12-column grid from 1024px. Section spacing 96px desktop, 64px mobile.

## 1. Navbar

- Sticky top, height 72px desktop / 64px mobile, background `bg` at ~85% opacity with backdrop blur, 1px `border` bottom line.
- Under the bottom line: a 2px scroll-progress track (`surface` track, `accent` fill = page scroll %).
- Left: logo = the letters `ag` in `mono` 14px `accent`, inside a 38×38 box with four corner brackets (DetectionFrame, no tag), then "Aryan Goyal" in `display` 17px bold. Links to `#top`.
- Centre (≥1024px): text links Work, About, Skills, Experience, Contact — `body` 15px, `text-secondary`; hover `text`; active section `text` + small corner brackets around the link (no tag) + `aria-current="true"`.
- Right: "Search ⌘K" button (secondary style, mono 13px, kbd chip with `accent` text) — opens nothing yet (palette comes later; keep the handler as a no-op TODO). "Résumé" button (outline: 1px `accent` border, `accent` text) → `/resume.pdf`, opens in new tab. Theme toggle (44×40 icon button, sun in dark / moon in light).
- <1024px: hide centre links; show ⌘K icon button + menu button (44×44). Menu opens a full-screen sheet (`bg`) listing the links large (`heading-2`), plus Résumé and theme toggle; focus trapped; Esc and link click close it; body scroll locked; focus returns to the menu button.

## 2. Hero

Desktop (≥1024px): 12-col grid, left span 7, right span 5, top padding 80px, bottom 56px, column gap 32px. Below 1024px: stacked, left content first, then the scan panel.

Left column, gap 26px:
1. **Availability pill** — pill radius, 1px `accent-border`, `accent-subtle` bg, 8px `accent` dot, `body-s` `text-secondary`: data `site.availability` ("Open to ML / AI internships · [Summer 2027]").
2. **Headline** h1 — `display-xl` (56/59, 32/35 on mobile), data `site.headline` (placeholder).
3. **Intro** — `body-l` `text-secondary`, line-height 2.5 so tags fit above highlighted phrases. Built from `site.intro` parts: plain text pieces and 3 highlight pieces. Each highlight renders as a DetectionFrame (locked, inline, with tag like `research 0.99`), text `text` weight 600, `white-space: nowrap`.
4. **Actions** — primary "View work" → `#work`; secondary "Résumé (PDF)" → `/resume.pdf`; then mono 13px `text-muted` hint "or press ⌘K to ask".

Right column, gap 14px:
1. **Scan viewport** — height 320px, radius-lg, 1px `border`, `surface-sunken` with a `dot-grid` dot pattern (1px dots every 18px). Contents (absolute):
   - top-left mono 11px `text-muted` "scan 03/03 · 60 fps"; top-right "objects: 1".
   - Two candidate boxes (dashed `detect-candidate`, small mono `text-muted` confidence `0.31`, `0.44`) at roughly left 8%/top 20%/22%×26% and right 7%/top 52%/20%×22%.
   - The **locked target**: DetectionFrame at left 34%, top 18%, 33% × 64%, tag `person · aryan 0.99`; inside it a photo slot (`surface-raised`, radius-sm, inset 8px, mono label "Your photo" until a real image `site.photo` is set; then `<img>` object-fit cover with real alt text).
   - Scan line: full-width 1px `accent`, opacity .55, `glow-scan` shadow. Resting position ~74% from top.
2. **Detection log** — `surface` panel, radius-lg, 1px `border`, mono 13px. One row per highlight (3): left "✓ {class}" in `accent` + the project short name in `text-secondary`/`text`; right "{confidence} →" in `text-muted`. Rows are links to the project card anchors (`#project-{id}`), 10px 16px padding, 1px `border` between rows, hover row bg `surface-raised` + DetectionFrame snap.

## 3. Scan behaviour (Hero motion)

See `docs/design/scan-storyboard.png`. Runs **once per session** (sessionStorage flag), after fonts are ready, never blocking content.

1. **Scan** (`--dur-scan` 1200ms, ease-standard): scan line sweeps from top to bottom of the viewport panel and, simultaneously, a faint full-width line passes once over the hero left column (opacity ≤ .35). Candidate boxes fade in/out twice (flicker) at low opacity.
2. **Lock** (starts as the sweep ends): the three intro highlights get their brackets snapped in one by one, 150ms apart (`--ease-snap`, `--dur-fast`), each tag's confidence counting up from 0.00 to its value over 400ms. The locked target box in the viewport locks first. Detection-log rows fade/slide in (8px) in the same order.
3. **Rest**: final state = the static design. Scan line settles at ~74%.
- Revisit in the same session or `prefers-reduced-motion`: render the final state immediately, no animation.
- Only one of these moves at a time; text is readable throughout.

## 4. Hover / focus detection

Interactive targets that get the DetectionFrame snap on hover and keyboard focus: project cards, detection-log rows, the intro highlights (they link to their project). Card border also becomes `accent-border`. Tag on a project card: `project 0.98` (fixed for now). Snap: brackets scale from 1.15 → 1 and fade in over `--dur-fast` with `--ease-snap`; release on mouse-out/blur. The native cursor is never replaced.

## 5. Quick facts

`<dl>` strip, 5 cells in a row (≥1024px), radius-lg, 1px `border` outer + 1px `border` between cells; cell padding 18px 20px. `<dt>` mono 11px uppercase `text-muted`; `<dd>` `body` 15px weight 500. Data `site.facts` (Degree, School, Focus, Core stack, Based in). <1024px: 2 columns (last cell spans 2); <640px: 1 column.

## 6. Selected work (`#work`)

- Header row: h2 "Selected work" (`heading-1`), right side filter chips All / Research / Vision / Product (pill, 36px high, `aria-pressed`; selected = `accent` border + `accent-subtle` bg + `accent` text). Bottom 1px `border` line under the header.
- Grid: 3 columns ≥1024px, 2 columns ≥640px, 1 column below; gap 24px.
- **Project card** (`<article id="project-{id}">`): `surface`, radius-lg, 1px `border`, padding 22px, gap 14px:
  1. Media slot 16:9, `surface-sunken`, radius-sm — image if `media` set, else mono label.
  2. Run line: mono 11.5px `text-muted` — `run_0N` in `accent` · category · status.
  3. Title `heading-3`.
  4. One-line description `body-s` `text-secondary`.
  5. "Result:" (`text-muted`) + result text (`text`).
  6. Stack: mono 12px `text-muted`, items joined by " · ", lowercase.
  7. Links row: "Case study →" (accent text button; target `#` for now) + secondary link (Code / Paper / Live) in `text-secondary`.
- Filtering hides non-matching cards (no layout jump; respects reduced motion). Empty state not needed (every filter has ≥1 project).
- Under the grid: text link "All projects ({n}) →" (n = total projects in data; target `#` for now — the full list comes later).

## 7. Contact strip (`#contact`)

Panel: `surface`, radius-lg, 1px `border`, padding 28px 32px, flex row space-between (wraps on mobile). Left: h2 `heading-2` "Hiring for an ML internship?" + `body` `text-secondary` line (data). Right: buttons Email me (primary, `mailto:`), Résumé, GitHub, LinkedIn (secondary, 44px high). External links open in a new tab with `rel="noopener noreferrer"`.

## 8. Footer

Minimal for now: 1px `border` top line, container row: left mono 12px `text-muted` "© {year} Aryan Goyal"; right "Built with React, Vite and GSAP" + back-to-top link. Padding 32px 0. (One-liners and easter eggs come later.)

## Placeholder content (put in `src/data/`, exactly)

- availability: "Open to ML / AI internships · [Summer 2027]"
- headline: "Building ML systems that see, sense and ship. [headline]"
- intro: "I'm Aryan, a 2nd-year AI & Data Science student at Thapar. I work on " + {research 0.99: "first-author EEG research", project eeg} + ", " + {vision 0.97: "detection for a rescue drone", project nidar} + " and " + {product 0.94: "shipped web platforms", project ctf} + "."
- facts: Degree "B.E. AI & Data Science" · School "TIET Patiala · '29" · Focus "Vision · signals · applied ML" · Core stack "Python · PyTorch · React" · Based in "Patiala, India · IST"
- featured projects (3), from the mockup: EEG decoding (research, under submission, links Case study + Paper), Survivor detection for a rescue drone (vision, NIDAR 2026–27, Case study + Code), LEAD CTF platform (product, shipped, Case study + Live). Keep the mockup's description lines and `[...]` result placeholders.
- other projects (not shown as cards yet, only counted): Spendly, VISTA (currently building), Fashion-MNIST CNN, arnio open-source contribution.
- contact line: "I reply within a day. [email]"
- links: email "[email]", GitHub https://github.com/AryanGoyal17, LinkedIn https://www.linkedin.com/in/aryan-goyal17, résumé /resume.pdf, coding profiles [placeholders].
