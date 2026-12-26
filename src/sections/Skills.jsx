import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Container from '@/components/Container/Container.jsx';
import ErrorBoundary from '@/components/ErrorBoundary/ErrorBoundary.jsx';
import SectionHeader from '@/components/SectionHeader/SectionHeader.jsx';
import { site } from '@/data/site.js';
import { DEFAULT_SKILL_GROUP, skillGroups } from '@/data/skills.js';
import StaticSkillSpace from '@/sections/skills/StaticSkillSpace.jsx';

// three.js is only in this file, so it is downloaded when the panel first renders it.
const SkillSpace = lazy(() => import('@/sections/skills/SkillSpace.jsx'));

const TITLE_ID = 'skills-title';
/** Distance from the screen, in px, at which the section starts loading the 3D scene. */
const LOAD_MARGIN = 400;

/**
 * One skill group. The toggle button is stretched over the whole card instead of wrapping it:
 * a button may not contain a heading, and its content would be read out as one long name.
 * Hover, focus and click all lock the group; there is no unlocking, so one is always locked.
 */
function SkillCard({ group, locked, onLock }) {
  const { id, title, skills, usedIn } = group;
  const headingId = `skill-group-${id}`;

  return (
    <li
      className={`relative flex flex-col gap-1.5 rounded-lg border px-5 py-4.5 transition-colors duration-(--dur-fast) ease-(--ease-standard) ${
        locked ? 'border-accent-border bg-accent-subtle' : 'border-border bg-surface'
      }`}
    >
      <h3 id={headingId} className="text-heading-3 text-text">
        {title}
      </h3>
      <p className={`text-body ${locked ? 'text-text' : 'text-text-secondary'}`}>
        {skills.join(', ')}
      </p>
      <p className="text-mono-s text-text-muted">
        {site.skills.usedInLabel} <span className="text-accent">{usedIn.join(', ')}</span>
      </p>
      {/* Mouse events, not pointer events: a finger scrolling past must not lock cards. */}
      <button
        type="button"
        aria-pressed={locked}
        aria-labelledby={headingId}
        onMouseEnter={onLock}
        onFocus={onLock}
        onClick={onLock}
        className="absolute inset-0 size-full cursor-pointer rounded-lg"
      />
    </li>
  );
}

/**
 * The skill space: a static picture, replaced by the 3D scene once that has drawn its first
 * frame. If the scene can't be downloaded or WebGL is missing, the picture stays for good.
 * Decoration (both parts are aria-hidden); fills its positioned parent.
 *
 * @param {object} props
 * @param {string} props.lockedId Id of the highlighted group in skills.js.
 * @param {React.RefObject<HTMLElement>} props.sectionRef The section; the scene loads when it is
 *   close to the screen.
 */
function SkillPanel({ lockedId, sectionRef }) {
  const [phase, setPhase] = useState('static'); // static → loading → live, or failed
  const handleReady = useCallback(() => setPhase('live'), []);
  const handleFail = useCallback(() => setPhase('failed'), []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        setPhase((current) => (current === 'static' ? 'loading' : current));
      },
      { rootMargin: `${LOAD_MARGIN}px 0px` },
    );
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [sectionRef]);

  return (
    <>
      {phase !== 'live' && <StaticSkillSpace lockedId={lockedId} />}
      {(phase === 'loading' || phase === 'live') && (
        <ErrorBoundary onError={handleFail}>
          <Suspense fallback={null}>
            <SkillSpace lockedId={lockedId} onReady={handleReady} onFail={handleFail} />
          </Suspense>
        </ErrorBoundary>
      )}
    </>
  );
}

/**
 * Skills: the skill space on the left, one card per group on the right. One column below lg,
 * with the panel (4:3) first. The panel is decoration; the cards say everything on their own.
 * Spec: docs/design-spec-part-2.md section 2.
 */
function Skills() {
  const [lockedId, setLockedId] = useState(DEFAULT_SKILL_GROUP);
  const sectionRef = useRef(null);

  return (
    <Container
      as="section"
      ref={sectionRef}
      id="skills"
      aria-labelledby={TITLE_ID}
      className="flex flex-col gap-6 pb-16 lg:gap-8 lg:pb-24"
    >
      <SectionHeader id={TITLE_ID} title={site.skills.title} />

      {/* From lg the grid stretches the panel to the height of the card column. */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
        <div
          data-detect="skill-space"
          className="relative aspect-4/3 overflow-hidden rounded-lg border border-border bg-surface-sunken lg:aspect-auto"
        >
          <SkillPanel lockedId={lockedId} sectionRef={sectionRef} />
        </div>

        <ul data-detect="skill-list" className="flex flex-col gap-3">
          {skillGroups.map((group) => (
            <SkillCard
              key={group.id}
              group={group}
              locked={group.id === lockedId}
              onLock={() => setLockedId(group.id)}
            />
          ))}
        </ul>
      </div>
    </Container>
  );
}

export default Skills;
