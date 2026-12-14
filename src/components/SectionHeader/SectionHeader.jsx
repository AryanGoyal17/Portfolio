/**
 * Section heading row: h2 on the left, optional slot on the right (e.g. filter chips).
 * Wraps on narrow screens; 1px border line underneath.
 *
 * @param {object} props
 * @param {React.ReactNode} props.title Heading text.
 * @param {string} [props.id]           Id for the h2 (for aria-labelledby on the section).
 * @param {React.ReactNode} [props.children] Right-side slot.
 */
function SectionHeader({ title, id, className = '', children, ...rest }) {
  const classes = [
    'border-border flex flex-wrap items-center justify-between gap-4 border-b pb-3.5',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} {...rest}>
      <h2 id={id} className="text-heading-1 text-text">
        {title}
      </h2>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export default SectionHeader;
