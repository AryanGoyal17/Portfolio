/**
 * Keyboard key, e.g. the "⌘K" chip in the navbar search button.
 *
 * @param {object} props
 * @param {boolean} [props.accent=false] Accent text colour instead of the inherited colour.
 */
function Kbd({ accent = false, className = '', children, ...rest }) {
  const classes = [
    'inline-flex items-center text-mono-s border border-border-strong rounded-sm px-1.5 py-px',
    accent && 'text-accent',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <kbd className={classes} {...rest}>
      {children}
    </kbd>
  );
}

export default Kbd;
