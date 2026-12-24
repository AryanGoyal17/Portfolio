/**
 * Number cards under "Result". Each is a <dt> label and <dd> value, shown value first.
 *
 * @param {object} props
 * @param {import('@/data/projects.js').CaseStudyMetric[]} props.metrics
 */
function CaseStudyMetrics({ metrics }) {
  return (
    <dl className="mt-1 grid gap-4 sm:grid-cols-3">
      {metrics.map(({ value, label }) => (
        <div
          key={label}
          className="border-border bg-surface flex flex-col-reverse justify-end gap-1 rounded-lg border px-5 py-4.5"
        >
          <dt className="text-body-s text-text-secondary">{label}</dt>
          <dd className="text-heading-1 text-text">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default CaseStudyMetrics;
