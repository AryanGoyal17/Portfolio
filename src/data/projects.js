// All projects on the site. To edit, change the text in the objects below; to add one, copy an
// object, give it a unique `id` and the next `order`/`runLabel`. Only `featured: true` projects
// appear as cards in Selected work (sorted by `order`); every project counts towards
// "All projects (n)". A project with a `caseStudy` has a case study; its fields are described
// below. Keep `[placeholder]` text until the real value is known.

/**
 * @typedef {'research' | 'vision' | 'product' | 'open-source' | 'data'} ProjectCategory
 *
 * @typedef {object} ProjectMedia
 * @property {string | null} src   Image path (e.g. in /public); null shows the label instead.
 * @property {string} alt          Alt text for the image once `src` is set.
 * @property {string} label        Mono label shown in the empty media slot.
 *
 * @typedef {object} ProjectLink
 * @property {string} label        Link text, e.g. "Case study", "Paper", "Code", "Live".
 * @property {string} href         Target URL ("#" until the real page/link exists). A "Case study"
 *   link is `#case-{id}` with this project's id.
 * @property {'primary' | 'secondary'} kind  primary = accent "Case study →"; secondary = muted.
 *
 * @typedef {object} CaseStudyFact
 * @property {string} label        Short lowercase label, e.g. "role", "team", "time", "stack".
 * @property {string} value
 *
 * @typedef {object} CaseStudyMetric
 * @property {string} value        The number as shown, with its unit, e.g. "[00.0]%".
 * @property {string} label        What the number measures.
 *
 * @typedef {object} CaseStudy
 * @property {string} lead         Intro sentence under the title.
 * @property {CaseStudyFact[]} facts  Side column, in this order.
 * @property {string} problem      Text of "Problem".
 * @property {string} approach     Text of "Approach".
 * @property {string[]} steps      Approach steps, joined with arrows.
 * @property {number} highlightStep  Index in `steps` of the highlighted step (0 = first).
 * @property {string} result       Text of "Result".
 * @property {CaseStudyMetric[]} metrics  Three number cards under "Result".
 * @property {string} change       Text of "What I would change".
 *
 * @typedef {object} Project
 * @property {string} id           Unique slug; the card's anchor is `#project-{id}`.
 * @property {string} runLabel     Run line prefix, e.g. "run_01".
 * @property {string} title        Card title.
 * @property {string} shortName    Short name used in the hero detection log.
 * @property {ProjectCategory} category  Used by the filter chips; "open-source" and "data" have none.
 * @property {string} status       Display string, e.g. "shipped".
 * @property {boolean} featured    Shown as a card in Selected work.
 * @property {number} order        Sort order (1 = first).
 * @property {string} description  One-line description.
 * @property {string} result       Text after "Result:".
 * @property {string[]} stack      Lowercase tech names, joined with " · " on the card.
 * @property {ProjectMedia} media
 * @property {ProjectLink[]} links
 * @property {CaseStudy} [caseStudy]  Only on projects that have a case study.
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
    stack: ['python', 'pytorch', '[mne]'],
    media: { src: null, alt: '[placeholder]', label: 'Pipeline figure' },
    links: [
      { label: 'Case study', href: '#case-eeg', kind: 'primary' },
      { label: 'Paper', href: '#', kind: 'secondary' },
    ],
    caseStudy: {
      lead: 'Reading arm movement from brain signals, so an exoskeleton arm can follow what a person intends to do. [One-line result]',
      facts: [
        { label: 'role', value: 'First author' },
        { label: 'team', value: '[size, or names if they agree]' },
        { label: 'time', value: '[start – end]' },
        { label: 'stack', value: 'Python, PyTorch' },
      ],
      problem:
        '[Two or three sentences: who needs this, why it is hard, and what people did before.]',
      approach: '[Three or four sentences: the decision that mattered most and why you made it.]',
      steps: ['EEG recording', 'Clean and cut', '[Your model]', 'Arm movement'],
      highlightStep: 2,
      result: '[One sentence that says what the numbers mean.]',
      metrics: [
        { value: '[00.0]%', label: 'accuracy on held-out sessions' },
        { value: '[00.0]%', label: 'simple baseline, same data' },
        { value: '[n]', label: 'people in the dataset' },
      ],
      change: '[Two sentences: one honest limit, and what you would try next.]',
    },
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
    stack: ['python', 'yolo', '[ros 2]'],
    media: { src: null, alt: '[placeholder]', label: 'Detection clip' },
    links: [
      { label: 'Case study', href: '#case-nidar', kind: 'primary' },
      { label: 'Code', href: '#', kind: 'secondary' },
    ],
    caseStudy: {
      lead: 'Finding people from a drone in an indoor search-and-rescue mission, on a computer small enough to fly. [One-line result]',
      facts: [
        { label: 'role', value: 'Survivor detection' },
        { label: 'team', value: '10 students' },
        { label: 'time', value: 'Oct 2026 – [end]' },
        { label: 'stack', value: 'Python, YOLO, Raspberry Pi 5' },
      ],
      problem:
        '[Two or three sentences: the mission, and why detection is hard on a small computer.]',
      approach: '[Three or four sentences: baseline first, then what you changed and why.]',
      steps: ['Depth camera', '[Preprocess]', '[Detector]', 'Survivor marked'],
      highlightStep: 2,
      result: '[One sentence that says what the numbers mean.]',
      metrics: [
        { value: '[00]', label: 'frames per second on the Pi' },
        { value: '[0.00]', label: 'mAP on [test set]' },
        { value: '[n]', label: 'test images' },
      ],
      change: '[Two sentences: one honest limit, and what you would try next.]',
    },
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
      "Built with two teammates for OBSCURA, LEAD Society's capture-the-flag event. [One-line problem]",
    result: '[teams, submissions, uptime]',
    stack: ['react', 'node', 'supabase'],
    media: { src: null, alt: '[placeholder]', label: 'Screenshot' },
    links: [
      { label: 'Case study', href: '#case-ctf', kind: 'primary' },
      { label: 'Live', href: '#', kind: 'secondary' },
    ],
    caseStudy: {
      lead: 'The website where teams opened challenges, submitted flags and watched the scoreboard during OBSCURA. [One-line result]',
      facts: [
        { label: 'role', value: '[your part of the work]' },
        { label: 'team', value: '3 people' },
        { label: 'time', value: '[start] – Nov 2026' },
        { label: 'stack', value: 'React, Node, Supabase' },
      ],
      problem: '[Two or three sentences: what the event needed and what could go wrong live.]',
      approach: '[Three or four sentences: the decision that mattered most and why you made it.]',
      steps: ['Team logs in', 'Opens a challenge', 'Submits a flag', 'Score updates'],
      highlightStep: 2,
      result: '[One sentence that says what the numbers mean.]',
      metrics: [
        { value: '[n]', label: 'teams' },
        { value: '[n]', label: 'flags submitted' },
        { value: '[n]', label: 'minutes of downtime' },
      ],
      change: '[Two sentences: what broke or nearly broke, and what you would do differently.]',
    },
  },
  {
    id: 'spendly',
    runLabel: 'run_04',
    title: 'Spendly',
    shortName: 'Spendly',
    category: 'product',
    status: 'shipped',
    featured: false,
    order: 4,
    description: 'A full-stack web app. [One line: what it does and for whom.]',
    result: '[placeholder]',
    stack: ['[placeholder]'],
    media: { src: null, alt: '[placeholder]', label: '[placeholder]' },
    links: [{ label: 'Code', href: '#', kind: 'primary' }],
  },
  {
    id: 'vista',
    runLabel: 'run_05',
    title: 'VISTA',
    shortName: 'VISTA',
    category: 'vision',
    status: 'currently building',
    featured: false,
    order: 5,
    description: 'Tracks moving objects in video with YOLO. [One line: what it measures.]',
    result: '[placeholder]',
    stack: ['python', 'yolo'],
    media: { src: null, alt: '[placeholder]', label: '[placeholder]' },
    links: [{ label: 'Code', href: '#', kind: 'primary' }],
  },
  {
    id: 'fashion-mnist',
    runLabel: 'run_06',
    title: 'Fashion-MNIST CNN',
    shortName: 'Fashion-MNIST CNN',
    category: 'vision',
    status: 'finished',
    featured: false,
    order: 6,
    description: 'A convolutional network that classifies clothing images.',
    result: '[test accuracy]',
    stack: ['python', 'pytorch'],
    media: { src: null, alt: '[placeholder]', label: '[placeholder]' },
    links: [{ label: 'Code', href: '#', kind: 'primary' }],
  },
  {
    id: 'arnio',
    runLabel: 'run_07',
    title: 'arnio contribution',
    shortName: 'arnio',
    category: 'open-source',
    status: 'merged PR',
    featured: false,
    order: 7,
    description:
      'Added the keep_rows_with_nulls pipeline step and fixed a bug in the quality checks.',
    result: '[placeholder]',
    stack: ['python'],
    media: { src: null, alt: '[placeholder]', label: '[placeholder]' },
    links: [{ label: 'Pull request', href: '#', kind: 'primary' }],
  },
  {
    id: 'attrition',
    runLabel: 'run_08',
    title: 'Employee attrition analysis',
    shortName: 'Attrition analysis',
    category: 'data',
    status: 'finished',
    featured: false,
    order: 8,
    description: 'Exploratory analysis of why employees leave. [One line: the main finding.]',
    result: '[main finding]',
    stack: ['python', '[pandas]'],
    media: { src: null, alt: '[placeholder]', label: '[placeholder]' },
    links: [{ label: 'Code', href: '#', kind: 'primary' }],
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
