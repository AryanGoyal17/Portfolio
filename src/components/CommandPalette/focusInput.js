/**
 * Moves focus to a view's input when the palette changes its view or shows an answer. On touch
 * screens the input lets go of focus instead: it brings up the keyboard, which would cover what
 * has just appeared.
 *
 * @param {HTMLInputElement} input
 */
export function focusInput(input) {
  if (window.matchMedia('(pointer: fine)').matches) input.focus();
  else input.blur();
}
