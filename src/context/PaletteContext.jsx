import { createContext, lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import ErrorBoundary from '@/components/ErrorBoundary/ErrorBoundary.jsx';

// cmdk is only in this file, so it is downloaded with the palette.
const loadPalette = () => import('@/components/CommandPalette/CommandPalette.jsx');
const CommandPalette = lazy(loadPalette);

/** Downloads the palette ahead of the first open. Failing is fine: opening tries again. */
function preload() {
  loadPalette().catch(() => {});
}

// Exported for usePalette only; the provider is the component this file is about.
// eslint-disable-next-line react-refresh/only-export-components
export const PaletteContext = createContext(null);

function isShortcut(event) {
  const { ctrlKey, metaKey, altKey, shiftKey, key } = event;
  return (ctrlKey || metaKey) && !altKey && !shiftKey && key.toLowerCase() === 'k';
}

/**
 * Open state of the command palette, its keyboard shortcut (Ctrl+K and Cmd+K, anywhere on the
 * page), and the palette itself, which is downloaded the first time it opens.
 */
export function PaletteProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  // Stays true after the first open: the dialog has to be on the page to close properly and
  // give focus back.
  const [isMounted, setIsMounted] = useState(false);

  const open = useCallback(() => {
    setIsMounted(true);
    setIsOpen(true);
  }, []);

  const close = useCallback(() => setIsOpen(false), []);

  const toggle = useCallback(() => {
    setIsMounted(true);
    setIsOpen((current) => !current);
  }, []);

  useEffect(() => {
    function handleKeyDown(event) {
      if (!isShortcut(event)) return;
      // Browsers use the same keys for their address or search bar.
      event.preventDefault();
      // Holding the keys down must not make it flicker.
      if (!event.repeat) toggle();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggle]);

  const value = useMemo(
    () => ({ isOpen, open, close, toggle, preload }),
    [isOpen, open, close, toggle],
  );

  return (
    <PaletteContext.Provider value={value}>
      {children}
      {isMounted && (
        <ErrorBoundary onError={close}>
          <Suspense fallback={null}>
            <CommandPalette open={isOpen} onClose={close} />
          </Suspense>
        </ErrorBoundary>
      )}
    </PaletteContext.Provider>
  );
}
