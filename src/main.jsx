import { lazy, StrictMode, Suspense } from 'react';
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

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>{page}</ThemeProvider>
  </StrictMode>,
);

showConsoleNote();
