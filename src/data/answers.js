// Prepared answers. Shown instantly when a suggested question is picked, and used as the
// backup when the AI is unavailable. `sources` are ids from getSources() in lib/ask/knowledge.js.
// `keywords` are matched against typed questions (lowercase, whole words). So an answer can appear
// under a question it was not written for: never start one with "Yes" or "No".
export const preparedAnswers = [
  {
    id: 'vision',
    question: 'What has Aryan built with computer vision?',
    keywords: ['vision', 'computer', 'drone', 'detection', 'yolo', 'tracking', 'nidar', 'vista'],
    answer:
      'Two things so far. For the NIDAR competition he works on survivor detection for a rescue drone, running on a Raspberry Pi 5 with a depth camera. He is also building VISTA, a visual tracking project.',
    sources: ['project-nidar', 'project-vista'],
    suggested: true,
  },
  {
    id: 'availability',
    question: 'Is he available for an internship?',
    keywords: [
      'available',
      'availability',
      'internship',
      'intern',
      'hire',
      'hiring',
      'job',
      'join',
    ],
    answer:
      'He is looking for an ML or AI internship. The quickest way to ask about dates is email, and his résumé is one click away.',
    sources: ['about', 'contact'],
    suggested: true,
  },
  {
    id: 'research',
    question: 'What is his research about?',
    keywords: [
      'research',
      'paper',
      'eeg',
      'brain',
      'signals',
      'publication',
      'author',
      'exoskeleton',
    ],
    answer:
      'He is first author on a paper about decoding arm movement from EEG, so that an exoskeleton arm can follow it. The paper is under submission, not published yet.',
    sources: ['project-eeg'],
    suggested: true,
  },
  {
    id: 'skills',
    question: 'What is his tech stack?',
    keywords: [
      'skills',
      'stack',
      'tech',
      'languages',
      'tools',
      'python',
      'pytorch',
      'react',
      'know',
    ],
    answer:
      'Mostly Python and PyTorch for ML, and React for the web. The Skills section lists the rest and shows which project each group was used in.',
    sources: ['skills'],
  },
  {
    id: 'education',
    question: 'Where does he study?',
    keywords: [
      'study',
      'studies',
      'college',
      'university',
      'degree',
      'education',
      'cgpa',
      'thapar',
      'year',
    ],
    answer:
      'He is in the 2nd year of a B.E. in AI & Data Science at Thapar Institute, Patiala, and graduates in 2029.',
    sources: ['experience'],
  },
  {
    id: 'contact',
    question: 'How do I contact him?',
    keywords: ['contact', 'email', 'reach', 'message', 'linkedin', 'github', 'talk'],
    answer: 'Use the contact buttons at the bottom of the page: email, LinkedIn or GitHub.',
    sources: ['contact'],
  },
];
