import { useRef } from 'react';
import Button from '@/components/Button/Button.jsx';
import Container from '@/components/Container/Container.jsx';
import SectionHeader from '@/components/SectionHeader/SectionHeader.jsx';
import { site } from '@/data/site.js';
import { links } from '@/data/links.js';
import { useTimelineScan } from '@/sections/experience/useTimelineScan.js';

const TITLE_ID = 'experience-title';

/**
 * One timeline entry. The dot and the line sit in a 32px gutter on the left; the line runs from
 * under this dot to just above the next one, so the last entry has none. The date is a 150px
 * column from sm and sits above the role below it.
 */
function TimelineItem({ item, last }) {
  const { dates, role, org, summary, current } = item;

  return (
    <li className="relative grid grid-cols-1 gap-x-6 gap-y-1 pb-8 pl-8 last:pb-0 sm:grid-cols-[--spacing(37.5)_minmax(0,1fr)]">
      <span
        data-timeline-dot
        aria-hidden="true"
        className={`absolute top-1.75 left-0 size-2.75 rounded-pill ${
          current ? 'bg-accent' : 'border-2 border-detect-candidate bg-bg'
        }`}
      />
      {!last && (
        <span
          aria-hidden="true"
          className="absolute top-6 -bottom-1 left-1.25 w-px bg-border-strong"
        />
      )}

      {/* Same line height as the role, so both share a baseline from sm. */}
      <p className={`text-mono-label leading-6.5 ${current ? 'text-accent' : 'text-text-muted'}`}>
        {dates}
      </p>
      <div className="flex flex-col gap-1">
        <h3 className="text-heading-3 text-text">{role}</h3>
        <p className="text-body font-medium text-text">{org}</p>
        <p className="text-body max-w-140 text-text-secondary">{summary}</p>
      </div>
    </li>
  );
}

/** Side panel: education, awards and certificates, and the full résumé link. */
function EducationPanel({ education, awards, resumeCta }) {
  return (
    <div
      data-detect="education"
      className="flex flex-col gap-4.5 rounded-lg border border-border bg-surface p-5"
    >
      <div className="flex flex-col gap-1">
        <h3 className="text-heading-3 text-text">{education.title}</h3>
        <p className="text-body font-medium text-text">{education.degree}</p>
        <p className="text-body text-text-secondary">{education.school}</p>
        <p className="text-mono-label text-text-muted">{education.meta}</p>
      </div>

      <div className="flex flex-col gap-2.5 border-t border-border pt-4.5">
        <h3 className="text-heading-3 text-text">{awards.title}</h3>
        <ul className="flex flex-col gap-2.5">
          {awards.items.map((award) => (
            <li key={award.name} className="flex items-baseline justify-between gap-3">
              <span className="text-body text-text">{award.name}</span>
              <span className="text-mono-label shrink-0 text-text-muted">{award.date}</span>
            </li>
          ))}
        </ul>
      </div>

      <Button href={links.resume} variant="secondary" size="tap" external className="w-full">
        {resumeCta}
      </Button>
    </div>
  );
}

/**
 * Experience: timeline on the left, education and awards panel (340px) on the right. One column
 * below lg. The first time the timeline comes into view, one scan line passes down it.
 * Spec: docs/design-spec-part-2.md section 3.
 */
function Experience() {
  const { experience } = site;
  const timelineRef = useRef(null);
  useTimelineScan(timelineRef);

  return (
    <Container
      as="section"
      id="experience"
      aria-labelledby={TITLE_ID}
      className="flex flex-col gap-6 pb-16 lg:gap-8 lg:pb-24"
    >
      <SectionHeader id={TITLE_ID} title={experience.title} />

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_--spacing(85)] lg:items-start lg:gap-16">
        {/* relative: the scan line is placed against this box while it passes. */}
        <div ref={timelineRef} className="relative">
          <ol data-timeline>
            {experience.items.map((item, index) => (
              <TimelineItem
                key={`${item.role} ${item.org}`}
                item={item}
                last={index === experience.items.length - 1}
              />
            ))}
          </ol>
        </div>

        <EducationPanel
          education={experience.education}
          awards={experience.awards}
          resumeCta={experience.resumeCta}
        />
      </div>
    </Container>
  );
}

export default Experience;
