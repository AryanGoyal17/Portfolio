import { useEffect, useRef, useState } from 'react';
import DetectionFrame from '@/components/DetectionFrame/DetectionFrame.jsx';
import { site } from '@/data/site.js';
import { gsap, useGSAP } from '@/lib/gsap.js';
import { finishIntro, shouldPlayIntro } from '@/lib/intro.js';
import { EASE } from '@/lib/motion.js';

/**
 * Any of these skips to the end. Listening only: the event still does its normal job. A tap or
 * click counts once it is complete, so it cannot also land on a link under the dark screen.
 */
const SKIP_EVENTS = ['click', 'keydown', 'wheel', 'touchmove'];
/** Seconds: line sweep, lock, hold, dock. Total 1.6s. */
const TIME = { scan: 0.7, lock: 0.15, hold: 0.25, dock: 0.5 };
/** Size of the logo in the middle of the screen, compared with the navbar. */
const LOGO_SCALE = 2;

const { opening, shortName } = site;

/**
 * Opening animation: a line scans the dark screen, brackets lock onto the logo, and the logo
 * moves to its place in the navbar while the page fades in. The page is already rendered
 * underneath. The navbar logo carries data-intro-target.
 * Spec: docs/design-spec-part-2.md section 8.
 */
function Intro() {
  const [playing, setPlaying] = useState(shouldPlayIntro);
  const rootRef = useRef(null);

  // Over, or nothing to play: release the hero scan.
  useEffect(() => {
    if (!playing) finishIntro();
  }, [playing]);

  useGSAP(
    () => {
      const root = rootRef.current;
      const target = document.querySelector('[data-intro-target]');
      if (!playing || !target) return undefined;

      const select = gsap.utils.selector(root);
      const [logo] = select('[data-intro-logo]');
      const [counter] = select('[data-intro-counter]');
      const brackets = select('.detect-frame__brackets');
      const tag = select('.detect-frame__tag');

      // The logo is a copy of the navbar one, in the same place. It only starts out moved to the
      // middle and enlarged, so where it ends is exact by itself.
      const place = target.getBoundingClientRect();
      gsap.set(target, { opacity: 0 });
      gsap.set(logo, {
        left: place.left,
        top: place.top,
        x: root.clientWidth / 2 - (place.left + place.width / 2),
        y: root.clientHeight / 2 - (place.top + place.height / 2),
        scale: LOGO_SCALE,
        autoRound: false, // GSAP rounds left and top to whole pixels
      });
      // Brackets and tag keep their usual size on the enlarged logo.
      const tokens = getComputedStyle(target);
      const bracketProps = { '--df-arm': '--bracket-size', '--bracket-weight': '--bracket-weight' };
      const bracketSizes = (scale) =>
        Object.fromEntries(
          Object.entries(bracketProps).map(([prop, token]) => [
            prop,
            `${parseFloat(tokens.getPropertyValue(token)) / scale}px`,
          ]),
        );
      gsap.set(logo, bracketSizes(LOGO_SCALE));
      gsap.set(tag, { opacity: 0, scale: 1 / LOGO_SCALE, transformOrigin: '0% 100%' });

      const lockAt = TIME.scan;
      const dockAt = TIME.scan + TIME.lock + TIME.hold;
      const score = { value: 0 };

      const timeline = gsap
        .timeline({ onComplete: () => setPlaying(false) })
        // Scan
        .fromTo(
          select('[data-intro-line]'),
          { y: 0 },
          { y: root.clientHeight, duration: TIME.scan, ease: EASE.standard },
          0,
        )
        .to(
          score,
          {
            value: opening.confidence,
            duration: TIME.scan,
            ease: 'none',
            onUpdate: () => {
              counter.textContent = score.value.toFixed(2);
            },
          },
          0,
        )
        // Lock
        .set(select('[data-intro-candidate], [data-intro-scanning]'), { display: 'none' }, lockAt)
        .set(select('[data-intro-found]'), { display: 'inline' }, lockAt)
        .set(tag, { opacity: 1 }, lockAt)
        .fromTo(
          brackets,
          { opacity: 0, scale: 1.3 },
          { opacity: 1, scale: 1, duration: TIME.lock, ease: EASE.snap },
          lockAt,
        )
        // Dock. The page is visible from here on, so clicks belong to it.
        .set(root, { pointerEvents: 'none' }, dockAt)
        .to(
          logo,
          { x: 0, y: 0, scale: 1, ...bracketSizes(1), duration: TIME.dock, ease: EASE.standard },
          dockAt,
        )
        .to(
          [...select('[data-intro-backdrop], [data-intro-meta]'), ...tag],
          { opacity: 0, duration: TIME.dock, ease: EASE.standard },
          dockAt,
        );

      const skip = () => timeline.progress(1);
      SKIP_EVENTS.forEach((name) => window.addEventListener(name, skip, { passive: true }));

      // useGSAP undoes the inline styles, also the navbar logo's, in the same frame in which the
      // overlay leaves the page.
      return () => SKIP_EVENTS.forEach((name) => window.removeEventListener(name, skip));
    },
    { scope: rootRef, dependencies: [playing], revertOnUpdate: true },
  );

  if (!playing) return null;

  return (
    <div ref={rootRef} aria-hidden="true" className="fixed inset-0 z-50 overflow-hidden">
      <div data-intro-backdrop="" className="bg-bg absolute inset-0" />
      <DetectionFrame
        as="div"
        variant="block"
        state="candidate"
        data-intro-candidate=""
        className="absolute top-1/2 left-1/2 h-28 w-38 -translate-1/2"
      />
      <div
        data-intro-line=""
        className="bg-accent shadow-glow-scan absolute inset-x-0 top-0 h-px"
      />
      {/* Same classes as the logo in Navbar.jsx. */}
      <DetectionFrame
        variant="block"
        tag={opening.tag}
        confidence={opening.confidence}
        data-intro-logo=""
        className="text-mono-label text-accent absolute flex size-9.5 items-center justify-center"
      >
        {shortName}
      </DetectionFrame>
      <p
        data-intro-meta=""
        className="text-mono-s text-text-muted absolute inset-x-0 bottom-0 flex justify-between p-5"
      >
        <span data-intro-scanning="">
          {opening.scanning} <span data-intro-counter="">0.00</span>
        </span>
        <span data-intro-found="" className="text-accent hidden">
          {opening.found}
        </span>
        <span className="text-text-secondary">{opening.skip} →</span>
      </p>
    </div>
  );
}

export default Intro;
