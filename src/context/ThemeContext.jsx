import { createContext, useCallback, useEffect, useMemo, useState } from 'react';

const THEMES = ['dark', 'light'];
const DEFAULT_THEME = 'dark';
const STORAGE_KEY = 'theme';

// Exported for useTheme only; the provider is the component this file is about.
// eslint-disable-next-line react-refresh/only-export-components
export const ThemeContext = createContext(null);

function isTheme(value) {
  return THEMES.includes(value);
}

// The inline script in index.html has already set data-theme before first paint.
function getInitialTheme() {
  const current = document.documentElement.dataset.theme;
  return isTheme(current) ? current : DEFAULT_THEME;
}

// Read the page background from the active token set, so the browser chrome
// colour comes from tokens.json instead of a second copy of the hex values.
function syncThemeColorMeta() {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) return;
  const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
  if (bg) meta.setAttribute('content', bg);
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    syncThemeColorMeta();
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Storage unavailable (private mode, blocked): theme still applies for this visit.
    }
  }, [theme]);

  const setTheme = useCallback((next) => {
    if (isTheme(next)) setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const value = useMemo(() => ({ theme, setTheme, toggleTheme }), [theme, setTheme, toggleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
