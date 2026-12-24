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

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) {
      dialog.showModal();
      // showModal focuses the first focusable element; data-autofocus picks a better one.
      dialog.querySelector('[data-autofocus]')?.focus();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  function handleClick(event) {
    if (event.target === ref.current) onClose(); // The backdrop, not the panel inside.
  }

  return (
    // The click only adds a mouse shortcut; keyboard users have Esc and the close button.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={ref}
      aria-label={label}
      onClick={handleClick}
      onClose={onClose}
      className={`dialog ${className}`}
    >
      {open && children}
    </dialog>
  );
}

export default Dialog;
