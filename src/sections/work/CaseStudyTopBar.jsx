import { X } from 'lucide-react';
import Button from '@/components/Button/Button.jsx';
import { site } from '@/data/site.js';

/** Run line and close button. Stays at the top while the panel scrolls under it. */
function CaseStudyTopBar({ project, onClose }) {
  const { closeLabel, escHint } = site.work.caseStudy;
  const { runLabel, category, status } = project;

  return (
    <div className="border-border bg-bg sticky top-0 z-10 flex h-16 shrink-0 items-center justify-between gap-4 border-b pr-4 pl-5 sm:pl-8">
      <p className="text-mono-label text-text-muted min-w-0">
        <span className="text-accent">{runLabel}</span> · {category} · {status}
      </p>
      <div className="flex shrink-0 items-center gap-2">
        {/* Phones have no Esc key. */}
        <span className="text-mono-s text-text-muted max-sm:hidden" aria-hidden="true">
          {escHint}
        </span>
        <Button
          variant="secondary"
          size="tap"
          onClick={onClose}
          aria-label={closeLabel}
          data-autofocus
          className="w-(--tap-min) px-0!"
        >
          <X size={18} strokeWidth={1.75} aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

export default CaseStudyTopBar;
