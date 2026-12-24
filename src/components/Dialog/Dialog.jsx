import { useEffect, useRef } from 'react';
import './Dialog.css';

/**
 * Modal built on the native <dialog>: focus trap, Esc, inert page and top layer come from the
 * browser. Focus returns to the element that opened it. Clicking the backdrop closes it.
 *
 * @param {object} props
 * @param {boolean} props.open
 * @param {() => void} props.onClose  Must set `open` to false.
 * @param {string} props.label        Accessible name.
 */
function Dialog({ open, onClose, label, className = '', children }) {
  const ref = useRef(null);
  const pressedBackdrop = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) {
      dialog.showModal();
      // showModal focuses the first focusable element; data-autofocus picks a better one.
      dialog.querySelector('[data-autofocus]')?.focus();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // The backdrop reports the dialog itself as target, the panel inside does not. The press has
  // to start there too: selecting text in a field and letting go outside also ends in a click.
  function handlePointerDown(event) {
    pressedBackdrop.current = event.target === ref.current;
  }

  function handleClick(event) {
    if (pressedBackdrop.current && event.target === ref.current) onClose();
  }

  return (
    // The click only adds a mouse shortcut; keyboard users have Esc and the close button.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={ref}
      aria-label={label}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
      onClose={onClose}
      className={`dialog ${className}`}
    >
      {open && children}
    </dialog>
  );
}

export default Dialog;
