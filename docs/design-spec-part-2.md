# Design spec: Part 2

Continues `docs/design-spec.md`. Same tokens, same rules, same components. Mockups: `docs/design/part-2/*.png`. Exact values: `docs/design/reference/part-2/*.html` (a design-tool format, never copy it into the app). Content: `docs/reference-code/part-2/part2-content.js`.

Page order: Navbar, Hero, Quick facts, Selected work, About, Skills, Experience, Contact strip, Footer. Nav links in the same order: Work, About, Skills, Experience, Contact.

**Section rhythm:** every section from Selected work to Experience has bottom padding 96px (lg and up) or 64px, and no top padding or margin. The contact strip has no top margin of its own. Space sections with padding, never margins, so the active nav link does not flicker between them.

**Hash addresses:** `#work`, `#about`, `#skills`, `#experience`, `#contact` scroll. `#work?filter=vision` sets a filter. `#case-eeg`, `#case-nidar`, `#case-ctf` open a case study. `#project-eeg` scrolls to a card.

## 1. About (`#about`)

`sections-desktop.png`. SectionHeader "About", then 32px, then two columns from lg with a 64px gap (stacked with 32px below lg).

- **Left:** the paragraphs from `site.about.paragraphs`, max width 640px, `text-body-l` at line-height 1.65 (16px on phones), 20px apart. First paragraph `text`, the others `text-secondary`.
- **Right (380 to 432px):** the "Now" panel: `surface`, 1px `border`, radius-lg. Header row 14px 20px: h3 `heading-3` "Now" and `mono-s` `text-muted` "updated Dec 2026". Then a `<dl>` with one block per item, 16px 20px, 1px `border` on top: label (`mono-s`, `accent`), text (`body`, weight 500), status (`mono-s`, `text-muted`), 4px apart.

## 2. Skills (`#skills`)

`sections-desktop.png`. SectionHeader "Skills", 32px, two equal columns from lg with a 32px gap. Below lg: panel first, then cards, 24px apart.

- **Cards:** one per group in `skills.js`, 12px apart. `surface`, 1px `border`, radius-lg, 18px 20px. h3 `heading-3`; the skills as `body` text separated by commas; `mono-s` "used in" (`text-muted`) followed by the project names (`accent`). 6px between rows. No percentage bars, no star ratings, no logos.
- **Locked card** (exactly one at a time, "vision" at first): `accent-subtle` background, `accent-border` border, skills in `text` instead of `text-secondary`.
- **Panel:** `surface-sunken`, 1px `border`, radius-lg. From lg as tall as the card column; below lg `aspect-ratio: 4 / 3`. Holds the 3D skill space: four point clusters in a wireframe cube. Locked cluster `accent` with a DetectionFrame and tag `{group} 0.97`; the others `text-muted` with a small label underneath.
- **Behaviour:** hovering, focusing or tapping a card locks its cluster. The cube turns slightly towards it (`--dur-slow`) and the brackets snap. Dragging with a mouse turns the cube. No idle rotation and no auto-play: nothing is drawn unless something changed.
- **The panel is decoration** (`aria-hidden`). Everything it says is in the cards. three.js loads only when the section is within 400px of the screen. Until it is ready, or if WebGL fails, a static SVG of the same clusters shows in the same place with no layout shift.

## 3. Experience (`#experience`)

`sections-desktop.png`. SectionHeader "Experience", 32px, two columns from lg with a 64px gap (stacked with 40px below lg).

- **Timeline (left, `<ol>`):** each item has a 32px left gutter with an 11px dot (current item: filled `accent`; others: 2px `detect-candidate` ring on `bg`) and a 1px `border-strong` line down to the next dot. Date column 150px, `mono-label` (current `accent`, others `text-muted`), then h3 role (`heading-3`), organisation (`body`, weight 500), summary (`body`, `text-secondary`, max 560px). 32px between items. Below sm the date sits above the role.
- **Right panel (340px):** `surface`, 1px `border`, radius-lg, 20px. Education: h3, degree (weight 500), school (`text-secondary`), `mono-label` line with years and CGPA. 1px `border`. Awards and certificates: h3, one row each with the name left and the date (`mono-label`, `text-muted`) right. Then a full-width secondary "Full résumé (PDF)" button.
- **Scroll motion:** the first time the timeline enters the screen, a 1px `accent` line with `glow-scan` passes down it once (900ms) and each dot pulses as the line reaches it. Text is always visible. Skipped under reduced motion.

## 4. All projects (inside `#work`)

`all-projects.png`. The "All projects (n)" text button under the cards becomes a disclosure (`aria-expanded`, `aria-controls`) with ↓ when closed and ↑ when open. It opens a table under it: 1px `border`, radius-lg, `surface`.

- Columns: Run (`mono-label`, `accent`), Project (`body`, weight 600), Type and Status (`mono-label`, `text-secondary` / `text-muted`), Link (`label`, right-aligned, first link of the project). Head row 44px, `mono-s` `text-muted`. Rows 60px with a 1px `border` on top. Hovered or focused row: `surface-raised` and brackets around the project name.
- Below 640px each row stacks: run and status on the first line, name on the second, type and link on the third. No sideways scrolling.
- Real `<table>` with `<th scope>`. Opening animates height over `--dur-slow`; instant under reduced motion.
- **Filter chips** apply to both: the cards show the featured projects that match, the table shows every project that matches. "All" shows the three featured cards and the full table.

## 5. Case study (dialog)

`case-study.png`. Opens over the page from any "Case study" link and from `#case-{id}`. Content: `project.caseStudy`.

- Panel max 1040px, 48px from the top, `bg`, 1px `border-strong`, radius-lg on the top corners; scrolls inside the dialog. Below sm it fills the screen.
- **Top bar** 64px, sticky: `mono-label` run line (`run_01` in `accent` · category · status), and an "esc" hint plus a 44px close button on the right.
- **Main column:** h2 title (`display` 40/45, 32/38 on phones), lead (`body-l`, `text-secondary`, max 640px); media slot 2:1 (image, or dotted slot with its label); then Problem, Approach, Result, What I would change: `heading-2` titles, `body-l` text at 1.65, 48px apart.
- **Approach steps:** a row of 64px boxes joined by "→"; the highlighted step has an `accent` border and `accent-subtle` background. Below sm they stack with "↓".
- **Metrics** under Result: three equal cards, value in `display` 32px, label `body-s` `text-secondary`. One column below sm.
- **Side column (240px):** facts as a `<dl>` in a `surface` panel, then the project's other links (first one primary) and a secondary "Copy link" button that says "Copied" for two seconds.
- **Bottom bar:** "Next project" and the title of the next featured project, which swaps the content and scrolls to the top.
- Browser Back closes it. Closing returns to the same scroll position and focuses the link that opened it.

## 6. ⌘K palette

`palette.png`. A dialog, max 640px, 120px from the top (full screen below sm). `surface`, 1px `border-strong`, radius-lg, `shadow-overlay`.

- **Input row** 60px: search icon, input (18px, placeholder "Search, or ask about my work"), `esc` key hint.
- **Groups** with `mono-s` `text-muted` headings: ask (suggested questions), go to (sections, All projects), do (open résumé, copy email, GitHub, LinkedIn, switch theme, run detection on this page). Case studies appear in "go to" only while searching.
- **Rows** 44px, `body`, 12px side padding, `mono-s` hint on the right. Selected row: `surface-raised` and corner brackets.
- Any typed text of 3 characters or more also offers "Ask: …" as the last row.
- Footer: key hints left, "Type a question to ask" right.
- Shortcut label: `⌘K` on Apple devices, `Ctrl K` everywhere else, in the navbar and the hero hint too. On touch-only screens the hero hint is hidden.

## 7. Asking a question

`palette-answer.png`, `ask-mobile.png`. The palette changes to an answer view: back button, "Ask a follow-up" input, `esc`.

- Question (`display` 18px bold), answer (`body`, line-height 1.65), "found in" chips (`mono-s`, 32px high, `accent-border`, `accent-subtle`) that close the palette and go to that part of the page, then up to two follow-up question buttons.
- Waiting: the question stays, with a 1px scan line and "Scanning the site…" (`mono-s`). Under reduced motion only the text.
- Footer: "AI answer from this site's content, by Google Gemini. It can be wrong." and an "Ask Aryan instead →" email link. For prepared answers: "Prepared answer." and the same link.
- Order of attempts: exact suggested question → prepared answer at once, no AI call. Typed question → AI. AI fails or is out of quota → best prepared answer. Nothing matches → "I can't answer that one right now." with the email link.
- One question at a time, no memory of earlier ones. Answers are announced through `aria-live="polite"`.

## 8. Opening animation

`intro-storyboard.png`. 1.6 seconds: line sweeps the dark screen while a counter climbs (0.7s), brackets lock onto the logo with tag `aryan 0.99` (0.15s), hold (0.25s), logo travels to its place in the navbar while the page fades in (0.5s). The hero scan starts right after.

Plays once per tab. Never plays under reduced motion or when the address has a `#hash`. Any key, click, scroll or touch skips it. There is no Start button. The page is already rendered underneath, so nothing waits for the animation.

## 9. Detection mode (easter egg)

`detection-mode.png`. Started from the palette ("Run detection on this page"). Boxes snap one after another (40ms apart) over what is on the page, with short, dry labels: `nav 0.96`, `big claim 0.99`, `please click 0.97`, `model looking at a model 0.91`. A bar at the bottom says "Detection mode: {n} objects found, no bugs. Probably." with an Exit button. Esc also exits. The page stays usable underneath.

## 10. 404 page

`not-found.png`. A separate `404.html`, so unknown addresses return a real 404 status. Slim header (logo linking to `/`, theme toggle), then two columns: `mono-label` `accent` "404", h1 `display-xl` "No page detected here.", text "The link is old or has a typo. The model looked twice.", primary "Go to the homepage" and secondary "See my work" (`/#work`); on the right a scan viewport with two candidate boxes (`page 0.04`, `typo 0.58`) and "objects: 0".

## 11. Footer line

One `mono-s` `text-muted` line, picked at random per visit from `site.footer.lines`, e.g. "Trained on coffee and stack traces." Keep it to the footer.
