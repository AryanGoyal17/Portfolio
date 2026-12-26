import { useRef } from 'react';
import { site } from '@/data/site.js';
import { useReducedMotion } from '@/hooks/useReducedMotion.js';
import { gsap, useGSAP } from '@/lib/gsap.js';
import { DUR } from '@/lib/motion.js';

/**
 * Stands where the answer will be, about as high as a short one: a 1px line passes down it until
 * the answer is there. Under reduced motion only the text.
 */
function Waiting() {
  const boxRef = useRef(null);
  const lineRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (reducedMotion) return;
      const line = lineRef.current;
      // Constant speed, and fading at both ends, so the jump back to the top does not show.
      gsap
        .timeline({ repeat: -1 })
        .fromTo(
          line,
          { y: 0 },
          { y: boxRef.current.clientHeight - 1, duration: DUR.scan, ease: 'none' },
          0,
        )
        .fromTo(line, { opacity: 0 }, { opacity: 1, duration: DUR.fast, ease: 'none' }, 0)
        .to(line, { opacity: 0, duration: DUR.fast, ease: 'none' }, DUR.scan - DUR.fast);
    },
    { scope: boxRef, dependencies: [reducedMotion], revertOnUpdate: true },
  );

  return (
    <div ref={boxRef} className="relative flex h-20 w-full items-center">
      <p className="text-mono-s text-text-muted">{site.palette.ask.waiting}</p>
      {!reducedMotion && (
        <div
          ref={lineRef}
          aria-hidden="true"
          className="bg-accent shadow-glow-scan pointer-events-none absolute inset-x-0 top-0 h-px"
        />
      )}
    </div>
  );
}

export default Waiting;
