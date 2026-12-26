import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import Button from '@/components/Button/Button.jsx';
import CloseButton from '@/components/CommandPalette/CloseButton.jsx';
import Waiting from '@/components/CommandPalette/Waiting.jsx';
import { focusInput } from '@/components/CommandPalette/focusInput.js';
import { links } from '@/data/links.js';
import { site } from '@/data/site.js';
import { getSources } from '@/lib/ask/knowledge.js';
import { cleanQuestion, QUESTION_LENGTH } from '@/lib/ask/question.js';
import { isPlaceholder } from '@/lib/placeholder.js';

const copy = site.palette.ask;
const sources = getSources();

/** Footer text by kind of answer. The other kinds have no footer. */
const notes = { ai: copy.aiNote, prepared: copy.preparedNote };

/** Link to the real Aryan: email, or LinkedIn until there is an address. */
function ContactLink(props) {
  const target = isPlaceholder(links.email)
    ? { href: links.linkedin, external: true }
    : { href: `mailto:${links.email}` };

  return (
    <Button {...target} {...props}>
      {copy.contactCta}
      <span aria-hidden="true">→</span>
    </Button>
  );
}

/** "found in": the parts of the page an answer comes from. Following one closes the palette. */
function Sources({ ids, onGo }) {
  const found = ids.map((id) => sources.find((source) => source.id === id)).filter(Boolean);
  if (found.length === 0) return null;

  function handleClick(event, href) {
    // Leave "open in a new tab" and similar to the browser.
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onGo(href);
  }

  return (
    // 12px between lines, so the 44px hit areas of the 32px chips do not overlap.
    <div className="text-mono-s flex flex-wrap items-center gap-x-2 gap-y-3">
      <span className="text-text-muted">{copy.foundIn}</span>
      {found.map(({ id, label, href }) => (
        <a
          key={id}
          href={href}
          onClick={(event) => handleClick(event, href)}
          className="border-accent-border bg-accent-subtle text-accent hover:text-accent-hover hover:border-accent relative inline-flex min-h-8 items-center rounded-sm border px-2.5 no-underline transition-colors duration-(--dur-fast) ease-(--ease-standard) before:absolute before:inset-x-0 before:top-1/2 before:h-(--tap-min) before:-translate-y-1/2 before:content-['']"
        >
          {label}
        </a>
      ))}
    </div>
  );
}

/** The answer, always as plain text: it can come from the AI. */
function Answer({ asked, onAsk, onGo }) {
  const { answer, sources: sourceIds, followUps, kind } = asked;

  return (
    <>
      <p className="text-body text-text leading-[1.65] wrap-anywhere">{answer}</p>
      {kind === 'none' && <ContactLink variant="secondary" size="tap" />}
      <Sources ids={sourceIds} onGo={onGo} />
      {followUps.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {followUps.map((followUp) => (
            <button
              key={followUp}
              type="button"
              onClick={() => onAsk(followUp)}
              className="border-border-strong text-body-s text-text hover:border-accent-border min-h-(--tap-min) cursor-pointer rounded-md border px-3.5 py-2 text-left transition-colors duration-(--dur-fast) ease-(--ease-standard)"
            >
              {followUp}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

/**
 * @typedef {object} Asked
 * @property {string} question
 * @property {'waiting' | 'ai' | 'prepared' | 'none'} kind  "waiting": no answer yet, and none of
 *   the properties below. The others are those of AskResult in lib/ask/askQuestion.js.
 * @property {string} [answer]
 * @property {string[]} [sources]    Ids from getSources().
 * @property {string[]} [followUps]  Other questions to offer.
 */

/**
 * The palette's answer view. From sm the input is in the top bar; on phones the bar has a title
 * and the input moves to the bottom, next to an "Ask" button. It is one input either way, placed
 * by the grid. The palette announces the answer to screen readers.
 * Spec: docs/design-spec-part-2.md section 7.
 *
 * @param {object} props
 * @param {Asked} props.asked
 * @param {(question: string) => void} props.onAsk
 * @param {() => void} props.onBack
 * @param {(href: string) => void} props.onGo Closes, then follows a link on the page.
 * @param {() => void} props.onClose
 */
function AskView({ asked, onAsk, onBack, onGo, onClose }) {
  const [text, setText] = useState('');
  const inputRef = useRef(null);

  // Also after a follow-up button, which leaves the page together with its answer. Not when the
  // answer arrives: that must not interrupt someone who is typing or has moved on.
  useLayoutEffect(() => focusInput(inputRef.current), [asked.question]);

  function handleSubmit(event) {
    event.preventDefault();
    const question = cleanQuestion(text);
    if (!question) return;
    setText('');
    focusInput(inputRef.current); // here too, for the same question a second time
    onAsk(question);
  }

  function handleKeyDown(event) {
    // Not while the key is held down: deleting a question must not leave the view as well.
    if (event.key === 'Backspace' && text === '' && !event.repeat) onBack();
  }

  return (
    <div className="grid min-h-0 flex-auto grid-cols-[auto_minmax(0,1fr)_auto] grid-rows-[--spacing(16)_minmax(0,1fr)_auto_auto] sm:grid-rows-[--spacing(15)_minmax(0,1fr)_auto]">
      <div className="col-start-1 row-start-1 flex items-center pr-1 pl-2 sm:pr-3">
        <Button
          variant="text-muted"
          onClick={onBack}
          aria-label={copy.backLabel}
          className="size-(--tap-min)"
        >
          <ArrowLeft size={18} strokeWidth={1.75} aria-hidden="true" />
        </Button>
      </div>

      <p className="text-heading-3 text-text col-start-2 row-start-1 self-center truncate sm:hidden">
        {copy.title}
      </p>

      <form
        onSubmit={handleSubmit}
        className="border-border col-span-full row-start-4 flex gap-2 px-5 pt-3 pb-5 max-sm:border-t sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:p-0"
      >
        <input
          ref={inputRef}
          type="text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={handleKeyDown}
          maxLength={QUESTION_LENGTH.max}
          autoComplete="off"
          enterKeyHint="send"
          aria-label={copy.inputLabel}
          placeholder={copy.inputLabel}
          className="text-body text-text placeholder:text-text-muted max-sm:border-border-strong max-sm:bg-bg sm:text-body-l min-w-0 flex-1 bg-transparent max-sm:h-12 max-sm:rounded-md max-sm:border max-sm:px-3.5 sm:focus:outline-none"
        />
        <Button type="submit" className="sm:hidden">
          {copy.submitLabel}
        </Button>
      </form>

      <div className="col-start-3 row-start-1 flex items-center pr-5 pl-3">
        <CloseButton onClose={onClose} />
      </div>

      {/* The key starts every answer at the top. */}
      <div
        key={asked.question}
        className="border-border col-span-full row-start-2 overflow-y-auto overscroll-contain border-t"
      >
        <div className="flex flex-col items-start gap-4 px-5 py-6">
          <h2 className="font-display text-text text-[18px] leading-6.5 font-bold wrap-anywhere">
            {asked.question}
          </h2>
          {asked.kind === 'waiting' ? (
            <Waiting />
          ) : (
            <Answer asked={asked} onAsk={onAsk} onGo={onGo} />
          )}
        </div>
      </div>

      {notes[asked.kind] && (
        <div className="border-border text-body-s text-text-muted col-span-full row-start-3 flex flex-wrap items-center justify-between gap-x-4 px-5 py-3 sm:flex-nowrap sm:border-t">
          <p className="text-balance">{notes[asked.kind]}</p>
          <ContactLink variant="text" className="-mr-1.5 ml-auto shrink-0" />
        </div>
      )}
    </div>
  );
}

export default AskView;
