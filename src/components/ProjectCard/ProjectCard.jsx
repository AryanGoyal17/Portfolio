import Button from '@/components/Button/Button.jsx';
import DetectionFrame from '@/components/DetectionFrame/DetectionFrame.jsx';
import VisuallyHidden from '@/components/VisuallyHidden/VisuallyHidden.jsx';
import { site } from '@/data/site.js';

// primary = accent "Case study →"; secondary = quieter Paper / Code / Live link.
const LINK_VARIANTS = {
  primary: 'text',
  secondary: 'text-muted',
};

/**
 * Project card for Selected work. See docs/design-spec.md section 6.
 * Fills its grid cell (height 100%); the links row sits at the bottom so rows align across cards.
 * The card is an interactive DetectionFrame (spec section 4): on hover, or while a link inside
 * has keyboard focus, brackets snap to its corners, the tag shows above the top-left corner and
 * the border turns accent-border.
 *
 * @param {object} props
 * @param {import('@/data/projects.js').Project} props.project
 */
function ProjectCard({ project, className = '', ...rest }) {
  const { id, runLabel, title, category, status, description, result, stack, media, links } =
    project;
  const titleId = `project-${id}-title`;

  const classes = [
    'bg-surface border-border flex h-full flex-col gap-3.5 rounded-lg border p-5.5',
    'hover:border-accent-border has-[:focus-visible]:border-accent-border transition-colors duration-(--dur-fast) ease-(--ease-standard)',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <DetectionFrame
      as="article"
      variant="block"
      interactive
      radius="lg"
      tag={site.work.cardTag}
      confidence={site.work.cardConfidence}
      tagInset={12}
      id={`project-${id}`}
      aria-labelledby={titleId}
      className={classes}
      {...rest}
    >
      <div className="bg-surface-sunken flex aspect-video w-full items-center justify-center overflow-hidden rounded-sm">
        {media.src ? (
          <img
            src={media.src}
            alt={media.alt}
            loading="lazy"
            decoding="async"
            className="size-full object-cover"
          />
        ) : (
          <span className="text-mono-s text-text-muted" aria-hidden="true">
            {media.label}
          </span>
        )}
      </div>

      {/* 11.5px from the spec (between detect-tag 11px and mono-s 12px). */}
      <p className="text-mono-s text-text-muted text-[11.5px]">
        <span className="text-accent">{runLabel}</span> · {category} · {status}
      </p>

      <h3 id={titleId} className="text-heading-3 text-text">
        {title}
      </h3>

      <p className="text-body-s text-text-secondary">{description}</p>

      <p className="text-body-s text-text">
        <span className="text-text-muted">{site.work.resultLabel}</span> {result}
      </p>

      <p className="text-mono-s text-text-muted">{stack.join(' · ')}</p>

      {/* Text buttons carry 6px side padding: -mx-1.5 lines the first label up with the card
          content and gap-1 + padding gives the 16px visual gap between labels. */}
      <div className="-mx-1.5 mt-auto flex flex-wrap items-center gap-1">
        {links.map((link) => (
          <Button
            key={`${link.kind}-${link.label}`}
            variant={LINK_VARIANTS[link.kind] ?? LINK_VARIANTS.secondary}
            href={link.href}
          >
            {link.label}
            {/* Labels repeat across cards ("Case study" ×3), so screen readers also get the
                project title: "Case study, EEG decoding of …". */}
            <VisuallyHidden>, {title}</VisuallyHidden>
            {link.kind === 'primary' && <span aria-hidden="true">→</span>}
          </Button>
        ))}
      </div>
    </DetectionFrame>
  );
}

export default ProjectCard;
