import { useEffect, useRef, useState } from 'react';
import Button from '@/components/Button/Button.jsx';
import Chip from '@/components/Chip/Chip.jsx';
import Container from '@/components/Container/Container.jsx';
import ProjectCard from '@/components/ProjectCard/ProjectCard.jsx';
import SectionHeader from '@/components/SectionHeader/SectionHeader.jsx';
import VisuallyHidden from '@/components/VisuallyHidden/VisuallyHidden.jsx';
import { site } from '@/data/site.js';
import { filters, projectCount, projects } from '@/data/projects.js';
import { useReducedMotion } from '@/hooks/useReducedMotion.js';
import { Flip, gsap, useGSAP } from '@/lib/gsap.js';
import { DUR, EASE } from '@/lib/motion.js';

const TITLE_ID = 'work-title';
const DEFAULT_FILTER = 'all';
const SECTION_HASH = '#work';
const HASH_PATTERN = /^#work\?filter=([\w-]+)$/;

// Featured first, then by `order`. Every filter shows a subset in this same DOM order, so
// switching filters only toggles visibility and Flip never has to reorder elements.
const ORDERED_PROJECTS = [...projects].sort(
  (a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order,
);

/** "all" shows the featured projects; a category shows every project in it. */
function isVisible(project, filterId) {
  return filterId === DEFAULT_FILTER ? project.featured : project.category === filterId;
}

function countVisible(filterId) {
  return ORDERED_PROJECTS.filter((project) => isVisible(project, filterId)).length;
}

/** Filter id from a "#work?filter=vision" hash, or null. */
function readFilterFromHash() {
  const match = window.location.hash.match(HASH_PATTERN);
  const id = match?.[1];
  return filters.some((filter) => filter.id === id) ? id : null;
}

function writeFilterToHash(filterId) {
  const hash = filterId === DEFAULT_FILTER ? SECTION_HASH : `${SECTION_HASH}?filter=${filterId}`;
  window.history.replaceState(null, '', hash);
}

/**
 * Selected work: section header with filter chips, project grid, "All projects (n) →" link.
 * Grid: 1 column, 2 from sm, 3 from lg; cards fill their row so heights match.
 * Filter changes animate with GSAP Flip (instant under reduced motion), are announced in a
 * polite live region, and are kept in the URL as #work?filter={id}.
 */
function Work() {
  const [filter, setFilter] = useState(() => readFilterFromHash() ?? DEFAULT_FILTER);
  const [status, setStatus] = useState('');
  const reducedMotion = useReducedMotion();
  const gridRef = useRef(null);
  const flipState = useRef(null);
  const flipTimeline = useRef(null);
  const pendingReveal = useRef(null);

  // A shared "#work?filter=…" link has no element with that id, so the browser does not
  // scroll to the section by itself. Jump instantly like a normal anchor on page load, once
  // fonts have loaded so the position above does not shift afterwards.
  useEffect(() => {
    if (!readFilterFromHash()) return undefined;
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (!cancelled) document.getElementById('work')?.scrollIntoView({ behavior: 'instant' });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Runs after React has toggled the cards' visibility for the new filter.
  useGSAP(
    () => {
      const state = flipState.current;
      if (!state) return;
      flipState.current = null;

      const fade = { duration: DUR.base, ease: EASE.standard };
      flipTimeline.current = Flip.from(state, {
        targets: gsap.utils.toArray(gridRef.current.children),
        ...fade,
        // Leaving cards are taken out of the grid flow while they fade.
        absoluteOnLeave: true,
        onEnter: (elements) => gsap.fromTo(elements, { opacity: 0 }, { opacity: 1, ...fade }),
        onLeave: (elements) => gsap.to(elements, { opacity: 0, ...fade }),
      });
    },
    { dependencies: [filter], scope: gridRef },
  );

  function selectFilter(filterId) {
    if (filterId === filter) return;

    if (!reducedMotion && gridRef.current) {
      // Finish any running flip so the new one starts from settled positions and opacity.
      flipTimeline.current?.progress(1);
      flipState.current = Flip.getState(gsap.utils.toArray(gridRef.current.children));
    }

    setFilter(filterId);
    setStatus(site.work.filterStatus(countVisible(filterId)));
    writeFilterToHash(filterId);
  }

  // Links marked data-reveal-project (the hero intro highlights and detection-log rows) point
  // at a card. If the current filter hides that card, the jump is cancelled and the filter
  // goes back to All; the effect below then follows the link once the card is rendered.
  // Re-registered every render so it always sees the current filter.
  useEffect(() => {
    function handleClick(event) {
      const link = event.target.closest?.('a[data-reveal-project]');
      if (!link) return;
      const project = ORDERED_PROJECTS.find((item) => item.id === link.dataset.revealProject);
      if (!project || isVisible(project, filter) || !isVisible(project, DEFAULT_FILTER)) return;
      event.preventDefault();
      pendingReveal.current = project.id;
      selectFilter(DEFAULT_FILTER);
    }
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  });

  // Setting the hash (rather than scrollIntoView) keeps native anchor behaviour: CSS smooth
  // scroll or instant under reduced motion, scroll-margin, a history entry, and the next Tab
  // starting from the card. selectFilter has just replaced the hash with #work, so this
  // always counts as a change.
  useEffect(() => {
    const id = pendingReveal.current;
    if (!id) return;
    pendingReveal.current = null;
    window.location.hash = `project-${id}`;
  }, [filter]);

  // overflow-x-clip: the cards' hidden detection brackets rest at scale(1.15) (spec section 4),
  // wider than the page gutter on full-width mobile cards. clip (not hidden) only cuts the sides
  // and makes no scroll container, so the "project 0.98" tag above each card is never clipped.
  return (
    <Container
      as="section"
      id="work"
      aria-labelledby={TITLE_ID}
      className="flex flex-col gap-6 overflow-x-clip pb-12 lg:pb-18"
    >
      <SectionHeader id={TITLE_ID} title={site.work.title}>
        <div role="group" aria-label={site.work.filterGroupLabel} className="flex flex-wrap gap-2">
          {filters.map((item) => (
            <Chip key={item.id} pressed={filter === item.id} onClick={() => selectFilter(item.id)}>
              {item.label}
            </Chip>
          ))}
        </div>
      </SectionHeader>

      <VisuallyHidden as="p" aria-live="polite">
        {status}
      </VisuallyHidden>

      {/* relative: leaving cards are positioned absolutely inside the grid while they fade. */}
      <ul ref={gridRef} className="relative grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {ORDERED_PROJECTS.map((project) => (
          <li key={project.id} className={isVisible(project, filter) ? undefined : 'hidden'}>
            <ProjectCard project={project} />
          </li>
        ))}
      </ul>

      {/* TODO: point at the full project list once it exists (later part). */}
      {/* -ml-1.5 cancels the text button's side padding so the label lines up with the grid. */}
      <Button href="#" variant="text" className="-ml-1.5 self-start">
        {site.work.allProjectsLabel} ({projectCount})<span aria-hidden="true">→</span>
      </Button>
    </Container>
  );
}

export default Work;
