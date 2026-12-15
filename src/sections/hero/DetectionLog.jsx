import DetectionFrame from '@/components/DetectionFrame/DetectionFrame.jsx';
import { getProjectById } from '@/data/projects.js';
import { site } from '@/data/site.js';

const highlights = site.intro.filter((part) => part.type === 'highlight');

/**
 * Hero detection log (docs/design-spec.md section 2, right column item 2): one row per
 * intro highlight, linking to its project card. Each row's link is an interactive
 * DetectionFrame (no tag): brackets snap in on hover and keyboard focus (spec section 4).
 */
function DetectionLog() {
  return (
    <ul
      aria-label={site.scan.logLabel}
      className="rounded-lg border border-border bg-surface py-1.5 text-mono-label"
    >
      {highlights.map((part) => {
        const project = getProjectById(part.projectId);

        return (
          <li
            key={part.projectId}
            className="border-t border-border first:border-t-0"
            data-log-row=""
          >
            <DetectionFrame
              as="a"
              variant="block"
              interactive
              href={`#project-${part.projectId}`}
              // Work resets its filter to All first if this card is filtered out.
              data-reveal-project={part.projectId}
              className="group flex min-h-11 items-center justify-between gap-3 px-4 py-2.5 no-underline transition-colors duration-(--dur-fast) ease-(--ease-standard) hover:bg-surface-raised focus-visible:bg-surface-raised"
            >
              <span className="whitespace-pre-wrap">
                <span className="text-accent">
                  <span aria-hidden="true">✓ </span>
                  {part.label}
                </span>
                {'  '}
                <span className="text-text-secondary transition-colors duration-(--dur-fast) ease-(--ease-standard) group-hover:text-text group-focus-visible:text-text">
                  {project?.shortName}
                </span>
              </span>
              <span className="shrink-0 whitespace-nowrap text-text-muted transition-colors duration-(--dur-fast) ease-(--ease-standard) group-hover:text-text group-focus-visible:text-text">
                {part.confidence.toFixed(2)}
                <span aria-hidden="true"> →</span>
              </span>
            </DetectionFrame>
          </li>
        );
      })}
    </ul>
  );
}

export default DetectionLog;
