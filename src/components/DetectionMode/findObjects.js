import { detectionTargets } from '@/data/detection.js';

/** Most boxes on the page at once. */
const MAX_BOXES = 30;
/** Space between an element and its box, in px. */
const PADDING = 6;
/**
 * What the page has locked by itself: the logo, the hero highlights, the photo and the skill
 * space. It needs no second box, but it counts as found. Not the active nav link, whose frame
 * comes and goes while scrolling.
 */
const ALREADY_LOCKED = '.detect-frame--locked:not(.detect-frame--interactive, nav *)';

function isVisible(element) {
  const { width, height } = element.getBoundingClientRect();
  return width > 0 && height > 0 && getComputedStyle(element).visibility !== 'hidden';
}

/**
 * @typedef {object} DetectionBox
 * @property {Element} element    What the box is around.
 * @property {string} label
 * @property {number} confidence
 * @property {boolean} tagBelow
 * @property {boolean} pinned     In the sticky navbar: the box stays on screen with it.
 * @property {{ left: number, top: number, width: number, height: number }} place In px, from the
 *   top left of the page, or of the screen for a pinned box.
 */

/**
 * Finds the visible elements of detection.js on the page as it is right now.
 *
 * @returns {{ boxes: DetectionBox[], count: number }} Boxes from top to bottom, and the number of
 *   objects found, with those the page had already framed.
 */
export function findObjects() {
  const boxes = detectionTargets
    .flatMap(({ selector, label, confidence, max, tagBelow = false }) =>
      [...document.querySelectorAll(selector)]
        .filter(isVisible)
        .slice(0, max)
        .map((element) => {
          const { left, top, width, height } = element.getBoundingClientRect();
          const pinned = element.closest('header') !== null;
          const place = {
            left: left - PADDING,
            top: top - PADDING + (pinned ? 0 : window.scrollY),
            width: width + PADDING * 2,
            height: height + PADDING * 2,
          };
          return { element, label, confidence, tagBelow, pinned, place };
        }),
    )
    .sort((a, b) => a.place.top - b.place.top || a.place.left - b.place.left)
    .slice(0, MAX_BOXES);

  const alreadyLocked = [...document.querySelectorAll(ALREADY_LOCKED)].filter(isVisible);
  return { boxes, count: boxes.length + alreadyLocked.length };
}
