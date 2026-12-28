import { lazy, Suspense, useEffect, useId, useRef, useState } from 'react';
import Button from '@/components/Button/Button.jsx';
import Chip from '@/components/Chip/Chip.jsx';
import Container from '@/components/Container/Container.jsx';
import ErrorBoundary from '@/components/ErrorBoundary/ErrorBoundary.jsx';
import ProjectCard from '@/components/ProjectCard/ProjectCard.jsx';
import SectionHeader from '@/components/SectionHeader/SectionHeader.jsx';
import VisuallyHidden from '@/components/VisuallyHidden/VisuallyHidden.jsx';
import { site } from '@/data/site.js';
import { featuredProjects, filters, projectCount, projects } from '@/data/projects.js';
import { useReducedMotion } from '@/hooks/useReducedMotion.js';
import { Flip, gsap, useGSAP } from '@/lib/gsap.js';
import { DUR, EASE } from '@/lib/motion.js';
import ProjectTable from '@/sections/work/ProjectTable.jsx';
import { useCaseStudyAddress } from '@/sections/work/useCaseStudyAddress.js';

const loadCaseStudy = () => import('@/sections/work/CaseStudy.jsx');
const CaseStudy = lazy(loadCaseStudy);

/** Downloads the case study view ahead of opening it. Failing is fine: opening tries again. */
function preloadCaseStudy(event) {
  if (event.target.closest?.('a[href^="#case-"]')) loadCaseStudy().catch(() => {});
}

const TITLE_ID = 'work-title';
const DEFAULT_FILTER = 'all';
const SECTION_HASH = '#work';
const HASH_PATTERN = /^#work\?filter=([\w-]+)$/;
/** Anchor of the full project list: #projects opens it and scrolls to it. */
const LIST_ID = 'projects';

const allProjects = [...projects].sort((a, b) => a.order - b.order);

// The grid only ever holds featured projects, sorted by `order`. Every filter shows a subset in
// this same DOM order, so switching filters only toggles visibility and Flip never has to
// reorder elements.

/** Same rule for cards and table rows: "all" shows everything, a category what is in it. */
function isVisible(project, filterId) {
  return filterId === DEFAULT_FILTER || project.category === filterId;
}

function countVisible(list, filterId) {
  return list.filter((project) => isVisible(project, filterId)).length;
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

function isListHash() {
  return window.location.hash === `#${LIST_ID}`;
}

/**
 * Selected work: section header with filter chips, project grid, and the "All projects (n)"
 * button that opens the full list (ProjectTable) under it. The filter applies to both.
 * Grid: 1 column, 2 from sm, 3 from lg; cards fill their row so heights match.
 * Filter changes animate with GSAP Flip (instant under reduced motion), are announced in a
 * polite live region, and are kept in the URL as #work?filter={id}.
 */
function Work() {
  const [filter, setFilter] = useState(() => readFilterFromHash() ?? DEFAULT_FILTER);
  const [status, setStatus] = useState('');
  const [listOpen, setListOpen] = useState(isListHash);
  const caseStudy = useCaseStudyAddress();
  // Stays true after the first open: the dialog has to be on the page to close properly and give
  // focus back.
  const [caseStudyMounted, setCaseStudyMounted] = useState(false);
  if (caseStudy.project && !caseStudyMounted) setCaseStudyMounted(true);
  const tableId = useId();
  const reducedMotion = useReducedMotion();
  const gridRef = useRef(null);
  const flipState = useRef(null);
  const flipTimeline = useRef(null);
  const pendingReveal = useRef(null);

  // A shared "#work?filter=…" link has no element with that id, so the browser does not
  // scroll to the section by itself; "#projects" has one, but only after React has rendered.
  // Jump instantly like a normal anchor on page load, once fonts have loaded so the position
  // above does not shift afterwards.
  useEffect(() => {
    const targetId = readFilterFromHash() ? 'work' : isListHash() && LIST_ID;
    if (!targetId) return undefined;
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (!cancelled) document.getElementById(targetId)?.scrollIntoView({ behavior: 'instant' });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Case study links are in several sections. pointerover also comes at the start of a tap.
  useEffect(() => {
    document.addEventListener('pointerover', preloadCaseStudy);
    document.addEventListener('focusin', preloadCaseStudy);
    return () => {
      document.removeEventListener('pointerover', preloadCaseStudy);
      document.removeEventListener('focusin', preloadCaseStudy);
    };
  }, []);

  // A link to #projects while the page is open: the browser scrolls there, the list opens.
  useEffect(() => {
    function handleHashChange() {
      if (isListHash()) setListOpen(true);
    }
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  function toggleList() {
    // A closed list must not keep #projects in the address: a reload would open it again, and
    // following the same link a second time would not count as a change.
    if (listOpen && isListHash()) writeFilterToHash(filter);
    setListOpen(!listOpen);
  }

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
    setStatus(
      site.work.filterStatus(
        countVisible(featuredProjects, filterId),
        countVisible(allProjects, filterId),
      ),
    );
    writeFilterToHash(filterId);
  }

  // Links marked data-reveal-project (hero links to a project without a case study) point at a
  // card. If the current filter hides that card, the jump is cancelled and the filter
  // goes back to All, which shows every card; the effect below then follows the link once the
  // card is rendered. Projects that are not featured have no card, so their links are left alone.
  // Re-registered every render so it always sees the current filter.
  useEffect(() => {
    function handleClick(event) {
      const link = event.target.closest?.('a[data-reveal-project]');
      if (!link) return;
      const project = featuredProjects.find((item) => item.id === link.dataset.revealProject);
      if (!project || isVisible(project, filter)) return;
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
      className="flex flex-col gap-6 overflow-x-clip pb-16 lg:pb-24"
    >
      <SectionHeader id={TITLE_ID} title={site.work.title}>
        <div
          role="group"
          aria-label={site.work.filterGroupLabel}
          data-detect="filters"
          className="flex flex-wrap gap-2"
        >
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
        {featuredProjects.map((project) => (
          <li key={project.id} className={isVisible(project, filter) ? undefined : 'hidden'}>
            <ProjectCard project={project} />
          </li>
        ))}
      </ul>

      <div id={LIST_ID} className="scroll-mt-[calc(var(--nav-height)+var(--space-5))]">
        {/* -ml-1.5 cancels the text button's side padding so the label lines up with the grid. */}
        <Button
          variant="text"
          onClick={toggleList}
          aria-expanded={listOpen}
          aria-controls={tableId}
          className="-ml-1.5"
        >
          {site.work.allProjectsLabel} ({projectCount})
          <span aria-hidden="true">{listOpen ? '↑' : '↓'}</span>
        </Button>
        <ProjectTable
          id={tableId}
          open={listOpen}
          projects={allProjects.filter((project) => isVisible(project, filter))}
        />
      </div>

      {caseStudyMounted && (
        <ErrorBoundary onError={caseStudy.close}>
          <Suspense fallback={null}>
            <CaseStudy project={caseStudy.project} onClose={caseStudy.close} />
          </Suspense>
        </ErrorBoundary>
      )}
    </Container>
  );
}

export default Work;
