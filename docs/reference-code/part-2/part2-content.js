// Part 2 content, ready to merge into src/data/ in substep 11.3.
// Text in [brackets] is a placeholder: keep it exactly, never fill it with a guess.

/** Goes into site.js as `site.about`. */
export const about = {
  title: 'About',
  paragraphs: [
    'I like models that have to work outside a notebook: on noisy brain signals, on a small computer strapped to a drone, or behind a website people are actually using.',
    "I'm in my 2nd year of AI & Data Science at Thapar. I learn best by building something, measuring it, and writing down what broke.",
    "I'm looking for an ML or AI internship where I can own one small piece end to end.",
  ],
  now: {
    title: 'Now',
    updated: 'updated Dec 2026',
    items: [
      { label: 'writing', text: 'EEG decoding paper, first author', status: 'under submission' },
      { label: 'building', text: 'Survivor detection for the NIDAR drone', status: '2026–27' },
      { label: 'learning', text: 'Visual tracking, by building VISTA', status: 'in progress' },
    ],
  },
};

/** Goes into site.js as `site.experience`. */
export const experience = {
  title: 'Experience',
  items: [
    {
      dates: 'Jul 2026 – now',
      role: 'Core Member',
      org: 'LEAD Society, TIET',
      summary:
        'Built the platform for the OBSCURA CTF with two teammates, and taught the two-day ML workshop for first-years. Member since [2025].',
      current: true,
    },
    {
      dates: 'Jun – Sep 2026',
      role: 'AI/ML Summer School',
      org: 'IIT Guwahati',
      summary:
        'Finished a five-task ML capstone: classification, regression, clustering and a PyTorch CNN.',
    },
    {
      dates: 'Apr – Jun 2026',
      role: 'Contributor',
      org: 'GirlScript Summer of Code',
      summary:
        'Added the keep_rows_with_nulls pipeline step to arnio and fixed a bug in its quality checks.',
    },
    {
      dates: '[dates]',
      role: 'Member',
      org: 'Society of Intelligent Systems, TIET',
      summary: '[One line: what you work on there.]',
    },
  ],
  education: {
    title: 'Education',
    degree: 'B.E. AI & Data Science',
    school: 'Thapar Institute, Patiala',
    meta: '2025 – 2029 · CGPA 9.79',
    summary: 'B.E. AI & Data Science, Thapar Institute, Patiala, 2025 to 2029, CGPA 9.79',
  },
  awards: {
    title: 'Awards and certificates',
    items: [
      { name: 'TIET Merit-II scholarship', date: '2026–27' },
      { name: 'Azure Fundamentals, AZ-900', date: 'Jul 2026' },
    ],
  },
  resumeCta: 'Full résumé (PDF)',
};

/** Changes to projects.js, by project id. Fields not listed stay as they are. */
export const projectChanges = {
  eeg: {
    stack: ['python', 'pytorch', '[mne]'],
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
  nidar: {
    stack: ['python', 'yolo', '[ros 2]'],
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
  ctf: {
    description:
      "Built with two teammates for OBSCURA, LEAD Society's capture-the-flag event. [One-line problem]",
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
  spendly: {
    shortName: 'Spendly',
    description: 'A full-stack web app. [One line: what it does and for whom.]',
    links: [{ label: 'Code', href: '#', kind: 'primary' }],
  },
  vista: {
    shortName: 'VISTA',
    description: 'Tracks moving objects in video with YOLO. [One line: what it measures.]',
    stack: ['python', 'yolo'],
    links: [{ label: 'Code', href: '#', kind: 'primary' }],
  },
  'fashion-mnist': {
    shortName: 'Fashion-MNIST CNN',
    status: 'finished',
    description: 'A convolutional network that classifies clothing images.',
    result: '[test accuracy]',
    stack: ['python', 'pytorch'],
    links: [{ label: 'Code', href: '#', kind: 'primary' }],
  },
  arnio: {
    shortName: 'arnio',
    description:
      'Added the keep_rows_with_nulls pipeline step and fixed a bug in the quality checks.',
    stack: ['python'],
    links: [{ label: 'Pull request', href: '#', kind: 'primary' }],
  },
};

/** New project, added at the end of projects.js. Its category has no filter chip. */
export const newProject = {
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
};
