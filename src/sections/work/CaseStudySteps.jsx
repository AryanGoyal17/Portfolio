/**
 * The approach as a row of boxes joined by arrows; below sm they stack and the arrows point
 * down. The arrow sits in the 30px gap after its box, so all boxes keep the same size.
 *
 * @param {object} props
 * @param {string[]} props.steps
 * @param {number} props.highlightStep Index of the accented step.
 */
function CaseStudySteps({ steps, highlightStep }) {
  return (
    <ol className="mt-1 flex flex-col gap-7.5 sm:flex-row">
      {steps.map((step, index) => (
        <li
          key={step}
          className={`text-body-s relative flex min-h-16 items-center justify-center rounded-md border px-2.5 text-center font-medium sm:flex-1 ${
            index === highlightStep
              ? 'border-accent bg-accent-subtle text-accent'
              : 'border-border-strong bg-surface text-text'
          }`}
        >
          {step}
          {index < steps.length - 1 && (
            <span
              className="text-mono-label text-text-muted absolute inset-x-0 top-full flex h-7.5 items-center justify-center sm:inset-x-auto sm:inset-y-0 sm:left-full sm:h-auto sm:w-7.5"
              aria-hidden="true"
            >
              <span className="max-sm:rotate-90">→</span>
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}

export default CaseStudySteps;
