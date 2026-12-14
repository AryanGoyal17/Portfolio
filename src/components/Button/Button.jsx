import VisuallyHidden from '@/components/VisuallyHidden/VisuallyHidden.jsx';

// Screen-reader suffix for links that open a new tab (leading space keeps it apart from the label).
const NEW_TAB_TEXT = ' (opens in new tab)';

const BASE =
  'relative inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap text-label rounded-md no-underline cursor-pointer transition-colors duration-(--dur-fast) ease-(--ease-standard)';

// Invisible pseudo-element that stretches the hit area to var(--tap-min) (44px)
// when the visible box is shorter, without changing layout.
const HIT_AREA =
  "before:absolute before:inset-x-0 before:top-1/2 before:h-(--tap-min) before:-translate-y-1/2 before:content-['']";

// Full class names are written out so Tailwind can see them.
const VARIANTS = {
  primary: 'bg-accent text-on-accent hover:bg-accent-hover',
  secondary: 'bg-surface text-text border border-border-strong hover:border-accent-border',
  outline: 'bg-transparent text-accent border border-accent hover:bg-accent-subtle',
  text: 'text-accent hover:text-accent-hover',
  // Quieter text link, e.g. the secondary link (Paper / Code / Live) on a project card.
  'text-muted': 'text-text-secondary hover:text-text',
};

const SIZES = {
  md: 'h-12 px-5.5', // 48px, padding 0 22px
  sm: `h-10 px-3.5 ${HIT_AREA}`, // 40px visual, 44px hit area, padding 0 14px
  tap: 'h-(--tap-min) px-4', // 44px (tap-min), padding 0 16px, e.g. the contact strip
};

/**
 * Call-to-action button or link. Renders <a> when `href` is given, otherwise
 * <button type="button">. See docs/design-system/components/Button.md.
 *
 * @param {object} props
 * @param {'primary'|'secondary'|'outline'|'text'|'text-muted'} [props.variant='primary']
 * @param {'md'|'sm'|'tap'} [props.size='md'] md = 48px, sm = 40px (hit area 44px), tap = 44px. Ignored by text variants.
 * @param {string} [props.href]                Renders a link.
 * @param {Function} [props.onClick]
 * @param {boolean} [props.external=false]     New tab, rel="noopener noreferrer", screen-reader note.
 * @param {React.ElementType} [props.iconLeft]  lucide-react icon component.
 * @param {React.ElementType} [props.iconRight] lucide-react icon component.
 */
function Button({
  variant = 'primary',
  size = 'md',
  href,
  onClick,
  external = false,
  iconLeft: IconLeft,
  iconRight: IconRight,
  className = '',
  children,
  ...rest
}) {
  const isText = variant === 'text' || variant === 'text-muted';
  const classes = [
    BASE,
    VARIANTS[variant] ?? VARIANTS.primary,
    isText ? `px-1.5 ${HIT_AREA}` : (SIZES[size] ?? SIZES.md),
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      {IconLeft && (
        <IconLeft size={18} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
      )}
      {children}
      {IconRight && (
        <IconRight size={18} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
      )}
      {external && <VisuallyHidden>{NEW_TAB_TEXT}</VisuallyHidden>}
    </>
  );

  if (href) {
    const externalProps = external ? { target: '_blank', rel: 'noopener noreferrer' } : {};
    return (
      <a href={href} onClick={onClick} className={classes} {...externalProps} {...rest}>
        {content}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} className={classes} {...rest}>
      {content}
    </button>
  );
}

export default Button;
