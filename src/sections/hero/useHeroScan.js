import { useEffect, useRef } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion.js';
import { useSessionFlag } from '@/hooks/useSessionFlag.js';
import { gsap, useGSAP } from '@/lib/gsap.js';
import { introDone } from '@/lib/intro.js';
import { DUR, EASE } from '@/lib/motion.js';

/** sessionStorage key: the scan has already played in this tab. */
const FLAG = 'scanPlayed';
/** Gap between consecutive locks (target, then each intro highlight). */
const LOCK_STAGGER = 0.15;
/** Low opacity the candidate boxes flicker at before settling visible. */
const FLICKER = 0.45;
/** Opacity of the faint line that passes over the hero text column (spec: at most .35). */
const SWEEP_OPACITY = 0.3;
/** Rise of each detection-log row as it fades in, in px. */
const ROW_RISE = 8;
/** Inline styles the timeline writes; cleared at the end so the CSS final state takes over. */
const ANIMATED_PROPS = 'opacity,transform';

/**
 * Hero scan motion (docs/design-spec.md section 3, docs/design/reference/scan-storyboard.png).
 *
 * Plays once per session, after fonts are ready and the opening animation is over, unless
 * reduced motion is on. Initial states are set only here, so without JS, on a revisit or with
 * reduced motion the static final design shows. Only lines, brackets, tags, candidate boxes and
 * log rows move, by transform and opacity, so no frame needs a new layout; text never hides. Elements are found by data attributes inside `scopeRef`:
 * data-scan-text (text column), data-scan-line, data-candidate, data-target,
 * data-highlight (intro frames), data-log-row.
 *
 * Timeline (~2.2s): scan line top → bottom (DUR.scan) with a faint line over the text column and
 * candidate flicker; line settles at its place in the CSS; target locks; the three highlights lock 0.15s apart,
 * each tag counting up to its confidence, with its detection-log row rising in.
 *
 * @param {React.RefObject<HTMLElement>} scopeRef The hero section.
 */
export function useHeroScan(scopeRef) {
  const [scanPlayed, setScanPlayed] = useSessionFlag(FLAG);
  const reducedMotion = useReducedMotion();
  const timelineRef = useRef(null);

  // Decided once, at mount: setting the flag re-renders the hero but must not restart or
  // revert the running timeline, so there are no dependencies.
  useGSAP(
    (context, contextSafe) => {
      if (scanPlayed || reducedMotion) return undefined;

      const scope = scopeRef.current;
      let cancelled = false;
      let sweep = null;
      let restoreTags = () => {};

      const start = contextSafe(() => {
        if (cancelled || !scope) return;

        const all = (selector) => [...scope.querySelectorAll(selector)];
        const textColumn = scope.querySelector('[data-scan-text]');
        const scanLine = scope.querySelector('[data-scan-line]');
        const candidates = all('[data-candidate]');
        const rows = all('[data-log-row]');
        // Locked frames in lock order: the viewport target first, then the intro highlights.
        const frames = [scope.querySelector('[data-target]'), ...all('[data-highlight]')].filter(
          Boolean,
        );
        const brackets = frames.map((frame) => frame.querySelector('.detect-frame__brackets'));
        const tags = frames.map((frame) => frame.querySelector('[data-detect-tag]'));

        // Confidence counters. The tag's own text node is updated (not replaced), so React
        // keeps its reference; the final text is restored on completion or cleanup.
        const counters = frames.map((frame, index) => {
          const node = tags[index]?.firstChild;
          const value = Number(frame.dataset.confidence);
          if (!node || Number.isNaN(value)) return null;
          const finalText = node.nodeValue;
          const prefix = finalText.slice(0, finalText.length - value.toFixed(2).length);
          return { node, value, finalText, prefix, current: 0 };
        });
        const writeCounter = (counter) => {
          counter.node.nodeValue = counter.prefix + counter.current.toFixed(2);
        };
        restoreTags = () => {
          counters.forEach((counter) => {
            if (counter) counter.node.nodeValue = counter.finalText;
          });
        };

        // Faint line over the text column: exists only while it passes, then removed.
        if (textColumn) {
          sweep = document.createElement('div');
          sweep.setAttribute('aria-hidden', 'true');
          sweep.className = 'pointer-events-none absolute inset-x-0 top-0 h-px bg-accent';
          textColumn.append(sweep);
        }

        // Initial states.
        const lineRest = scanLine.offsetTop;
        const lineEnd = scanLine.offsetParent.clientHeight - lineRest;
        gsap.set(scanLine, { y: -lineRest });
        if (sweep) gsap.set(sweep, { y: 0, opacity: SWEEP_OPACITY });
        gsap.set(candidates, { opacity: 0 });
        gsap.set(brackets, { opacity: 0, scale: 1.15 });
        gsap.set(tags, { opacity: 0 });
        gsap.set(rows, { opacity: 0, y: ROW_RISE });
        counters.forEach((counter) => counter && writeCounter(counter));

        const finish = () => {
          sweep?.remove();
          sweep = null;
          restoreTags();
          gsap.set([scanLine, ...candidates, ...brackets, ...tags, ...rows], {
            clearProps: ANIMATED_PROPS,
          });
        };

        const tl = gsap.timeline({ paused: true, onComplete: finish });
        timelineRef.current = tl;

        // a. Scan: both lines sweep top to bottom; candidates flicker twice, ending visible.
        if (sweep) {
          tl.to(
            sweep,
            {
              y: textColumn.clientHeight,
              duration: DUR.scan,
              ease: EASE.standard,
              onComplete: () => {
                sweep?.remove();
                sweep = null;
              },
            },
            0,
          );
        }
        tl.to(scanLine, { y: lineEnd, duration: DUR.scan, ease: EASE.standard }, 0)
          .to(
            candidates,
            {
              keyframes: { opacity: [0, FLICKER, 0, FLICKER, 0, 1], easeEach: 'none' },
              duration: DUR.scan,
              ease: 'none',
            },
            0,
          )
          .to(scanLine, { y: 0, duration: DUR.fast, ease: EASE.standard }, DUR.scan);

        // b. Lock: target first, then each highlight; log rows follow the highlights.
        const lockStart = DUR.scan + DUR.fast;
        frames.forEach((frame, index) => {
          const at = lockStart + index * LOCK_STAGGER;
          tl.to(brackets[index], { opacity: 1, scale: 1, duration: DUR.fast, ease: EASE.snap }, at);
          tl.to(tags[index], { opacity: 1, duration: DUR.fast, ease: EASE.standard }, at);

          const counter = counters[index];
          if (counter) {
            tl.to(
              counter,
              {
                current: counter.value,
                duration: DUR.slow,
                ease: EASE.standard,
                onUpdate: () => writeCounter(counter),
              },
              at,
            );
          }

          // Row n belongs to highlight n (frame n + 1, after the target).
          const row = rows[index - 1];
          if (row) {
            tl.to(row, { opacity: 1, y: 0, duration: DUR.base, ease: EASE.standard }, at);
          }
        });
        // c. Rest: onComplete hands every element back to its static CSS final state.

        // The start state is already set, so the hero never flashes its final state while the
        // intro fades out on top of it.
        introDone.then(() => {
          if (cancelled) return;
          setScanPlayed(true);
          tl.play();
        });
      });

      const fontsReady = document.fonts?.ready ?? Promise.resolve();
      fontsReady.then(start);

      return () => {
        cancelled = true;
        timelineRef.current = null;
        sweep?.remove();
        sweep = null;
        restoreTags();
      };
    },
    { scope: scopeRef },
  );

  // Reduced motion switched on mid-scan: jump straight to the final state.
  useEffect(() => {
    if (reducedMotion) timelineRef.current?.progress(1);
  }, [reducedMotion]);
}
