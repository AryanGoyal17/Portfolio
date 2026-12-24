import { useContext } from 'react';
import { PaletteContext } from '@/context/PaletteContext.jsx';

/** The command palette: { isOpen, open, close, toggle, preload }. */
export function usePalette() {
  const context = useContext(PaletteContext);
  if (context === null) {
    throw new Error('usePalette() must be used inside <PaletteProvider> (see App.jsx).');
  }
  return context;
}
