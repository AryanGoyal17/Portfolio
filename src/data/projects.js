// All projects on the site. To edit, change the text in the objects below; to add one, copy an
// object, give it a unique `id` and the next `order`/`runLabel`. Only `featured: true` projects
// appear as cards in Selected work (sorted by `order`); every project counts towards
// "All projects (n)". Keep `[placeholder]` text until the real value is known.

/**
 * @typedef {'research' | 'vision' | 'product' | 'open-source'} ProjectCategory
 *
 * @typedef {object} ProjectMedia
 * @property {string | null} src   Image path (e.g. in /public); null shows the label instead.
 * @property {string} alt          Alt text for the image once `src` is set.
 * @property {string} label        Mono label shown in the empty media slot.
 *
 * @typedef {object} ProjectLink
 * @property {string} label        Link text, e.g. "Case study", "Paper", "Code", "Live".
 * @property {string} href         Target URL ("#" until the real page/link exists).
 * @property {'primary' | 'secondary'} kind  primary = accent "Case study →"; secondary = muted.
 *
 * @typedef {object} Project
 * @property {string} id           Unique slug; the card's anchor is `#project-{id}`.
 * @property {string} runLabel     Run line prefix, e.g. "run_01".
 * @property {string} title        Card title.
 * @property {string} shortName    Short name used in the hero detection log.
 * @property {ProjectCategory} category  Used by the filter chips.
 * @property {string} status       Display string, e.g. "shipped".
 * @property {boolean} featured    Shown as a card in Selected work.
 * @property {number} order        Sort order (1 = first).
 * @property {string} description  One-line description.
 * @property {string} result       Text after "Result:".
 * @property {string[]} stack      Lowercase tech names, joined with " · " on the card.
 * @property {ProjectMedia} media
 * @property {ProjectLink[]} links
 */

/** @type {Project[]} */
export const projects = [
  {
    id: 'eeg',
    runLabel: 'run_01',
    title: 'EEG decoding of upper-limb movement',
    shortName: 'EEG decoding · first author',
    category: 'research',
    status: 'under submission',
    featured: true,
    order: 1,
    description:
      'First author. Decoding arm movement from EEG to drive an exoskeleton arm. [One-line problem]',
    result: '[metric, e.g. accuracy on held-out sessions]',
    stack: ['python', 'pytorch', 'mne'],
    media: { src: null, alt: '[placeholder]', label: 'Pipeline figure' },
    links: [
      { label: 'Case study', href: '#', kind: 'primary' },
      { label: 'Paper', href: '#', kind: 'secondary' },
    ],
  },
  {
    id: 'nidar',
    runLabel: 'run_02',
    title: 'Survivor detection for a rescue drone',
    shortName: 'NIDAR survivor detection',
    category: 'vision',
    status: 'NIDAR 2026–27',
    featured: true,
    order: 2,
    description:
      'Real-time human detection on a Raspberry Pi 5 with an RGB-D camera. [One-line problem]',
    result: '[metric, e.g. FPS and mAP on device]',
    stack: ['python', 'yolo', 'ros 2'],
    media: { src: null, alt: '[placeholder]', label: 'Detection clip' },
    links: [
      { label: 'Case study', href: '#', kind: 'primary' },
      { label: 'Code', href: '#', kind: 'secondary' },
    ],
  },
  {
    id: 'ctf',
    runLabel: 'run_03',
    title: 'LEAD CTF platform',
    shortName: 'LEAD CTF platform',
    category: 'product',
    status: 'shipped',
    featured: true,
    order: 3,
    description:
      'Built the platform for a campus capture-the-flag event, used live. [One-line problem]',
    result: '[teams, submissions, uptime]',
    stack: ['react', 'node', 'supabase'],
    media: { src: null, alt: '[placeholder]', label: 'Screenshot' },
    links: [
      { label: 'Case study', href: '#', kind: 'primary' },
      { label: 'Live', href: '#', kind: 'secondary' },
    ],
  },
  {
    id: 'spendly',
    runLabel: 'run_04',
    title: 'Spendly',
    shortName: '[placeholder]',
    category: 'product',
    status: 'shipped',
    featured: false,
    order: 4,
    description: '[placeholder]',
    result: '[placeholder]',
    stack: ['[placeholder]'],
    media: { src: null, alt: '[placeholder]', label: '[placeholder]' },
    links: [{ label: '[placeholder]', href: '#', kind: 'primary' }],
  },
  {
    id: 'vista',
    runLabel: 'run_05',
    title: 'VISTA',
    shortName: '[placeholder]',
    category: 'vision',
    status: 'currently building',
    featured: false,
    order: 5,
    description: '[placeholder]',
    result: '[placeholder]',
    stack: ['[placeholder]'],
    media: { src: null, alt: '[placeholder]', label: '[placeholder]' },
    links: [{ label: '[placeholder]', href: '#', kind: 'primary' }],
  },
  {
    id: 'fashion-mnist',
    runLabel: 'run_06',
    title: 'Fashion-MNIST CNN',
    shortName: '[placeholder]',
    category: 'vision',
    status: '[status]',
    featured: false,
    order: 6,
    description: '[placeholder]',
    result: '[placeholder]',
    stack: ['[placeholder]'],
    media: { src: null, alt: '[placeholder]', label: '[placeholder]' },
    links: [{ label: '[placeholder]', href: '#', kind: 'primary' }],
  },
  {
    id: 'arnio',
    runLabel: 'run_07',
    title: 'arnio contribution',
    shortName: '[placeholder]',
    category: 'open-source',
    status: 'merged PR',
    featured: false,
    order: 7,
    description: '[placeholder]',
    result: '[placeholder]',
    stack: ['[placeholder]'],
    media: { src: null, alt: '[placeholder]', label: '[placeholder]' },
    links: [{ label: '[placeholder]', href: '#', kind: 'primary' }],
  },
];

/** Featured projects, sorted by `order`. */
export const featuredProjects = projects
  .filter((project) => project.featured)
  .sort((a, b) => a.order - b.order);

/**
 * @param {string} id
 * @returns {Project | undefined}
 */
export const getProjectById = (id) => projects.find((project) => project.id === id);

/** Total number of projects (featured or not), for "All projects (n)". */
export const projectCount = projects.length;

/** Filter chips for Selected work; `id` matches a project `category` ("all" shows every card). */
export const filters = [
  { id: 'all', label: 'All' },
  { id: 'research', label: 'Research' },
  { id: 'vision', label: 'Vision' },
  { id: 'product', label: 'Product' },
];
