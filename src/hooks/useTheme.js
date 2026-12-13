import { useContext } from 'react';
import { ThemeContext } from '@/context/ThemeContext.jsx';

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === null) {
    throw new Error(
      'useTheme() must be used inside <ThemeProvider>. Wrap <App /> in it (see main.jsx).',
    );
  }
  return context;
}
