import { useRef } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion.js';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap.js';
import { DUR, EASE } from '@/lib/motion.js';

/** One pass of the line down the timeline, in seconds (spec: 900ms). */
const SWEEP = 0.9;
/** Peak scale of a dot as the line reaches it. */
const DOT_PULSE = 1.5;

/**
 * One-time scan of the experience timeline (docs/design-spec-part-2.md section 3, Scroll
 * motion): a 1px accent line passes down it and each dot pulses as the line reaches it. Text is
 * never touched, and only transform and opacity are animated.
 *
 * Plays the first time the top of the timeline is between the top of the screen and 70% down it,
 * so it also starts from the first dot for a reader who comes back up from below. Under reduced
 * motion nothing is created.
 *
 * Expects [data-timeline] (the list) and [data-timeline-dot] inside `scopeRef`.
 *
 * @param {React.RefObject<HTMLElement>} scopeRef Positioned wrapper around the list. The line is
 *   added to it, because a list may only contain list items.
 */
export function useTimelineScan(scopeRef) {
  const reducedMotion = useReducedMotion();
  const played = useRef(false);

  useGSAP(
    () => {
      const scope = scopeRef.current;
      const list = scope?.querySelector('[data-timeline]');
      if (!list || reducedMotion || played.current) return undefined;

      let line = null;
      const removeLine = () => {
        line?.remove();
        line = null;
      };

      const play = () => {
        const { top, height } = list.getBoundingClientRect();

        // Exists only while it moves.
        line = document.createElement('div');
        line.setAttribute('aria-hidden', 'true');
        line.className =
          'pointer-events-none absolute inset-x-0 top-0 h-px bg-accent shadow-glow-scan';
        scope.append(line);

        const tl = gsap.timeline({
          onComplete: () => {
            played.current = true;
          },
        });

        // Constant speed, so the dots light up evenly and each one's moment is its position.
        tl.fromTo(line, { y: 0 }, { y: height, duration: SWEEP, ease: 'none' }, 0)
          .fromTo(line, { opacity: 0 }, { opacity: 1, duration: DUR.fast, ease: 'none' }, 0)
          .to(
            line,
            { opacity: 0, duration: DUR.fast, ease: 'none', onComplete: removeLine },
            SWEEP - DUR.fast,
          );

        list.querySelectorAll('[data-timeline-dot]').forEach((dot) => {
          const box = dot.getBoundingClientRect();
          const at = ((box.top + box.height / 2 - top) / height) * SWEEP;
          tl.to(dot, { scale: DOT_PULSE, duration: DUR.fast, ease: EASE.standard }, at).to(
            dot,
            { scale: 1, duration: DUR.base, ease: EASE.standard, clearProps: 'transform' },
            at + DUR.fast,
          );
        });
      };

      // ScrollTrigger measures on load and window resize only. The project filter above changes
      // the page height without either, so measure again whenever the page height changes.
      const pageObserver = new ResizeObserver(() => trigger.refresh());
      pageObserver.observe(document.body);

      const trigger = ScrollTrigger.create({
        trigger: list,
        start: 'top 70%',
        end: 'top top',
        onToggle: (self) => {
          if (!self.isActive) return;
          self.kill();
          pageObserver.disconnect();
          play();
        },
      });

      // useGSAP reverts the trigger and the tweens; the rest is ours to clean up.
      return () => {
        pageObserver.disconnect();
        removeLine();
      };
    },
    { scope: scopeRef, dependencies: [reducedMotion], revertOnUpdate: true },
  );
}
