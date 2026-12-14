import { useEffect, useRef } from 'react';

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

/** Focusable elements inside `root` that are currently rendered (not display: none / hidden). */
function getFocusable(root) {
  if (!root) return [];
  return [...root.querySelectorAll(FOCUSABLE)].filter(
    (element) => element.getClientRects().length > 0,
  );
}

/**
 * Keeps keyboard focus inside a container while `active` is true.
 *
 * On activation, focus moves to the first focusable element in the container. Tab and
 * Shift+Tab wrap around inside it, Esc calls `onEscape`. On deactivation, focus goes back to
 * `returnFocusRef` (or to whatever had focus before activation).
 *
 * @param {React.RefObject<HTMLElement>} containerRef  Element whose descendants take focus.
 * @param {object} options
 * @param {boolean} options.active
 * @param {Function} [options.onEscape]
 * @param {React.RefObject<HTMLElement>} [options.returnFocusRef]  Focused on deactivation.
 * @param {React.RefObject<HTMLElement>[]} [options.includeRefs]   Elements outside the
 *   container that stay in the Tab cycle, placed before it (e.g. the button that closes it).
 */
export function useFocusTrap(containerRef, { active, onEscape, returnFocusRef, includeRefs = [] }) {
  // Latest options in a ref, so the effect only re-runs when `active` changes.
  const optionsRef = useRef({ onEscape, returnFocusRef, includeRefs });
  useEffect(() => {
    optionsRef.current = { onEscape, returnFocusRef, includeRefs };
  });

  useEffect(() => {
    if (!active) return undefined;

    const previouslyFocused = document.activeElement;

    function cycle() {
      const extras = optionsRef.current.includeRefs
        .map((ref) => ref.current)
        .filter((element) => element && element.getClientRects().length > 0);
      return [...extras, ...getFocusable(containerRef.current)];
    }

    getFocusable(containerRef.current)[0]?.focus({ preventScroll: true });

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        optionsRef.current.onEscape?.();
        return;
      }
      if (event.key !== 'Tab') return;

      const elements = cycle();
      if (elements.length === 0) {
        event.preventDefault();
        return;
      }

      const first = elements[0];
      const last = elements[elements.length - 1];
      const index = elements.indexOf(document.activeElement);

      if (event.shiftKey && index <= 0) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (index === -1 || index === elements.length - 1)) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      const target = optionsRef.current.returnFocusRef?.current ?? previouslyFocused;
      target?.focus?.({ preventScroll: true });
    };
  }, [active, containerRef]);
}
