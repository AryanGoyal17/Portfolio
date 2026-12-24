import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme.js';
import { useThemeSwitch } from '@/hooks/useThemeSwitch.js';

function ThemeToggle() {
  const { theme } = useTheme();
  const switchTheme = useThemeSwitch();
  const isDark = theme === 'dark';
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';
  const Icon = isDark ? Sun : Moon;

  return (
    <button
      type="button"
      onClick={(event) => switchTheme(event.currentTarget)}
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
