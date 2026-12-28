import { useEffect, useRef, useState } from 'react';
import Dialog from '@/components/Dialog/Dialog.jsx';
import VisuallyHidden from '@/components/VisuallyHidden/VisuallyHidden.jsx';
import AskView from '@/components/CommandPalette/AskView.jsx';
import SearchView from '@/components/CommandPalette/SearchView.jsx';
import { site } from '@/data/site.js';
import { useDetection } from '@/hooks/useDetection.js';
import { replaceHash } from '@/hooks/useHash.js';
import { askQuestion, getKnownAnswer } from '@/lib/ask/askQuestion.js';
import { getFollowUps } from '@/lib/ask/followUps.js';
import { getCaseStudyByHash } from '@/sections/work/caseStudies.js';
import './CommandPalette.css';

/**
 * Follows a link on this page, once the palette is closed. The address is what opens and closes
 * a case study, so one that is open under the palette needs extra care.
 *
 * @param {string} href With its "#".
 */
function follow(href) {
  const openCaseStudy = document.querySelector('dialog[open]');

  // From one case study to another, like "Next project": no history entry, so that closing
  // does not go back to the first one.
  if (openCaseStudy && getCaseStudyByHash(href)) {
    replaceHash(href);
    return;
  }

  // Leaving a case study closes it, and the browser then gives focus back to the link that
  // opened it. Following the link a second time moves focus on to its target.
  openCaseStudy?.addEventListener('close', () => window.location.assign(href), { once: true });
  window.location.assign(href);
}

/**
 * Runs an action that needs the page itself, once the palette is closed. A case study that is
 * open under the palette is closed first, by going to the top of the page.
 *
 * @param {() => void} action
 */
function runOnPage(action) {
  const openCaseStudy = document.querySelector('dialog[open]');
  if (!openCaseStudy) {
    action();
    return;
  }
  openCaseStudy.addEventListener('close', action, { once: true });
  window.location.assign('#top');
}

/**
 * The list, or the answer to a question. Only on the page while the palette is open, so every
 * opening starts with the list and an empty field.
 *
 * @param {object} props
 * @param {() => void} props.onClose
 * @param {(action: () => void) => void} props.closeThen Closes, then runs the action.
 */
function PaletteContent({ onClose, closeThen }) {
  const [asked, setAsked] = useState(null); // null: the list
  const [announcement, setAnnouncement] = useState('');
  const detection = useDetection();
  const request = useRef(null); // AbortController of the latest question to the AI

  // Closing the palette takes this off the page.
  useEffect(() => () => request.current?.abort(), []);

  function goTo(href) {
    closeThen(() => follow(href));
  }

  function runDetection() {
    closeThen(() => runOnPage(detection.start));
  }

  /** @param {import('@/lib/ask/askQuestion.js').AskResult} result */
  function showAnswer(question, result) {
    setAsked({ question, ...result, followUps: getFollowUps(question, result) });
    // With the question, so that a second question with the same answer is announced too.
    setAnnouncement(`${question} ${result.answer}`);
  }

  async function ask(question) {
    // Already on its way.
    if (asked?.kind === 'waiting' && asked.question === question) return;
    request.current?.abort();

    // Shown at once, without the waiting state in between.
    const known = getKnownAnswer(question);
    if (known) {
      showAnswer(question, known);
      return;
    }

    const controller = new AbortController();
    request.current = controller;
    setAsked({ question, kind: 'waiting' });
    setAnnouncement(site.palette.ask.waiting);
    const result = await askQuestion(question, controller.signal);
    // Cancelled by a newer question, going back or closing.
    if (!controller.signal.aborted) showAnswer(question, result);
  }

  function goBack() {
    request.current?.abort();
    setAsked(null);
    setAnnouncement('');
  }

  return (
    // Max height: the space above and 24px below stay free, the view scrolls.
    <div className="bg-surface border-border-strong flex h-dvh flex-col overflow-hidden sm:h-auto sm:max-h-[calc(100dvh-var(--palette-top)-(--spacing(6)))] sm:rounded-lg sm:border">
      {asked ? (
        <AskView asked={asked} onAsk={ask} onBack={goBack} onGo={goTo} onClose={onClose} />
      ) : (
        <SearchView
          onAsk={ask}
          onGo={goTo}
          onDetect={runDetection}
          closeThen={closeThen}
          onAnnounce={setAnnouncement}
          onClose={onClose}
        />
      )}
      {/* Outside the views: a live region only announces changes to content it already has. */}
      <VisuallyHidden as="p" aria-live="polite">
        {announcement}
      </VisuallyHidden>
    </div>
  );
}

/** Space above the palette: 120px, or 16px on short screens (such as a laptop at 200% zoom), where
 *  120px would leave the list hardly any room. */
const PALETTE_TOP =
  '[--palette-top:--spacing(30)] [@media(height<30rem)]:[--palette-top:--spacing(4)]';

/**
 * Command palette: search, actions and questions in a dialog, 120px from the top; full screen
 * below sm. Downloaded on first open, see PaletteContext.
 * Spec: docs/design-spec-part-2.md sections 6 and 7.
 *
 * @param {object} props
 * @param {boolean} props.open
 * @param {() => void} props.onClose
 */
function CommandPalette({ open, onClose }) {
  const afterClose = useRef(null);

  // Runs after Dialog's own effect, so the dialog is closed by now: the page can scroll again,
  // and focus is back on it and may move on to where a link leads.
  useEffect(() => {
    if (open || !afterClose.current) return;
    const action = afterClose.current;
    afterClose.current = null;
    action();
  }, [open]);

  function closeThen(action) {
    afterClose.current = action;
    onClose();
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      label={site.palette.label}
      className={`shadow-overlay w-full max-w-160 sm:top-(--palette-top) sm:w-[calc(100%-2*var(--space-4))] sm:rounded-lg ${PALETTE_TOP}`}
    >
      <PaletteContent onClose={onClose} closeThen={closeThen} />
    </Dialog>
  );
}

export default CommandPalette;
