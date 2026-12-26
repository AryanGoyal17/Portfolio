// Detection mode, the easter egg behind "Run detection on this page" in the palette: what gets a
// box, and the text of the bar. Labels are short, lowercase and dry; confidence is between 0.90
// and 0.99. `selector` is any CSS selector (elements without a good one carry a data-detect
// attribute), `max` how many of its matches get a box, and `tagBelow: true` puts the label under
// the box where something else is right above it. Order does not matter: boxes appear top to bottom.

export const detectionTargets = [
  // Navbar and hero
  { selector: 'header nav', label: 'nav', confidence: 0.96, max: 1, tagBelow: true },
  {
    selector: '[data-detect="search"]',
    label: 'shortcut',
    confidence: 0.95,
    max: 1,
    tagBelow: true,
  },
  { selector: '[data-detect="availability"]', label: 'availability', confidence: 0.98, max: 1 },
  { selector: '#home h1', label: 'big claim', confidence: 0.99, max: 1, tagBelow: true },
  {
    selector: '[data-detect="cta"]',
    label: 'please click',
    confidence: 0.97,
    max: 1,
    tagBelow: true,
  },
  {
    selector: '[data-detect="scan"]',
    label: 'model looking at a model',
    confidence: 0.91,
    max: 1,
    tagBelow: true,
  },
  { selector: '[data-detect="facts"]', label: 'ground truth', confidence: 0.97, max: 1 },

  // Selected work
  {
    selector: '[data-detect="filters"]',
    label: 'hyperparameters',
    confidence: 0.93,
    max: 1,
    tagBelow: true,
  },
  { selector: '#work article', label: 'actual evidence', confidence: 0.98, max: 3, tagBelow: true },
  {
    selector: '#projects > button',
    label: 'more evidence',
    confidence: 0.94,
    max: 1,
    tagBelow: true,
  },

  // About
  { selector: '[data-detect="bio"]', label: 'human, probably', confidence: 0.93, max: 1 },
  { selector: '[data-detect="now"]', label: 'work in progress', confidence: 0.96, max: 1 },

  // Skills
  { selector: '[data-detect="skill-space"]', label: 'latent space', confidence: 0.92, max: 1 },
  { selector: '[data-detect="skill-list"]', label: 'feature list', confidence: 0.95, max: 1 },

  // Experience
  { selector: '[data-timeline]', label: 'training history', confidence: 0.97, max: 1 },
  { selector: '[data-detect="education"]', label: 'pretraining', confidence: 0.96, max: 1 },

  // Contact and footer
  { selector: '#contact h2', label: 'good question', confidence: 0.98, max: 1 },
  {
    selector: '#contact a[href^="mailto:"]',
    label: 'please click again',
    confidence: 0.97,
    max: 1,
  },
  { selector: '[data-detect="copyright"]', label: 'fine print', confidence: 0.91, max: 1 },
  {
    selector: 'footer a[href="#top"]',
    label: 'way back up',
    confidence: 0.94,
    max: 1,
    tagBelow: true,
  },
];

export const detectionBar = {
  status: (count) => `Detection mode: ${count} objects found, no bugs. Probably.`,
  exit: 'Exit',
  escHint: 'esc',
};
