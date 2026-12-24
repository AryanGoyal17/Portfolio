import Button from '@/components/Button/Button.jsx';
import { site } from '@/data/site.js';
import { replaceHash } from '@/hooks/useHash.js';
import { getCaseStudyHash } from '@/sections/work/caseStudies.js';

/**
 * Bottom bar: link to the next case study, by title. It takes the place of the current one in the
 * browser history, so Back still closes the dialog however many were read.
 */
function CaseStudyNext({ project }) {
  const href = getCaseStudyHash(project.id);

  function handleClick(event) {
    // Leave "open in a new tab" and similar to the browser.
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    replaceHash(href);
  }

  return (
    <div className="border-border flex shrink-0 justify-between gap-x-4 gap-y-1 border-t px-5 py-6 max-sm:flex-col sm:items-center sm:px-8">
      <p className="text-body-s text-text-muted">{site.work.caseStudy.nextLabel}</p>
      {/* -mx-1.5 cancels the text button's side padding. Long titles may wrap on phones. */}
      <Button
        variant="text"
        href={href}
        onClick={handleClick}
        className="text-body! -mx-1.5 shrink! self-start text-left font-semibold! whitespace-normal!"
      >
        {project.title}
        <span aria-hidden="true">→</span>
      </Button>
    </div>
  );
}

export default CaseStudyNext;
