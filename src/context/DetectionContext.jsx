import { createContext, lazy, Suspense, useCallback, useMemo, useState } from 'react';
import ErrorBoundary from '@/components/ErrorBoundary/ErrorBoundary.jsx';

const DetectionMode = lazy(() => import('@/components/DetectionMode/DetectionMode.jsx'));

// Exported for useDetection only; the provider is the component this file is about.
// eslint-disable-next-line react-refresh/only-export-components
export const DetectionContext = createContext(null);

/**
 * On/off state of detection mode, and the mode itself, which is downloaded the first time it
 * starts and is only on the page while it is on. The palette starts it.
 */
export function DetectionProvider({ children }) {
  const [isOn, setIsOn] = useState(false);

  const start = useCallback(() => {
    // Instant: the first boxes, at the top, are on the page for good after a few milliseconds.
    window.scrollTo({ top: 0, behavior: 'instant' });
    setIsOn(true);
  }, []);

  const stop = useCallback(() => setIsOn(false), []);

  const value = useMemo(() => ({ start }), [start]);

  return (
    <DetectionContext.Provider value={value}>
      {children}
      {isOn && (
        <ErrorBoundary onError={stop}>
          <Suspense fallback={null}>
            <DetectionMode onExit={stop} />
          </Suspense>
        </ErrorBoundary>
      )}
    </DetectionContext.Provider>
  );
}
