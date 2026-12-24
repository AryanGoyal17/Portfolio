import { useEffect, useRef } from 'react';
import { replaceHash, useHash } from '@/hooks/useHash.js';
import { getCaseStudyByHash } from '@/sections/work/caseStudies.js';

/** Key in history.state that says how a case study's history entry came about. */
const ENTRY_KEY = 'caseStudyEntry';
/** A link on this site opened it: the entry before it is this page, so closing can go back. */
const OPENED_HERE = 'opened';
/** The visitor came to the site on this address: going back would leave the site. */
const ARRIVED_ON = 'arrived';

/** Address after closing a case study the visitor arrived on. */
const FALLBACK_HASH = '#work';

/**
 * The open case study, taken from the address (#case-{id}), so every one can be shared and Back
 * closes it. An unknown id counts as none.
 *
 * Each case study entry is marked in history.state the first time it is seen. The mark stays
 * with the entry through reloads, Back, Forward and "Next project".
 *
 * @returns {{ project: import('@/data/projects.js').Project | null, close: () => void }}
 */
export function useCaseStudyAddress() {
  const hash = useHash();
  const project = getCaseStudyByHash(hash);
  const isPageLoad = useRef(true);
  const goingBack = useRef(false);

  useEffect(() => {
    const mark = isPageLoad.current ? ARRIVED_ON : OPENED_HERE;
    isPageLoad.current = false;
    goingBack.current = false;

    const { state } = window.history;
    if (!getCaseStudyByHash(hash) || state?.[ENTRY_KEY]) return;
    window.history.replaceState({ ...state, [ENTRY_KEY]: mark }, '');
  }, [hash]);

  // The dialog gives focus back to whatever had it before opening. Safari does not focus a link
  // when it is clicked, so do it here.
  useEffect(() => {
    function handleClick(event) {
      event.target.closest?.('a[href^="#case-"]')?.focus({ preventScroll: true });
    }
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  function close() {
    // The dialog also reports closing after Back has already changed the address, and going back
    // takes a moment, in which a second click must not go back twice.
    if (goingBack.current || !getCaseStudyByHash(window.location.hash)) return;

    if (window.history.state?.[ENTRY_KEY] === OPENED_HERE) {
      goingBack.current = true;
      window.history.back();
    } else {
      replaceHash(FALLBACK_HASH, null);
    }
  }

  return { project, close };
}
