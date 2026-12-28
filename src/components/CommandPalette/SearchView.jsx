import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Command, useCommandState } from 'cmdk';
import { Search } from 'lucide-react';
import DetectionFrame from '@/components/DetectionFrame/DetectionFrame.jsx';
import Kbd from '@/components/Kbd/Kbd.jsx';
import CloseButton from '@/components/CommandPalette/CloseButton.jsx';
import { findCommands } from '@/components/CommandPalette/commands.js';
import { focusInput } from '@/components/CommandPalette/focusInput.js';
import { site } from '@/data/site.js';
import { useTheme } from '@/hooks/useTheme.js';
import { useThemeSwitch } from '@/hooks/useThemeSwitch.js';
import { QUESTION_LENGTH } from '@/lib/ask/question.js';

const copy = site.palette;

/** How long the row says "Copied" before the palette closes, in ms. */
const COPIED_TIME = 1000;

/** Clicking a row must not take focus out of the input. */
function keepInputFocus(event) {
  event.preventDefault();
}

/**
 * Tells screen readers which row is selected. cmdk does this too, but looks for the row before
 * the list has changed: on opening it names none, and while typing one that is gone. Renders
 * nothing; it is a component because useCommandState only works inside <Command>.
 */
function SelectedRow({ inputRef }) {
  // Only watched, not used: with each change, cmdk may have written its own answer again.
  useCommandState((state) => state.value);
  useCommandState((state) => state.selectedItemId);

  useEffect(() => {
    const input = inputRef.current;
    const list = document.getElementById(input.getAttribute('aria-controls'));
    const row = list?.querySelector('[role="option"][aria-selected="true"]');
    if (row) input.setAttribute('aria-activedescendant', row.id);
    else input.removeAttribute('aria-activedescendant');
  });

  return null;
}

/** One result. cmdk marks the selected one (arrow keys or pointer) with data-selected. */
function Row({ id, label, hint, onSelect }) {
  return (
    <Command.Item
      value={id}
      onSelect={onSelect}
      onMouseDown={keepInputFocus}
      className="group text-body text-text data-[selected=true]:bg-surface-raised relative flex min-h-(--tap-min) cursor-pointer items-center justify-between gap-3 px-3 py-2.5"
    >
      <DetectionFrame
        variant="block"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden group-data-[selected=true]:block"
      />
      {/* One line, as in the mockup; phones are too narrow for some questions, so two there. */}
      <span className="max-sm:line-clamp-2 sm:truncate">{label}</span>
      {hint && <span className="text-mono-s text-text-muted shrink-0">{hint}</span>}
    </Command.Item>
  );
}

/** Key hints on the left (not on touch screens), what else the field can do on the right. */
function Footer() {
  return (
    <div className="border-border text-body-s text-text-muted flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t px-5 py-3">
      <p className="not-pointer-fine:hidden flex items-center gap-2" aria-hidden="true">
        <Kbd className="text-text-secondary">↑↓</Kbd> {copy.moveHint}
        <Kbd className="text-text-secondary">↵</Kbd> {copy.openHint}
      </p>
      <p>{copy.askHint}</p>
    </div>
  );
}

/**
 * The palette's list: search field, commands and footer.
 * Spec: docs/design-spec-part-2.md section 6.
 *
 * @param {object} props
 * @param {(question: string) => void} props.onAsk
 * @param {(href: string) => void} props.onGo          Closes, then follows a link on the page.
 * @param {() => void} props.onDetect                  Closes, then starts detection mode.
 * @param {(action: () => void) => void} props.closeThen Closes, then runs the action.
 * @param {(message: string) => void} props.onAnnounce  Tells screen readers.
 * @param {() => void} props.onClose
 */
function SearchView({ onAsk, onGo, onDetect, closeThen, onAnnounce, onClose }) {
  const { theme } = useTheme();
  const switchTheme = useThemeSwitch();
  const inputRef = useRef(null);
  const [search, setSearch] = useState('');
  const [copyResult, setCopyResult] = useState(null); // null, 'copied' or 'failed'

  // For coming back from an answer. On opening, the dialog is not showing yet, so this does
  // nothing and Dialog focuses the input (data-autofocus).
  useLayoutEffect(() => focusInput(inputRef.current), []);

  useEffect(() => {
    if (copyResult !== 'copied') return undefined;
    const timer = setTimeout(onClose, COPIED_TIME);
    return () => clearTimeout(timer);
  }, [copyResult, onClose]);

  function handleSearch(text) {
    setSearch(text);
    onAnnounce(findCommands(theme, text).length === 0 ? copy.noResults : '');
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      setCopyResult('copied');
      onAnnounce(copy.copiedStatus);
    } catch {
      setCopyResult('failed');
      onAnnounce(copy.copyFailedStatus(text));
    }
  }

  function run({ type, href, text }) {
    if (type === 'ask') onAsk(text);
    if (type === 'go') onGo(href);
    if (type === 'theme') closeThen(() => switchTheme());
    if (type === 'detect') onDetect();
    if (type === 'copy') copyText(text);
    if (type === 'tab') {
      // Right away: browsers allow a new tab only as a direct answer to a click or key.
      window.open(href, '_blank', 'noopener,noreferrer');
      onClose();
    }
  }

  /** Label and hint of a row; the copy row also shows how the copying went. */
  function getRowText({ type, label, hint, text }) {
    if (type === 'copy' && copyResult === 'copied') return { label: copy.copied };
    if (type === 'copy' && copyResult === 'failed') return { label, hint: text };
    return { label, hint };
  }

  return (
    // shouldFilter off: findCommands does the searching.
    // vimBindings off: they give Ctrl+K, which closes the palette, a second meaning.
    <Command
      label={copy.label}
      shouldFilter={false}
      vimBindings={false}
      className="command-palette flex min-h-0 flex-auto flex-col focus:outline-none"
    >
      <div className="border-border flex h-15 shrink-0 items-center gap-3 border-b px-5">
        <Search
          size={18}
          strokeWidth={1.75}
          aria-hidden="true"
          className="text-text-secondary shrink-0"
        />
        {/* No focus ring, as in the mockup: the field has focus from the start, and a caret. */}
        <Command.Input
          ref={inputRef}
          data-autofocus
          onValueChange={handleSearch}
          maxLength={QUESTION_LENGTH.max}
          placeholder={copy.placeholder}
          className="text-body-l text-text placeholder:text-text-muted min-w-0 flex-1 bg-transparent focus:outline-none"
        />
        <SelectedRow inputRef={inputRef} />
        <CloseButton onClose={onClose} />
      </div>
      <Command.List
        label={copy.resultsLabel}
        className="min-h-0 flex-auto scroll-py-4 overflow-y-auto overscroll-contain px-2 py-4 focus:outline-none"
      >
        <Command.Empty className="text-body text-text-secondary px-3 py-2.5">
          {copy.noResults}
        </Command.Empty>
        {findCommands(theme, search).map(({ heading, commands }) => (
          <Command.Group
            key={heading}
            heading={
              <span className="text-mono-s text-text-muted block px-3 pb-1.5">{heading}</span>
            }
          >
            {commands.map((command) => (
              <Row
                key={command.id}
                id={command.id}
                {...getRowText(command)}
                onSelect={() => run(command)}
              />
            ))}
          </Command.Group>
        ))}
      </Command.List>
      <Footer />
    </Command>
  );
}

export default SearchView;
