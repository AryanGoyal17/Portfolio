import { useRef, useState } from 'react';
import Button from '@/components/Button/Button.jsx';
import DetectionFrame from '@/components/DetectionFrame/DetectionFrame.jsx';
import VisuallyHidden from '@/components/VisuallyHidden/VisuallyHidden.jsx';
import { site } from '@/data/site.js';
import { useReducedMotion } from '@/hooks/useReducedMotion.js';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap.js';
import { DUR, EASE } from '@/lib/motion.js';
import './ProjectTable.css';

/** href of a link whose page does not exist yet (see ProjectLink in projects.js). */
const PENDING_HREF = '#';

const HEAD_CELL = 'text-mono-s text-text-muted h-11 px-4 text-left';
// 60px rows from sm, taller (never tighter) when a name wraps. Below sm the row is a grid with
// its own padding.
const CELL = 'sm:h-15 sm:px-4 sm:py-2';

/** Body cell. The role is explicit for the stacked layout, see ProjectTable. */
function Cell({ className, children }) {
  return (
    // The rule counts every <td> as an interactive grid cell; here it is plain table text.
    // eslint-disable-next-line jsx-a11y/no-interactive-element-to-noninteractive-role
    <td role="cell" className={`${CELL} ${className}`}>
      {children}
    </td>
  );
}

/** First link of a project, or "soon" while it has no address yet. */
function ProjectRowLink({ project }) {
  const [link] = project.links;

  if (!link || link.href === PENDING_HREF) {
    return <span className="text-body-s text-text-muted">{site.work.linkPending}</span>;
  }

  return (
    // -mr-1.5 cancels the text button's side padding, so the label lines up with the column.
    <Button variant="text" href={link.href} className="-mr-1.5">
      {link.label}
      <VisuallyHidden>, {project.title}</VisuallyHidden>
      <span aria-hidden="true">→</span>
    </Button>
  );
}

/**
 * One project. A table row from sm; below it a stacked block: run and status, then the name,
 * then type and link.
 */
function ProjectRow({ project }) {
  const { runLabel, title, category, status } = project;

  return (
    <tr
      role="row"
      className="project-row border-border hover:bg-surface-raised has-[:focus-visible]:bg-surface-raised border-t transition-colors duration-(--dur-fast) ease-(--ease-standard) max-sm:grid max-sm:grid-cols-[1fr_auto] max-sm:gap-x-4 max-sm:gap-y-1.5 max-sm:p-4 max-sm:first:border-t-0"
    >
      <Cell className="text-mono-label text-accent">{runLabel}</Cell>
      <th
        scope="row"
        role="rowheader"
        className={`${CELL} text-body text-text text-left font-semibold max-sm:col-span-2 max-sm:row-start-2`}
      >
        {/* inline-block, so a name that wraps still gets one frame around all its lines. */}
        <DetectionFrame interactive className="-ml-1.5 inline-block whitespace-normal">
          {title}
        </DetectionFrame>
      </th>
      <Cell className="text-mono-label text-text-secondary max-sm:row-start-3">{category}</Cell>
      <Cell className="text-mono-label text-text-muted max-sm:col-start-2 max-sm:row-start-1 max-sm:text-right">
        {status}
      </Cell>
      <Cell className="text-right max-sm:col-start-2 max-sm:row-start-3">
        <ProjectRowLink project={project} />
      </Cell>
    </tr>
  );
}

/**
 * The full project list, opened by the "All projects" button in Work. Height animates open and
 * closed (instant under reduced motion). While closed it is out of the Tab order and hidden
 * from screen readers: inert at once, display: none when the animation is done.
 *
 * The explicit table roles look redundant, but below sm the rows are laid out as a grid, and
 * browsers may drop the built-in table semantics when display changes.
 * Spec: docs/design-spec-part-2.md section 4.
 *
 * @param {object} props
 * @param {string} props.id   Target of the button's aria-controls.
 * @param {boolean} props.open
 * @param {import('@/data/projects.js').Project[]} props.projects Rows, in this order.
 */
function ProjectTable({ id, open, projects }) {
  const { tableHeadings: headings, allProjectsLabel } = site.work;
  const panelRef = useRef(null);
  // Hidden from the first render on, not only once the effect below runs: the browser would lay
  // out every row while the page loads, for nothing. After that GSAP is in charge of it.
  const [startStyle] = useState(open ? undefined : { display: 'none' });
  const wasOpen = useRef(open);
  const reducedMotion = useReducedMotion();

  // Also runs when a filter changes the number of rows, which changes the height as well.
  useGSAP(
    () => {
      const panel = panelRef.current;
      const toggled = wasOpen.current !== open;
      wasOpen.current = open;
      if (!open && !toggled) return; // Closed and staying closed.

      function settle() {
        gsap.set(panel, { display: open ? 'block' : 'none', height: 'auto' });
        // The page is now longer or shorter: the navbar's scroll progress must measure again.
        // One by one, because ScrollTrigger.refresh() also resets the scroll position for a
        // moment, which cancels a smooth scroll that is just starting (a jump to #projects).
        ScrollTrigger.getAll().forEach((trigger) => trigger.refresh());
      }

      gsap.killTweensOf(panel);
      if (!toggled || reducedMotion) {
        settle();
        return;
      }

      // Starting from the current height lets a second click turn the animation around.
      if (panel.style.display === 'none') gsap.set(panel, { display: 'block', height: 0 });
      gsap.to(panel, {
        height: open ? 'auto' : 0,
        duration: DUR.slow,
        ease: EASE.standard,
        onComplete: settle,
      });
    },
    { dependencies: [open, projects.length] },
  );

  return (
    <div ref={panelRef} id={id} inert={!open} className="overflow-hidden" style={startStyle}>
      {/* Padding, not a margin on the panel, so the gap grows together with the height. */}
      <div className="pt-5">
        <div className="bg-surface border-border relative overflow-hidden rounded-lg border">
          <table role="table" aria-label={allProjectsLabel} className="w-full max-sm:block">
            <thead className="max-sm:sr-only">
              <tr role="row">
                <th scope="col" role="columnheader" className={HEAD_CELL}>
                  {headings.run}
                </th>
                <th scope="col" role="columnheader" className={HEAD_CELL}>
                  {headings.project}
                </th>
                <th scope="col" role="columnheader" className={HEAD_CELL}>
                  {headings.type}
                </th>
                <th scope="col" role="columnheader" className={HEAD_CELL}>
                  {headings.status}
                </th>
                <th scope="col" role="columnheader" className={`${HEAD_CELL} text-right`}>
                  {headings.link}
                </th>
              </tr>
            </thead>
            <tbody className="max-sm:block">
              {projects.map((project) => (
                <ProjectRow key={project.id} project={project} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default ProjectTable;
