import { useContext } from 'react';
import { DetectionContext } from '@/context/DetectionContext.jsx';

/** Detection mode: { start }, which scrolls to the top and turns it on. It ends by itself. */
export function useDetection() {
  const context = useContext(DetectionContext);
  if (context === null) {
    throw new Error('useDetection() must be used inside <DetectionProvider> (see App.jsx).');
  }
  return context;
}
