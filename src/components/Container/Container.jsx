/**
 * Page-width wrapper (container-page: 1200px max, 20 / 24 / 32px gutters).
 *
 * @param {object} props
 * @param {React.ElementType} [props.as='div'] Element to render.
 */
function Container({ as: Component = 'div', className = '', children, ...rest }) {
  return (
    <Component className={['container-page', className].filter(Boolean).join(' ')} {...rest}>
      {children}
    </Component>
  );
}

export default Container;
