import { useEffect, useRef, useState } from 'react';
import Button from '@/components/Button/Button.jsx';
import { site } from '@/data/site.js';

/** How long the button says "Copied", in ms. */
const COPIED_TIME = 2000;

/**
 * Copies the full address for a hash on this page. If the browser refuses (no permission, or
 * the page is not on https), the address is shown as text to copy by hand.
 *
 * @param {object} props
 * @param {string} props.hash e.g. "#case-eeg"
 */
function CopyLinkButton({ hash }) {
  const { copyLink, copied, copiedStatus, copyFailed } = site.work.caseStudy;
  const [result, setResult] = useState(null); // null, 'copied' or 'failed'
  const timer = useRef(0);
  // Without the query string: a ?utm_source=… the visitor came with is not part of the link.
  const { origin, pathname } = window.location;
  const url = `${origin}${pathname}${hash}`;

  useEffect(() => () => clearTimeout(timer.current), []);

  async function handleClick() {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(url);
      setResult('copied');
      timer.current = setTimeout(() => setResult(null), COPIED_TIME);
    } catch {
      setResult('failed');
    }
  }

  return (
    <>
      <Button variant="secondary" size="tap" onClick={handleClick}>
        {result === 'copied' ? copied : copyLink}
      </Button>
      {/* Always rendered: a live region only announces changes to content it already has. */}
      <div
        aria-live="polite"
        className={result === 'failed' ? 'text-body-s text-text-secondary' : 'sr-only'}
      >
        {result === 'copied' && copiedStatus}
        {result === 'failed' && (
          <>
            {copyFailed} <span className="text-text break-all select-all">{url}</span>
          </>
        )}
      </div>
    </>
  );
}

export default CopyLinkButton;
