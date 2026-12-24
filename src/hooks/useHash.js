import { useSyncExternalStore } from 'react';

/** Hook subscribers that replaceHash has to tell itself, see below. */
const listeners = new Set();

function subscribe(callback) {
  listeners.add(callback);
  window.addEventListener('hashchange', callback);
  window.addEventListener('popstate', callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener('hashchange', callback);
    window.removeEventListener('popstate', callback);
  };
}

function getSnapshot() {
  return window.location.hash;
}

/** The address's hash with its "#", or "" without one; updates on links, Back and Forward. */
export function useHash() {
  return useSyncExternalStore(subscribe, getSnapshot);
}

/**
 * Changes the hash without a new history entry and without scrolling. The browser fires no
 * event for this, so components using useHash are told here.
 *
 * @param {string} hash     With its "#".
 * @param {unknown} [state] New history.state of the entry; the current one is kept by default.
 */
export function replaceHash(hash, state = window.history.state) {
  window.history.replaceState(state, '', hash);
  listeners.forEach((listener) => listener());
}
