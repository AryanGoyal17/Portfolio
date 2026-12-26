import Container from '@/components/Container/Container.jsx';
import SectionHeader from '@/components/SectionHeader/SectionHeader.jsx';
import { site } from '@/data/site.js';

const TITLE_ID = 'about-title';

/**
 * "Now" panel: what Aryan is working on at the moment. A <dl> with one block per item, where
 * the label is the term and the text and status describe it.
 */
function NowPanel({ title, updated, items }) {
  return (
    <div data-detect="now" className="rounded-lg border border-border bg-surface">
      <div className="flex items-baseline justify-between gap-4 px-5 py-3.5">
        <h3 className="text-heading-3 text-text">{title}</h3>
        <span className="text-mono-s text-text-muted">{updated}</span>
      </div>
      <dl>
        {items.map((item) => (
          <div key={item.label} className="flex flex-col gap-1 border-t border-border px-5 py-4">
            <dt className="text-mono-s text-accent">{item.label}</dt>
            <dd className="text-body font-medium text-text">{item.text}</dd>
            <dd className="text-mono-s text-text-muted">{item.status}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/**
 * About: short paragraphs on the left (640px at most), the "Now" panel on the right (380px or
 * wider). One column below lg.
 * Spec: docs/design-spec-part-2.md section 1.
 */
function About() {
  const { about } = site;

  return (
    <Container
      as="section"
      id="about"
      aria-labelledby={TITLE_ID}
      className="flex flex-col gap-6 pb-16 lg:gap-8 lg:pb-24"
    >
      <SectionHeader id={TITLE_ID} title={about.title} />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,--spacing(160))_minmax(--spacing(95),1fr)] lg:items-start lg:gap-16">
        <div data-detect="bio" className="flex max-w-160 flex-col gap-5">
          {about.paragraphs.map((paragraph, index) => (
            <p
              key={paragraph}
              className={`text-body leading-[1.65] text-pretty sm:text-body-l sm:leading-[1.65] ${
                index === 0 ? 'text-text' : 'text-text-secondary'
              }`}
            >
              {paragraph}
            </p>
          ))}
        </div>

        <NowPanel {...about.now} />
      </div>
    </Container>
  );
}

export default About;
