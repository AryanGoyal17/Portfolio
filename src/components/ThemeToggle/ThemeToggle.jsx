import { flushSync } from 'react-dom';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme.js';

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';
  const Icon = isDark ? Sun : Moon;

  function handleClick(event) {
    if (!document.startViewTransition || prefersReducedMotion()) {
      toggleTheme();
      return;
    }

    const root = document.documentElement;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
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
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={label}
      title={label}
      // 44×40 visual (spec); the ::before strip stretches the hit area to 44px tall.
      className="bg-surface text-text border-border-strong hover:border-accent-border rounded-md border relative inline-flex h-10 w-11 items-center justify-center transition-colors duration-(--dur-fast) ease-(--ease-standard) cursor-pointer before:absolute before:inset-x-0 before:top-1/2 before:h-(--tap-min) before:-translate-y-1/2 before:content-['']"
    >
      <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
    </button>
  );
}

export default ThemeToggle;
