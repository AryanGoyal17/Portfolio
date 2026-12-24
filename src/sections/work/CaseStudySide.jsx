import Button from '@/components/Button/Button.jsx';
import { getCaseStudyHash } from '@/sections/work/caseStudies.js';
import CopyLinkButton from '@/sections/work/CopyLinkButton.jsx';

/** href of a link whose page does not exist yet (see ProjectLink in projects.js). */
const PENDING_HREF = '#';

/**
 * Side column: facts, the project's other links (paper, code, live) and "Copy link". The
 * primary link of a project with a case study is the case study itself, so it is left out.
 */
function CaseStudySide({ project }) {
  const { id, links, caseStudy } = project;
  const otherLinks = links.filter((link) => link.kind !== 'primary' && link.href !== PENDING_HREF);

  return (
    <div className="flex flex-col gap-6">
      <dl className="border-border bg-surface grid gap-4 rounded-lg border p-5 sm:max-lg:grid-cols-2">
        {caseStudy.facts.map(({ label, value }) => (
          <div key={label} className="flex flex-col gap-0.5">
            <dt className="text-mono-s text-text-muted">{label}</dt>
            <dd className="text-body text-text font-medium">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-col gap-2.5">
        {otherLinks.map((link, index) => (
          <Button
            key={link.label}
            variant={index === 0 ? 'primary' : 'secondary'}
            size="tap"
            href={link.href}
            external
          >
            {link.label}
          </Button>
        ))}
        {/* key: "Copied" must not carry over to the next project. */}
        <CopyLinkButton key={id} hash={getCaseStudyHash(id)} />
      </div>
    </div>
  );
}

export default CaseStudySide;
