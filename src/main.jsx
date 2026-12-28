import { lazy, startTransition, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import '@/styles/index.css';
import { ThemeProvider } from '@/context/ThemeContext.jsx';
import { showConsoleNote } from '@/lib/consoleNote.js';
import App from '@/App.jsx';

let page = <App />;

// Dev-only token preview (/?tokens). The DEV check is replaced with `false` in
// production builds, so the import below is removed and the preview is not bundled.
if (import.meta.env.DEV && new URLSearchParams(window.location.search).has('tokens')) {
  const TokenPreview = lazy(() => import('@/dev/TokenPreview.jsx'));
  page = (
    <Suspense fallback={null}>
      <TokenPreview />
    </Suspense>
  );
}

// As a transition, React builds the page in slices of a few ms instead of one long block, so a
// slow phone can already react to the reader. It still appears all at once.
startTransition(() => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <ThemeProvider>{page}</ThemeProvider>
    </StrictMode>,
  );
});

showConsoleNote();
