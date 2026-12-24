// Everything the chatbot is allowed to know, built from the same data files as the page.
// Relative imports only: this file also runs in the Vercel function, which has no "@" alias.
import { site } from '../../data/site.js';
import { projects } from '../../data/projects.js';
import { skillGroups } from '../../data/skills.js';

/** Stands in for a [placeholder] while the text is split into sentences. */
const MARK = '\u0000';

/**
 * Removes [placeholder] text, so unfinished content never reaches an answer. In a paragraph
 * the whole sentence goes ("Member since [2025]."); in a short label only the bracket does.
 */
export function clean(value) {
  if (Array.isArray(value)) return value.map(clean).filter(Boolean).join(', ');
  // Marked first: a placeholder can contain full stops ("[metric, e.g. accuracy]").
  const text = String(value ?? '').replace(/\[[^\]]*\]/g, MARK);
  const sentences = text.split(/(?<=[.!?])\s+/);
  const kept =
    sentences.length > 1
      ? sentences.filter((sentence) => !sentence.includes(MARK)).join(' ')
      : text.replaceAll(MARK, '');
  return kept
    .replace(/\s{2,}/g, ' ')
    .replace(/[\s·:,–-]+$/, '')
    .trim();
}

function line(label, value) {
  const text = clean(value);
  return text ? `${label}: ${text}` : null;
}

function join(...lines) {
  return lines.filter(Boolean).join('\n');
}

/** Citable parts of the site: id, chip label, link target and text. Empty ones are dropped. */
export function getSources() {
  const sections = [
    {
      id: 'about',
      label: 'About',
      href: '#about',
      text: join(
        site.intro.map((part) => part.text).join(''),
        line('Availability', site.availability),
        ...site.facts.map((fact) => line(fact.label, fact.value)),
        ...(site.about?.paragraphs ?? []).map(clean),
      ),
    },
    {
      id: 'skills',
      label: 'Skills',
      href: '#skills',
      text: skillGroups.map((group) => line(group.title, group.skills)).join('\n'),
    },
    {
      id: 'experience',
      label: 'Experience',
      href: '#experience',
      text: join(
        ...(site.experience?.items ?? []).map((item) =>
          line(`${item.role}, ${item.org} (${clean(item.dates)})`, item.summary),
        ),
        line('Education', site.experience?.education?.summary),
      ),
    },
    { id: 'contact', label: 'Contact', href: '#contact', text: clean(site.contact.line) },
  ];
  const projectSources = projects.map((project) => ({
    id: `project-${project.id}`,
    label: project.title,
    // Projects without a case study have no card either; #projects opens the full list.
    href: project.caseStudy ? `#case-${project.id}` : '#projects',
    text: join(
      line('Title', project.title),
      line('Type', project.category),
      line('Status', project.status),
      line('Description', project.description),
      line('Result', project.result),
      line('Stack', project.stack),
    ),
  }));
  return [...sections, ...projectSources].filter((source) => source.text);
}
