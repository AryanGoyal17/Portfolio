import { X } from 'lucide-react';
import Button from '@/components/Button/Button.jsx';
import Kbd from '@/components/Kbd/Kbd.jsx';
import VisuallyHidden from '@/components/VisuallyHidden/VisuallyHidden.jsx';
import { site } from '@/data/site.js';

/** cmdk opens the selected row on Enter wherever focus is; on a button, Enter is the button's. */
function keepEnter(event) {
  if (event.key === 'Enter') event.stopPropagation();
}

/**
 * Closes the palette: an "esc" key from sm, an X on phones, which have no such key. The negative
 * margins cancel its own side padding. Hidden text instead of an aria-label, so the visible "esc"
 * is part of the name: voice control finds a button by what it shows.
 */
function CloseButton({ onClose }) {
  const { closeLabel, escHint } = site.palette;

  return (
    <Button
      variant="text-muted"
      onClick={onClose}
      onKeyDown={keepEnter}
      className="-mr-1.5 max-sm:-mx-3 max-sm:w-(--tap-min)"
    >
      <X size={18} strokeWidth={1.75} aria-hidden="true" className="sm:hidden" />
      <VisuallyHidden>{closeLabel}</VisuallyHidden>
      <Kbd className="max-sm:hidden">{escHint}</Kbd>
    </Button>
  );
}

export default CloseButton;
