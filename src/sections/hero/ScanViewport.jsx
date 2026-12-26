import DetectionFrame from '@/components/DetectionFrame/DetectionFrame.jsx';
import { site } from '@/data/site.js';
import './ScanViewport.css';

/**
 * Hero scan viewport, static final state (docs/design-spec.md section 2, right column).
 * The panel is one image for assistive tech; everything inside is decorative.
 * data-scan-line / data-candidate / data-target mark the parts the scan motion animates.
 */
function ScanViewport() {
  const { scan, photo, photoAlt } = site;

  return (
    <div
      role="img"
      aria-label={scan.ariaLabel}
      data-detect="scan"
      className="scan-viewport relative h-55 overflow-hidden rounded-lg border border-border lg:h-80"
    >
      <span
        className="scan-viewport__readout absolute top-3 left-3.5 text-mono-s text-text-muted"
        aria-hidden="true"
      >
        {scan.readoutLeft}
      </span>
      <span
        className="scan-viewport__readout absolute top-3 right-3.5 text-mono-s text-text-muted"
        aria-hidden="true"
      >
        {scan.readoutRight}
      </span>

      {scan.candidates.map((confidence, index) => (
        <DetectionFrame
          key={index}
          as="div"
          variant="block"
          state="candidate"
          confidence={confidence}
          className={`scan-viewport__candidate--${index} absolute`}
          data-candidate=""
          aria-hidden="true"
        />
      ))}

      <DetectionFrame
        as="div"
        variant="block"
        state="locked"
        tag={scan.targetTag}
        confidence={scan.targetConfidence}
        className="scan-viewport__target absolute"
        data-target=""
        aria-hidden="true"
      >
        {photo ? (
          <div className="absolute inset-2 overflow-hidden rounded-sm">
            <img src={photo} alt={photoAlt} className="size-full object-cover" />
          </div>
        ) : (
          <div className="scan-viewport__readout absolute inset-2 flex items-center justify-center rounded-sm bg-surface-raised text-mono-s text-text-muted">
            {scan.photoPlaceholder}
          </div>
        )}
      </DetectionFrame>

      <div
        className="scan-viewport__line absolute inset-x-0 h-px bg-accent opacity-55 shadow-glow-scan"
        data-scan-line=""
        aria-hidden="true"
      />
    </div>
  );
}

export default ScanViewport;
