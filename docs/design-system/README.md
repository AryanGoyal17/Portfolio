# Aryan Portfolio

The visual system for Aryan Goyal's portfolio site. The idea: **a vision model scanning the page and locking onto what matters.** Detection boxes, confidence labels and a quiet scan line mark the things a recruiter should notice. Everything else stays calm, readable and conventional.

Dark is the default theme; light is a full equal. Built with React (Vite), Tailwind v4 reading these tokens as CSS variables, GSAP for motion and react-three-fiber for one hero scene.

## Principles

1. **The model finds, the page explains.** Detection styling (brackets, tags, confidence) marks highlights. It never replaces a plain heading, label or link.
2. **Recruiter in 10 seconds.** Availability, role, résumé and the three best projects are visible without scrolling far. Nothing important hides behind hover or animation.
3. **One accent.** `accent` means "detected" or "act here". If everything is teal, nothing is.
4. **Professional first.** Easter eggs live in the ⌘K palette, the 404 page and footer one-liners, never in core content.

## Content fundamentals (voice)

- Plain, specific, first person: "I built…", "Result: 30 FPS on a Raspberry Pi 5". No buzzwords ("passionate", "ninja").
- Every project card states the problem, the result (a real number, or a `[placeholder]` until known) and links to proof (code, demo, paper).
- Mono text is for machine-like metadata only: run labels (`run_02 · vision`), stacks (`python · yolo`), confidence (`0.97`), captions. Lowercase in mono, sentence case everywhere else.
- Detection tag format: `<class> <confidence>`, e.g. `research 0.99`. Two decimals, confidence between 0.90 and 0.99 for locked highlights, below 0.60 for candidates. Never fake precision beyond that.
- Status words must be honest: "under submission", "currently building", "shipped", "used live". Never imply a paper is published before it is.

## Colour

| Token | Use it for | Never |
| --- | --- | --- |
| `bg` | Page ground | — |
| `surface` | Cards, panels, buttons | Full-page backgrounds |
| `surface-sunken` | Scan viewport, media slots | Text containers |
| `text` / `text-secondary` / `text-muted` | Headings / paragraphs / mono metadata | `text-muted` for body copy |
| `accent` | Brackets, locked tags, primary button, links, focus ring | Large fills, body text, decoration without meaning |
| `accent-subtle` + `accent-border` | Selected chip, availability pill, detected card | — |
| `detect-candidate` | Dashed candidate boxes | Any text |
| `dot-grid` | Scan viewport pattern | Anywhere else |

All text pairs pass 4.5:1 in both themes. In light mode the accent darkens to teal-700 so it works as link text.

## Type

- **Space Grotesk** (`display`) for headlines and titles. **Inter** (`sans`) for reading. **JetBrains Mono** (`mono`) for metadata and detection tags. All three are self-hosted with Fontsource, with `font-display: swap`.
- Hero `display-xl` 56px on desktop, 32px below 640px. Body text never below 14px; detection tags never below 10px.
- Line length for paragraphs: 60–75 characters (`max-width: 600px` for `body-l`).

## Layout

- Content max width `container-max` 1200px, gutter 32px desktop / 20px mobile, 12-column grid on desktop.
- Section rhythm: `space-10` (96px) between sections on desktop, `space-8` (64px) on mobile.
- Breakpoints: 640px (mobile → tablet), 1024px (tablet → desktop). Hero splits 7/5 columns from 1024px; stacks below.
- Touch targets at least `tap-min` 44px.

## The detection motif

The signature component. Four corner brackets (`bracket-size` 10px arms, `bracket-weight` 2px, `accent`) around a target, with an optional tag above its top-left corner (`detect-tag` style, `accent` fill, `on-accent` text).

| State | Look | Where |
| --- | --- | --- |
| Candidate | 1px dashed `detect-candidate` box, muted confidence below 0.60 | Scan viewport during the scan only |
| Locked | Accent brackets + tag `class 0.9x` | Hero highlights, the "found you" box, logo mark |
| Hover / focus | Brackets snap to the hovered or focused card; card border becomes `accent-border` | Project cards, detection log rows, highlight phrases |
| Static | Locked state, no motion | `prefers-reduced-motion`, revisits |

Rules: at most three locked highlights per screen. Brackets are decoration (`aria-hidden`); the tag's meaning is repeated in readable text nearby.

## Motion

No motion tokens exist in the file format, so the timings live here and in code as CSS variables.

| Name | Value | Use |
| --- | --- | --- |
| `--dur-fast` | 150ms | Hover colour changes, bracket snap |
| `--dur-base` | 250ms | Menus, chips, theme switch |
| `--dur-slow` | 400ms | Section reveals, overlay open |
| `--dur-scan` | 1200ms | One scan sweep of the hero |
| `--ease-standard` | cubic-bezier(0.2, 0, 0, 1) | Almost everything |
| `--ease-snap` | cubic-bezier(0.34, 1.4, 0.64, 1) | Brackets locking on (slight overshoot) |

Rules: the scan runs once per session; one thing moves at a time; content is readable before and during any animation; `prefers-reduced-motion` shows final states with no movement.

## Iconography

Lucide icons (`lucide-react`), 1.75px stroke, 18px in buttons and 20px standalone, coloured `text` or `text-secondary`. Icon-only buttons always carry an `aria-label`. No emoji in the UI.

## Accessibility

Visible focus on everything interactive (`focus-ring`, 2px, offset 2px, same bracket frame as hover on cards). Skip-to-content link. Real `<a>` and `<button>` elements. Both themes checked for contrast before any colour change ships.
