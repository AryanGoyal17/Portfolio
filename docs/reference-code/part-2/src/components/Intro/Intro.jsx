import { useEffect, useRef, useState } from 'react';
import DetectionFrame from '@/components/DetectionFrame/DetectionFrame.jsx';
import { site } from '@/data/site.js';
import { gsap, useGSAP } from '@/lib/gsap.js';
import { finishIntro, shouldPlayIntro } from '@/lib/intro.js';
import { EASE } from '@/lib/motion.js';

/** Any of these skips to the end. Listening only: the event still does its normal job. */
const SKIP_EVENTS = ['pointerdown', 'keydown', 'wheel', 'touchmove'];
/** Seconds: line sweep, lock, hold, dock. Total 1.6s. */
const TIME = { scan: 0.7, lock: 0.15, hold: 0.25, dock: 0.5 };

/**
 * Opening animation: a line scans the dark screen, brackets lock onto the logo, and the logo
 * moves to its place in the navbar while the page fades in. The page is already rendered
 * underneath. The navbar logo carries data-intro-target.
 */
function Intro() {
  const [playing, setPlaying] = useState(shouldPlayIntro);
  const rootRef = useRef(null);

  // Nothing to play: release the hero scan straight away.
  useEffect(() => {
    if (!playing) finishIntro();
  }, [playing]);

  useGSAP(
    (context, contextSafe) => {
      if (!playing) return undefined;
      const root = rootRef.current;
      const select = gsap.utils.selector(root);
      const [logo] = select('[data-intro-logo]');
      const [counter] = select('[data-intro-counter]');
      const target = document.querySelector('[data-intro-target]');
      const score = { value: 0 };
      let cancelled = false;
      let timeline = null;

      gsap.set(target, { opacity: 0 });
      gsap.set(select('.detect-frame__brackets, .detect-frame__tag'), { opacity: 0 });

      const start = contextSafe(() => {
        if (cancelled) return;
        // Measured after fonts load, so the logo lands exactly on the navbar one.
        const from = logo.getBoundingClientRect();
        const to = target.getBoundingClientRect();
        timeline = gsap
          .timeline({ onComplete: () => setPlaying(false) })
          .fromTo(
            select('[data-intro-line]'),
            { yPercent: 0, top: '0%' },
            { top: '100%', duration: TIME.scan, ease: EASE.standard },
          )
          .to(
            score,
            {
              value: 0.99,
              duration: TIME.scan,
              ease: 'none',
              onUpdate: () => {
                counter.textContent = score.value.toFixed(2);
              },
            },
            0,
          )
          .set(select('.detect-frame__tag'), { opacity: 1 })
          .fromTo(
            select('.detect-frame__brackets'),
            { opacity: 0, scale: 1.3 },
            { opacity: 1, scale: 1, duration: TIME.lock, ease: EASE.snap },
            '<',
          )
          .to(
            logo,
            {
              x: to.left + to.width / 2 - (from.left + from.width / 2),
              y: to.top + to.height / 2 - (from.top + from.height / 2),
              scale: to.width / from.width,
              duration: TIME.dock,
              ease: EASE.standard,
            },
            `+=${TIME.hold}`,
          )
          .to(
            select('[data-intro-backdrop], [data-intro-meta], .detect-frame__tag'),
            { opacity: 0, duration: TIME.dock, ease: EASE.standard },
            '<',
          );
      });
      (document.fonts?.ready ?? Promise.resolve()).then(start);

      const skip = () => {
        if (timeline) timeline.progress(1);
        else setPlaying(false);
      };
      SKIP_EVENTS.forEach((name) => window.addEventListener(name, skip, { passive: true }));
      return () => {
        cancelled = true;
        SKIP_EVENTS.forEach((name) => window.removeEventListener(name, skip));
        gsap.set(target, { clearProps: 'opacity' });
      };
    },
    { scope: rootRef, dependencies: [playing], revertOnUpdate: true },
  );

  if (!playing) return null;

  return (
    <div ref={rootRef} aria-hidden="true" className="fixed inset-0 z-50">
      <div data-intro-backdrop="" className="bg-bg absolute inset-0" />
      <div
        data-intro-line=""
        className="bg-accent shadow-glow-scan absolute inset-x-0 top-0 h-px"
        data-intro-meta=""
      />
      <div className="absolute inset-0 flex items-center justify-center">
        <DetectionFrame
          variant="block"
          tag="aryan 0.99"
          data-intro-logo=""
          className="flex size-19 items-center justify-center font-mono text-[28px] text-accent"
        >
          {site.shortName}
        </DetectionFrame>
      </div>
      <p
        data-intro-meta=""
        className="text-mono-s text-text-muted absolute inset-x-0 bottom-0 flex justify-between p-5"
      >
        <span>
          scanning <span data-intro-counter="">0.00</span>
        </span>
        <span className="text-text-secondary">Press any key to skip</span>
      </p>
    </div>
  );
}

export default Intro;
