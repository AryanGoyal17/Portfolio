// Site-wide copy for the portfolio. Edit the text values below to change what the page says;
// components read from here, so no component code needs to change. Keep `[placeholder]` text
// until the real value is known. Intro parts render in order: `text` parts are plain copy,
// `highlight` parts get a detection box with the tag "{label} {confidence}" and link to
// `#project-{projectId}` (the id must match a project in projects.js). In `about`, add or edit
// one string per paragraph and one `now` item per block. In `experience`, put the newest item
// first and set `current: true` only on what is ongoing.

export const site = {
  name: 'Aryan Goyal',
  shortName: 'ag',
  role: 'AI & Data Science student',
  availability: 'Open to ML / AI internships · [Summer 2027]',
  headline: 'Building ML systems that see, sense and ship. [headline]',
  intro: [
    {
      type: 'text',
      text: "I'm Aryan, a 2nd-year AI & Data Science student at Thapar. I work on ",
    },
    {
      type: 'highlight',
      text: 'first-author EEG research',
      label: 'research',
      confidence: 0.99,
      projectId: 'eeg',
    },
    { type: 'text', text: ', ' },
    {
      type: 'highlight',
      text: 'detection for a rescue drone',
      label: 'vision',
      confidence: 0.97,
      projectId: 'nidar',
    },
    { type: 'text', text: ' and ' },
    {
      type: 'highlight',
      text: 'shipped web platforms',
      label: 'product',
      confidence: 0.94,
      projectId: 'ctf',
    },
    { type: 'text', text: '.' },
  ],
  hero: {
    primaryCta: 'View work',
    resumeCta: 'Résumé (PDF)',
    searchHint: 'or press ⌘K to ask',
  },
  // Hero scan viewport (decorative "detection" panel next to the intro).
  scan: {
    ariaLabel: 'Detection view: a model has locked onto Aryan',
    readoutLeft: 'scan 03/03 · 60 fps',
    readoutRight: 'objects: 1',
    candidates: [0.31, 0.44],
    targetTag: 'person · aryan',
    targetConfidence: 0.99,
    photoPlaceholder: 'Your photo',
    // Accessible name of the detection log under the viewport (one row per intro highlight).
    logLabel: 'Highlights found',
  },
  facts: [
    { label: 'Degree', value: 'B.E. AI & Data Science' },
    { label: 'School', value: "TIET Patiala · '29" },
    { label: 'Focus', value: 'Vision · signals · applied ML' },
    { label: 'Core stack', value: 'Python · PyTorch · React' },
    { label: 'Based in', value: 'Patiala, India · IST' },
  ],
  nav: {
    homeLabel: 'Aryan Goyal — home',
    searchLabel: 'Search',
    searchShortcut: '⌘K',
    searchAriaLabel: 'Open search',
    resumeLabel: 'Résumé',
    menuLabel: 'Menu',
    mainNavLabel: 'Main',
    skipLinkLabel: 'Skip to content',
  },
  photo: null,
  photoAlt: 'Aryan Goyal',
  work: {
    title: 'Selected work',
    // Button under the grid that opens the full list; the component appends
    // " ({total projects}) ↓". Also the accessible name of that list.
    allProjectsLabel: 'All projects',
    // Accessible name of the filter chip group.
    filterGroupLabel: 'Filter projects',
    // Column headings of the full project list.
    tableHeadings: { run: 'Run', project: 'Project', type: 'Type', status: 'Status', link: 'Link' },
    // Shown in the list instead of a link that has no address yet.
    linkPending: 'soon',
    // Screen-reader announcement after a filter is chosen: cards, then rows in the full list.
    filterStatus: (cards, rows) =>
      `Showing ${cards} featured ${cards === 1 ? 'project' : 'projects'} and ${rows} ${rows === 1 ? 'project' : 'projects'} in the list`,
    // Detection tag shown above a project card on hover / keyboard focus ("project 0.98").
    cardTag: 'project',
    cardConfidence: 0.98,
    // Label before each project card's result line.
    resultLabel: 'Result:',
    // Case study dialog. The text of each case study is in projects.js.
    caseStudy: {
      dialogLabel: (title) => `Case study: ${title}`,
      closeLabel: 'Close case study',
      escHint: 'esc',
      problemTitle: 'Problem',
      approachTitle: 'Approach',
      resultTitle: 'Result',
      changeTitle: 'What I would change',
      copyLink: 'Copy link',
      copied: 'Copied',
      // Read out by screen readers after copying.
      copiedStatus: 'Link copied',
      // Shown in front of the address when the browser does not allow copying.
      copyFailed: 'Copying did not work. Here is the link:',
      nextLabel: 'Next project',
    },
  },
  about: {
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
  },
  // The skill groups themselves are in skills.js.
  skills: {
    title: 'Skills',
    // Label before the project names on each card.
    usedInLabel: 'used in',
    // Shown after the group name in the skill space's detection tag ("vision and signals 0.97").
    confidence: 0.97,
  },
  experience: {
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
  },
  contact: {
    heading: 'Hiring for an ML internship?',
    line: 'I reply within a day. [email]',
    // Button labels; the links come from links.js (email, resume, github, linkedin).
    emailCta: 'Email me',
    resumeCta: 'Résumé',
    githubCta: 'GitHub',
    linkedinCta: 'LinkedIn',
  },
  footer: {
    // The component passes the current year.
    copyright: (year) => `© ${year} Aryan Goyal`,
    builtWith: 'Built with React, Vite and GSAP',
    // Link to the top of the page; the component appends " ↑".
    backToTop: 'Back to top',
    // Short closing lines, one string each.
    lines: [
      'Trained on coffee and stack traces.',
      'No GPUs were harmed in this build.',
      'Loss went down. Mostly.',
    ],
  },
};
