import './DetectionFrame.css';

const CORNERS = ['tl', 'tr', 'bl', 'br'];

function toCssLength(value) {
  return typeof value === 'number' ? `${value}px` : value;
}

/**
 * Corner brackets + optional confidence tag around a target (the "detection motif").
 * Brackets and tag are decorative (aria-hidden); the wrapped content stays readable.
 * See docs/design-system/components/DetectionFrame.md.
 *
 * @param {object} props
 * @param {React.ElementType} [props.as='span']      Element to render.
 * @param {'inline'|'block'} [props.variant='inline'] Inline adds 2px 6px padding and no wrapping.
 * @param {'locked'|'candidate'} [props.state='locked']
 * @param {string} [props.tag]                        Class label, e.g. "research".
 * @param {number} [props.confidence]                 0–1; shown with two decimals after the tag.
 * @param {boolean} [props.interactive=false]         Brackets snap in on hover / keyboard focus.
 * @param {'none'|'lg'} [props.radius='none']         "lg" follows a 12px card radius, 2px outside.
 * @param {number} [props.tagInset=0]                 Tag offset from the left, in px.
 * @param {number|string} [props.bracketSize]         Arm length; defaults to var(--bracket-size).
 */
function DetectionFrame({
  as: Component = 'span',
  variant = 'inline',
  state = 'locked',
  tag,
  confidence,
  interactive = false,
  radius = 'none',
  tagInset = 0,
  bracketSize,
  className = '',
  style,
  children,
  ...rest
}) {
  const isCandidate = state === 'candidate';
  const hasConfidence = typeof confidence === 'number';
  const tagText = [tag, hasConfidence ? confidence.toFixed(2) : null].filter(Boolean).join(' ');

  const classes = [
    'detect-frame',
    `detect-frame--${variant}`,
    isCandidate ? 'detect-frame--candidate' : 'detect-frame--locked',
    interactive && 'detect-frame--interactive',
    radius === 'lg' && 'detect-frame--radius-lg',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const frameStyle = {
    '--df-tag-inset': toCssLength(tagInset),
    ...(bracketSize != null && { '--df-arm': toCssLength(bracketSize) }),
    ...style,
  };

  return (
    <Component
      className={classes}
      style={frameStyle}
      data-detect-frame=""
      data-confidence={hasConfidence ? confidence : undefined}
      {...rest}
    >
      {!isCandidate && (
        <span className="detect-frame__brackets" aria-hidden="true">
          {CORNERS.map((corner) => (
            <span
              key={corner}
              className="detect-frame__corner"
              data-detect-corner={corner}
              aria-hidden="true"
            />
          ))}
        </span>
      )}
      {tagText && (
        <span className="detect-frame__tag text-detect-tag" data-detect-tag="" aria-hidden="true">
          {tagText}
        </span>
      )}
      {children}
    </Component>
  );
}

export default DetectionFrame;
