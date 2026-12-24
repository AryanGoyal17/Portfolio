import { flushSync } from 'react-dom';
import { useTheme } from '@/hooks/useTheme.js';

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Centre of an element, or of the screen without one. */
function getCentre(element) {
  if (!element) return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  const { left, top, width, height } = element.getBoundingClientRect();
  return { x: left + width / 2, y: top + height / 2 };
}

/**
 * Switches between dark and light; the new theme spreads over the page in a circle (at once
 * under reduced motion, or without View Transitions). Used by ThemeToggle and the palette.
 *
 * @returns {(origin?: Element) => void} The circle starts at `origin`, by default at the centre
 *   of the screen.
 */
export function useThemeSwitch() {
  const { toggleTheme } = useTheme();

  return function switchTheme(origin) {
    if (!document.startViewTransition || prefersReducedMotion()) {
      toggleTheme();
      return;
    }

    const root = document.documentElement;
    const { x, y } = getCentre(origin);
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    // The body colour transition would make the "new" snapshot start half-faded.
    root.dataset.themeTransition = '';

    // flushSync so the new theme is in the DOM when the browser captures the new state.
    const transition = document.startViewTransition(() => {
      flushSync(toggleTheme);
    });

    transition.ready
      .then(() => {
        const styles = getComputedStyle(root);
        root.animate(
          {
            clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`],
          },
          {
            duration: parseFloat(styles.getPropertyValue('--dur-slow')),
            easing: styles.getPropertyValue('--ease-standard').trim(),
            pseudoElement: '::view-transition-new(root)',
          },
        );
      })
      .catch(() => {
        // Transition was skipped; the theme has already changed.
      });

    transition.finished.finally(() => {
      delete root.dataset.themeTransition;
    });
  };
}
