import { useCallback, useState } from 'react';

function readFlag(key) {
  try {
    return window.sessionStorage.getItem(key) === 'true';
  } catch {
    return false; // Storage unavailable (private mode, blocked).
  }
}

/**
 * A boolean kept in sessionStorage under `key` (e.g. "the hero scan has run").
 * Returns [value, setValue]; value is false when storage can't be read.
 *
 * @param {string} key
 * @returns {[boolean, (next: boolean) => void]}
 */
export function useSessionFlag(key) {
  const [value, setValue] = useState(() => readFlag(key));

  const set = useCallback(
    (next) => {
      const flag = Boolean(next);
      setValue(flag);
      try {
        if (flag) window.sessionStorage.setItem(key, 'true');
        else window.sessionStorage.removeItem(key);
      } catch {
        // Storage unavailable: the value still holds for this render tree.
      }
    },
    [key],
  );

  return [value, set];
}
