// What the palette can do, built from the site's data. Labels and keywords are in site.palette.
import { defaultFilter } from 'cmdk';
import { preparedAnswers } from '@/data/answers.js';
import { links, navLinks } from '@/data/links.js';
import { featuredProjects, projectCount } from '@/data/projects.js';
import { site } from '@/data/site.js';
import { cleanQuestion } from '@/lib/ask/question.js';
import { isPlaceholder } from '@/lib/placeholder.js';
import { getCaseStudyHash } from '@/sections/work/caseStudies.js';

/**
 * @typedef {object} Command
 * @property {string} id
 * @property {'ask' | 'go' | 'tab' | 'copy' | 'theme' | 'detect'} type  Ask `text`, go to a place
 *   on this page, open a new tab, copy `text`, switch the theme, or start detection mode.
 * @property {string} label
 * @property {string} [hint]       Small text at the end of the row.
 * @property {string[]} [keywords] Also found by these words.
 * @property {string} [href]       For "go" and "tab".
 * @property {string} [text]       For "ask" and "copy".
 * @property {boolean} [searchOnly] Hidden until something is typed.
 *
 * @typedef {{ heading: string, commands: Command[] }} CommandGroup
 */

const copy = site.palette;

/** Opens the full project list and scrolls to it (LIST_ID in Work.jsx). */
const PROJECT_LIST_HASH = '#projects';

/** Lowest score that counts as a match: from here on, words match from their first letter.
 *  Below it are letters scattered over the row, such as "cv" in "Survivor". */
const MIN_SCORE = 0.2;

/**
 * Suggested questions. No keywords: those are for matching typed questions, and a word like
 * "drone" should lead to the project first.
 *
 * @type {Command[]}
 */
const askCommands = preparedAnswers
  .filter((item) => item.suggested)
  .map(({ id, question }) => ({
    id: `ask-${id}`,
    type: 'ask',
    label: question,
    hint: copy.askRowHint,
    text: question,
  }));

/** @type {Command[]} */
const goCommands = [
  ...navLinks.map(({ label, href }) => ({ id: href, type: 'go', label, hint: href, href })),
  {
    id: PROJECT_LIST_HASH,
    type: 'go',
    label: site.work.allProjectsLabel,
    hint: String(projectCount),
    href: PROJECT_LIST_HASH,
  },
  ...featuredProjects
    .filter((project) => project.caseStudy)
    .map(({ id, title, shortName, category, stack }) => ({
      id: getCaseStudyHash(id),
      type: 'go',
      label: title,
      hint: copy.caseStudyHint,
      keywords: [shortName, category, ...stack.filter((name) => !isPlaceholder(name))],
      href: getCaseStudyHash(id),
      searchOnly: true,
    })),
];

/** @type {Command[]} */
const doCommands = [
  { id: 'resume', type: 'tab', ...copy.resume, hint: copy.newTabHint, href: links.resume },
  { id: 'copy-email', type: 'copy', ...copy.copyEmail, text: links.email },
  { id: 'github', type: 'tab', ...copy.github, hint: copy.newTabHint, href: links.github },
  { id: 'linkedin', type: 'tab', ...copy.linkedin, hint: copy.newTabHint, href: links.linkedin },
].filter(({ href, text }) => !isPlaceholder(href) && !isPlaceholder(text));

/** @type {Command} */
const detectionCommand = { id: 'detection', type: 'detect', ...copy.detection };

/** "Ask: …" for what is typed, once it is long enough to be a question. */
function getTypedQuestion(search) {
  const question = cleanQuestion(search);
  if (!question) return [];
  const label = copy.askTyped(question);
  return [{ id: 'ask-typed', type: 'ask', label, hint: copy.askRowHint, text: question }];
}

/**
 * The commands apart from questions, grouped and in display order.
 *
 * @param {'dark' | 'light'} theme The current theme; its command names the other one.
 * @returns {CommandGroup[]}
 */
function getCommandGroups(theme) {
  const { toLight, toDark, keywords } = copy.switchTheme;
  const themeCommand = {
    id: 'theme',
    type: 'theme',
    label: theme === 'dark' ? toLight : toDark,
    keywords,
  };
  return [
    { heading: copy.headings.go, commands: goCommands },
    { heading: copy.headings.do, commands: [...doCommands, themeCommand, detectionCommand] },
  ];
}

/** The commands that match, best first, and the best score (0 without a match). */
function matchCommands(commands, query) {
  const matches = commands
    .map((command) => ({ command, score: defaultFilter(command.label, query, command.keywords) }))
    .filter(({ score }) => score >= MIN_SCORE)
    .sort((a, b) => b.score - a.score);
  return { commands: matches.map(({ command }) => command), best: matches[0]?.score ?? 0 };
}

/**
 * The groups to show. With nothing typed: suggested questions first, then everything in its
 * usual order. While searching: the best match first, groups and rows, and questions last,
 * ending with "Ask: …" for what is typed. Groups without rows are left out.
 *
 * Done here and not by cmdk, which moves the rows on the page and does not put them back when
 * the field is cleared. The scoring is cmdk's.
 *
 * @param {'dark' | 'light'} theme
 * @param {string} search
 * @returns {CommandGroup[]}
 */
export function findCommands(theme, search) {
  const groups = getCommandGroups(theme);
  const askHeading = copy.headings.ask;
  const query = search.trim();

  if (!query) {
    return [
      { heading: askHeading, commands: askCommands },
      ...groups.map(({ heading, commands }) => ({
        heading,
        commands: commands.filter((command) => !command.searchOnly),
      })),
    ];
  }

  const found = groups
    .map(({ heading, commands }) => ({ heading, ...matchCommands(commands, query) }))
    .sort((a, b) => b.best - a.best);
  const questions = [...matchCommands(askCommands, query).commands, ...getTypedQuestion(search)];

  return [...found, { heading: askHeading, commands: questions }].filter(
    ({ commands }) => commands.length > 0,
  );
}
