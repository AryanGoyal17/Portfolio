import { featuredProjects, getProjectById } from '@/data/projects.js';

/** Projects with a case study, in the order "Next project" goes through them. */
const caseStudies = featuredProjects.filter((project) => project.caseStudy);

/** Address of a case study on this page, e.g. "#case-eeg". */
export function getCaseStudyHash(id) {
  return `#case-${id}`;
}

/** The project whose case study a hash points at, or null (also for an unknown id). */
export function getCaseStudyByHash(hash) {
  return caseStudies.find((project) => getCaseStudyHash(project.id) === hash) ?? null;
}

/** The case study after this one; after the last comes the first again. */
export function getNextCaseStudy(id) {
  const index = caseStudies.findIndex((project) => project.id === id);
  return caseStudies[(index + 1) % caseStudies.length];
}

/**
 * Props for a link to a project: to its case study, or to its card if it has none. For a card,
 * data-reveal-project makes Work reset its filter first when the card is filtered out.
 */
export function getProjectLinkProps(id) {
  if (getProjectById(id)?.caseStudy) return { href: getCaseStudyHash(id) };
  return { href: `#project-${id}`, 'data-reveal-project': id };
}
