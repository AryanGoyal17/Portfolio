import { useEffect, useRef } from 'react';
import Dialog from '@/components/Dialog/Dialog.jsx';
import { site } from '@/data/site.js';
import { getNextCaseStudy } from '@/sections/work/caseStudies.js';
import CaseStudyMetrics from '@/sections/work/CaseStudyMetrics.jsx';
import CaseStudyNext from '@/sections/work/CaseStudyNext.jsx';
import CaseStudySide from '@/sections/work/CaseStudySide.jsx';
import CaseStudySteps from '@/sections/work/CaseStudySteps.jsx';
import CaseStudyTopBar from '@/sections/work/CaseStudyTopBar.jsx';

/** One titled part of the text, with an optional figure under the paragraph. */
function Part({ title, text, children }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-heading-2 text-text">{title}</h3>
      <p className="text-body-l text-text-secondary max-w-160 leading-[1.65]">{text}</p>
      {children}
    </section>
  );
}

/** 2:1 picture, or a dotted slot with its label until there is one. */
function Media({ media }) {
  return (
    <div className="border-border bg-surface-sunken flex aspect-2/1 w-full items-center justify-center overflow-hidden rounded-lg border bg-[radial-gradient(var(--dot-grid)_1px,transparent_1px)] bg-size-[18px_18px]">
      {media.src ? (
        // contain, not cover: figures and screenshots must not lose their edges.
        <img
          src={media.src}
          alt={media.alt}
          decoding="async"
          className="bg-surface-sunken size-full object-contain"
        />
      ) : (
        <span className="text-mono-label text-text-muted" aria-hidden="true">
          {media.label}
        </span>
      )}
    </div>
  );
}

/**
 * Case study: the reading view for one project, in a dialog over the page. The panel inside
 * the dialog scrolls (not the dialog itself, so using its scrollbar never counts as a click on
 * the backdrop). Full screen below sm. Spec: docs/design-spec-part-2.md section 5.
 *
 * @param {object} props
 * @param {import('@/data/projects.js').Project | null} props.project Needs a `caseStudy`; null
 *   while closed.
 * @param {() => void} props.onClose
 */
function CaseStudy({ project, onClose }) {
  const copy = site.work.caseStudy;
  const study = project?.caseStudy;
  const panelRef = useRef(null);
  const titleRef = useRef(null);
  const previousId = useRef(null);
  const id = project?.id ?? null;

  // "Next project" swaps the content while the dialog stays open: start reading at the top, and
  // move focus from the bottom bar to the new title, which also announces it.
  useEffect(() => {
    const swapped = id && previousId.current && previousId.current !== id;
    previousId.current = id;
    if (!swapped) return;
    panelRef.current.scrollTop = 0;
    titleRef.current.focus({ preventScroll: true });
  }, [id]);

  return (
    <Dialog
      open={Boolean(study)}
      onClose={onClose}
      label={project ? copy.dialogLabel(project.title) : undefined}
      className="w-full max-w-260 overflow-hidden sm:top-12 sm:w-[calc(100%-2*var(--space-4))]"
    >
      {study && (
        <div
          ref={panelRef}
          className="bg-bg border-border-strong flex h-dvh flex-col overflow-y-auto overscroll-contain sm:h-[calc(100dvh-var(--space-7))] sm:rounded-t-lg sm:border sm:border-b-0"
        >
          <CaseStudyTopBar project={project} onClose={onClose} />

          <div className="grid shrink-0 grow content-start gap-x-14 gap-y-10 px-5 pt-8 pb-14 sm:px-8 sm:pt-12 lg:grid-cols-[minmax(0,1fr)_15rem]">
            <div className="flex min-w-0 flex-col gap-12">
              <div className="flex flex-col gap-4">
                {/* 40/45px from the spec (between heading-1 and display-xl). */}
                <h2
                  ref={titleRef}
                  tabIndex={-1}
                  className="text-heading-1 text-text tracking-[-0.02em] text-balance focus:outline-none sm:text-[40px] sm:leading-[45px]"
                >
                  {project.title}
                </h2>
                <p className="text-body-l text-text-secondary max-w-160">{study.lead}</p>
              </div>

              <Media media={project.media} />

              <Part title={copy.problemTitle} text={study.problem} />
              <Part title={copy.approachTitle} text={study.approach}>
                <CaseStudySteps steps={study.steps} highlightStep={study.highlightStep} />
              </Part>
              <Part title={copy.resultTitle} text={study.result}>
                <CaseStudyMetrics metrics={study.metrics} />
              </Part>
              <Part title={copy.changeTitle} text={study.change} />
            </div>

            <CaseStudySide project={project} />
          </div>

          <CaseStudyNext project={getNextCaseStudy(project.id)} />
        </div>
      )}
    </Dialog>
  );
}

export default CaseStudy;
