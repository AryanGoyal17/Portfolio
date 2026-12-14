/**
 * Text for screen readers only: hidden visually, still read aloud and kept in the
 * accessibility tree. Uses Tailwind's `sr-only` utility.
 *
 * @param {object} props
 * @param {React.ElementType} [props.as='span'] Element to render.
 */
function VisuallyHidden({ as: Component = 'span', className = '', children, ...rest }) {
  return (
    <Component className={['sr-only', className].filter(Boolean).join(' ')} {...rest}>
      {children}
    </Component>
  );
}

export default VisuallyHidden;
