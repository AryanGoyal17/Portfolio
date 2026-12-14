// Site-wide copy for the portfolio. Edit the text values below to change what the page says;
// components read from here, so no component code needs to change. Keep `[placeholder]` text
// until the real value is known. Intro parts render in order: `text` parts are plain copy,
// `highlight` parts get a detection box with the tag "{label} {confidence}" and link to
// `#project-{projectId}` (the id must match a project in projects.js).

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
    // Link under the grid; the component appends " ({total projects}) →".
    allProjectsLabel: 'All projects',
    // Accessible name of the filter chip group.
    filterGroupLabel: 'Filter projects',
    // Screen-reader announcement after a filter is chosen.
    filterStatus: (count) => `Showing ${count} ${count === 1 ? 'project' : 'projects'}`,
    // Detection tag shown above a project card on hover / keyboard focus ("project 0.98").
    cardTag: 'project',
    cardConfidence: 0.98,
    // Label before each project card's result line.
    resultLabel: 'Result:',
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
  },
};
