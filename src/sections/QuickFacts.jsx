import Container from '@/components/Container/Container.jsx';
import { site } from '@/data/site.js';

/**
 * Quick facts strip: a <dl> of short label / value pairs from `site.facts`.
 * 1 column below sm, 2 from sm (the last cell spans both), 5 from lg.
 *
 * Cell dividers: every cell draws a top and left border and is pulled 1px up and left,
 * so the dividers on the outer edge slide under the <dl>'s own border and are clipped by
 * `overflow-hidden`. This leaves exactly one 1px line between cells at any column count.
 */
function QuickFacts() {
  return (
    <Container as="section" aria-label="Quick facts" className="pb-12 lg:pb-18">
      <dl
        data-detect="facts"
        className="grid grid-cols-1 overflow-hidden rounded-lg border border-border sm:grid-cols-2 lg:grid-cols-5"
      >
        {site.facts.map((fact) => (
          <div
            key={fact.label}
            className="-mt-px -ml-px flex flex-col gap-1.5 border-t border-l border-border px-5 py-4.5 sm:last:col-span-2 lg:last:col-span-1"
          >
            <dt className="text-mono-s text-[11px] tracking-[.04em] text-text-muted uppercase">
              {fact.label}
            </dt>
            <dd className="text-body text-[15px] font-medium text-text">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </Container>
  );
}

export default QuickFacts;
