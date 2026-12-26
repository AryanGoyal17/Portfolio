import { useLayoutEffect } from 'react';

/**
 * Opens a link like /#work at its section. The browser looks for the section before React has
 * put it on the page, so it stays at the top by itself. Before the first paint, without smooth
 * scrolling. Not on reload, Back and Forward: there the browser restores the reader's position.
 */
export function useInitialHash() {
  useLayoutEffect(() => {
    const [navigation] = performance.getEntriesByType('navigation');
    if (navigation?.type !== 'navigate') return;
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
  }, []);
}
