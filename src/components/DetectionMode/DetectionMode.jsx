import { useCallback, useEffect, useRef, useState } from 'react';
import Button from '@/components/Button/Button.jsx';
import DetectionFrame from '@/components/DetectionFrame/DetectionFrame.jsx';
import { findObjects } from '@/components/DetectionMode/findObjects.js';
import { detectionBar } from '@/data/detection.js';
import { useReducedMotion } from '@/hooks/useReducedMotion.js';
import { gsap, useGSAP } from '@/lib/gsap.js';
import { DUR, EASE } from '@/lib/motion.js';
import './DetectionMode.css';

/** Seconds between two boxes snapping in. */
const STAGGER = 0.04;
/** Smallest change in size, in px, that counts as a new layout. Less is rounding. */
const MIN_CHANGE = 1;

/** Decorative boxes. The layer takes no space and no clicks, and cuts off what is too wide. */
function BoxLayer({ boxes, className }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none inset-x-0 top-0 h-0 overflow-x-clip ${className}`}
    >
      {boxes.map(({ label, confidence, tagBelow, place }) => (
        <DetectionFrame
          key={`${label} ${place.left} ${place.top}`}
          as="div"
          variant="block"
          tag={label}
          confidence={confidence}
          className={`absolute ${tagBelow ? 'detection-box--tag-below' : ''}`}
          style={place}
        />
      ))}
    </div>
  );
}

/**
 * Detection mode: the model runs on the whole page. Boxes snap in over what detection.js lists,
 * top to bottom (all at once under reduced motion), and a bar at the bottom counts them. The page
 * stays usable underneath. Exit and Esc end it, and so does anything that would leave the boxes
 * in the wrong place or on top of something else: a new layout, or a dialog.
 * Spec: docs/design-spec-part-2.md section 9.
 *
 * @param {object} props
 * @param {() => void} props.onExit Must take this off the page. Keep it stable.
 */
function DetectionMode({ onExit }) {
  const [found, setFound] = useState({ boxes: [], count: null });
  const reducedMotion = useReducedMotion();
  const rootRef = useRef(null);
  const barRef = useRef(null);
  const previousFocus = useRef(null);

  // One frame after the bar: screen readers only announce changes to a live region they know.
  useEffect(() => {
    let observer = null;
    const frame = requestAnimationFrame(() => {
      const result = findObjects();
      setFound(result);

      // The page's own size covers turned phones, resized windows and an opened project list; the
      // elements', a changed filter. The first call for each only reports the size it starts with.
      const startSizes = new Map();
      observer = new ResizeObserver((entries) => {
        const changed = entries.some(({ target, contentRect: { width, height } }) => {
          const start = startSizes.get(target);
          if (!start) {
            startSizes.set(target, { width, height });
            return false;
          }
          return (
            Math.abs(width - start.width) >= MIN_CHANGE ||
            Math.abs(height - start.height) >= MIN_CHANGE
          );
        });
        if (changed) onExit();
      });
      observer.observe(document.body);
      result.boxes.forEach(({ element }) => observer.observe(element));
    });
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [onExit]);

  useEffect(() => {
    previousFocus.current = document.activeElement;
  }, []);

  const exit = useCallback(() => {
    // The Exit button is about to go; focus must not go with it.
    if (barRef.current.contains(document.activeElement)) {
      previousFocus.current?.focus({ preventScroll: true });
    }
    onExit();
  }, [onExit]);

  useEffect(() => {
    function handleKeyDown(event) {
      // The mobile menu also closes on Esc, and marks the key as used.
      if (event.key === 'Escape' && !event.defaultPrevented) exit();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [exit]);

  // Any dialog: case study or palette.
  useEffect(() => {
    const observer = new MutationObserver(() => {
      if (document.querySelector('dialog[open]')) onExit();
    });
    observer.observe(document.body, { subtree: true, attributeFilter: ['open'] });
    return () => observer.disconnect();
  }, [onExit]);

  useGSAP(
    () => {
      if (reducedMotion || found.boxes.length === 0) return;
      gsap.fromTo(
        '.detect-frame__brackets',
        { opacity: 0, scale: 1.15 },
        { opacity: 1, scale: 1, duration: DUR.fast, ease: EASE.snap, stagger: STAGGER },
      );
      gsap.fromTo(
        '.detect-frame__tag',
        { opacity: 0 },
        { opacity: 1, duration: DUR.fast, ease: EASE.standard, stagger: STAGGER },
      );
    },
    { scope: rootRef, dependencies: [found, reducedMotion], revertOnUpdate: true },
  );

  return (
    <div ref={rootRef}>
      {/* Above the navbar and first, so that the boxes snap in from top to bottom. */}
      <BoxLayer boxes={found.boxes.filter((box) => box.pinned)} className="fixed z-50" />
      {/* Under the navbar and the mobile menu, like the page. */}
      <BoxLayer boxes={found.boxes.filter((box) => !box.pinned)} className="absolute z-20" />

      <div
        ref={barRef}
        className="bg-surface border-border-strong fixed inset-x-4 bottom-7 z-20 mx-auto flex w-fit items-center gap-5 rounded-md border py-1.25 pr-2 pl-5"
      >
        <p role="status" className="text-body-s text-text">
          {found.count !== null && detectionBar.status(found.count)}
        </p>
        <Button variant="secondary" size="sm" onClick={exit}>
          {detectionBar.exit}
          <span
            aria-hidden="true"
            className="text-mono-label text-text-secondary font-normal not-pointer-fine:hidden"
          >
            {detectionBar.escHint}
          </span>
        </Button>
      </div>
    </div>
  );
}

export default DetectionMode;
