# Aryan Goyal - portfolio

The portfolio of Aryan Goyal, an AI & Data Science student, designed as if a vision model were scanning the page and locking onto what matters.

**Live site:** https://portfolio-aryan-swart.vercel.app

<img src="public/og-image.png" width="600" alt="The name Aryan Goyal framed by a detection box tagged person 0.99" />

## Worth a look

- **Scan and detect design system.** Colours, type, spacing and motion live in one [token file](docs/design-system/tokens.json), and a script turns it into CSS variables for the dark and light themes. One [DetectionFrame](src/components/DetectionFrame) component draws every detection box.
- **3D skill space.** Written in plain three.js and downloaded only when the Skills section is near the screen (135 kB gzipped). It draws a frame only when something changes, so nothing runs while it sits still. A static SVG of the same scene holds its place until then, and stays if WebGL is missing.
- **Chatbot limited to this site.** Its only source is the data files that also fill the page, and [one server function](api/ask.js) keeps the API key out of the browser. If the AI fails or takes too long, a prepared answer takes over; if none fits, it says so.
- **Native dialogs.** Case studies and the Ctrl K palette use the browser's own `<dialog>`, which keeps keyboard focus inside and closes on Esc.
- **Reduced motion.** With `prefers-reduced-motion` set, animations go straight to their final state.
- **Small first load.** 148 kB of JavaScript and 13 kB of CSS, gzipped. Lighthouse for mobile on a local production build: Performance 96, Accessibility 100, Best Practices 100 (median of three runs).

## Stack

React 19, Vite 8, Tailwind CSS 4, GSAP, three.js and cmdk, in plain JavaScript. Fonts are self-hosted with Fontsource. The chatbot uses the Gemini API. Hosted on Vercel.

## Run it

Needs Node 22.12 or newer.

```sh
npm install
npm run dev
```

The chatbot works without a key, using the prepared answers. For AI answers, create `.env.local` with `GEMINI_API_KEY=your-key`. Git ignores that file.

`npm run build` makes the production build, and `npm run lint` checks the code.

## Folders

```text
api/              the chatbot's server function
src/data/         all text on the page
src/sections/     one component per page section
src/components/   reusable parts: DetectionFrame, Dialog, CommandPalette and more
src/lib/          animation setup and chatbot logic
src/hooks/        shared React hooks
docs/             design system, layout specs and mockups
```
