// Full class names are written out so Tailwind can see them.
const BASE =
  "relative inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-pill border px-3.5 text-body-s cursor-pointer transition-colors duration-(--dur-base) ease-(--ease-standard) before:absolute before:inset-x-0 before:top-1/2 before:h-(--tap-min) before:-translate-y-1/2 before:content-['']";

const STATES = {
  on: 'border-accent bg-accent-subtle text-accent',
  off: 'border-border-strong bg-transparent text-text-secondary hover:border-accent-border hover:text-text',
};

/**
 * Filter chip: a toggle button (aria-pressed), 36px high with a 44px hit area.
 *
 * @param {object} props
 * @param {boolean} [props.pressed=false] Selected state.
 * @param {Function} [props.onClick]
 */
function Chip({ pressed = false, onClick, className = '', children, ...rest }) {
  const classes = [BASE, pressed ? STATES.on : STATES.off, className].filter(Boolean).join(' ');

  return (
    <button type="button" aria-pressed={pressed} onClick={onClick} className={classes} {...rest}>
      {children}
    </button>
  );
}

export default Chip;
