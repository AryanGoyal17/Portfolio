/**
 * "Skip to content" link: the first focusable element on the page. Visually hidden until it
 * gets focus, then shown top-left over the navbar. The wrapper is a zero-size fixed box, so
 * the link only needs to drop `sr-only` on focus to appear in place.
 *
 * @param {object} props
 * @param {string} props.href  Target, e.g. "#main" (the target needs tabIndex={-1}).
 */
function SkipLink({ href, children }) {
  return (
    <div className="fixed top-3 left-3 z-50">
      <a
        href={href}
        className="bg-surface text-text border-border-strong text-label focus:outline-focus-ring sr-only inline-flex min-h-(--tap-min) items-center rounded-md no-underline focus:not-sr-only focus:border focus:px-4 focus:outline-2 focus:outline-offset-2"
      >
        {children}
      </a>
    </div>
  );
}

export default SkipLink;
