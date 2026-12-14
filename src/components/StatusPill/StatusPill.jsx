/**
 * Status pill with an accent dot, e.g. the hero availability line. Children are the text.
 */
function StatusPill({ className = '', children, ...rest }) {
  const classes = [
    'inline-flex w-fit items-center gap-2 rounded-pill border border-accent-border bg-accent-subtle px-3 py-1.5 text-body-s text-text-secondary',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <p className={classes} {...rest}>
      <span className="bg-accent size-2 shrink-0 rounded-pill" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

export default StatusPill;
