import { useEffect, useState } from 'react';

/** Activation line, as a fraction of the viewport height from the top. */
const ACTIVE_LINE = 0.4;
/** Zero-height observer root on the activation line. */
const ROOT_MARGIN = `-${ACTIVE_LINE * 100}% 0px -${(1 - ACTIVE_LINE) * 100}% 0px`;
/** Slack in px for "scrolled to the bottom" (sub-pixel scroll positions, zoom). */
const BOTTOM_TOLERANCE = 2;

/**
 * Id of the section the reader is in, for the navbar's active link.
 *
 * A section is active while it spans the line 40% down the viewport. Returns null while the
 * line is on anything else, such as the hero. When the page is scrolled to the bottom, the
 * last id is active even if it never reached the line.
 *
 * @param {string[]} ids Section ids in page order, without '#'.
 * @returns {string|null}
 */
export function useActiveSection(ids) {
  const idsKey = ids.join(' ');
  const [lineId, setLineId] = useState(null);
  const [atBottom, setAtBottom] = useState(false);

  // Section on the activation line. The observer signals when a section's edge crosses the
  // line; positions are then read directly rather than trusting isIntersecting on a
  // zero-height root.
  useEffect(() => {
    const elements = idsKey
      .split(' ')
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (elements.length === 0) return undefined;

    function update() {
      const line = window.innerHeight * ACTIVE_LINE;
      let current = null;
      for (const element of elements) {
        const { top, bottom } = element.getBoundingClientRect();
        if (top <= line && bottom > line) current = element.id;
      }
      setLineId(current);
    }

    const observer = new IntersectionObserver(update, { rootMargin: ROOT_MARGIN });
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [idsKey]);

  // Bottom of the page: checked once per frame at most while scrolling or resizing.
  useEffect(() => {
    let frame = 0;

    function check() {
      frame = 0;
      const { scrollHeight } = document.documentElement;
      const bottom = window.scrollY + window.innerHeight;
      setAtBottom(window.scrollY > 0 && bottom >= scrollHeight - BOTTOM_TOLERANCE);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(check);
    }

    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  if (atBottom && ids.length > 0) return ids[ids.length - 1];
  return lineId;
}
