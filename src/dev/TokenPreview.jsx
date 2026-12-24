import { useId, useState, useSyncExternalStore } from 'react';
import { ArrowRight, Download, Mail, X } from 'lucide-react';
import Button from '@/components/Button/Button.jsx';
import Chip from '@/components/Chip/Chip.jsx';
import Container from '@/components/Container/Container.jsx';
import Dialog from '@/components/Dialog/Dialog.jsx';
import Kbd from '@/components/Kbd/Kbd.jsx';
import ProjectCard from '@/components/ProjectCard/ProjectCard.jsx';
import SectionHeader from '@/components/SectionHeader/SectionHeader.jsx';
import StatusPill from '@/components/StatusPill/StatusPill.jsx';
import ThemeToggle from '@/components/ThemeToggle/ThemeToggle.jsx';
import DetectionFrame from '@/components/DetectionFrame/DetectionFrame.jsx';
import { site } from '@/data/site.js';
import { featuredProjects, filters } from '@/data/projects.js';
import { links } from '@/data/links.js';

/*
 * Dev-only token preview. Opened with /?tokens when running `npm run dev`
 * (see main.jsx); it is not part of the production bundle.
 * Names below mirror docs/design-system/tokens.json: add a line here when a token is added.
 */

const COLOUR_TOKENS = [
  'bg',
  'surface',
  'surface-sunken',
  'surface-raised',
  'border',
  'border-strong',
  'text',
  'text-secondary',
  'text-muted',
  'accent',
  'accent-hover',
  'on-accent',
  'accent-subtle',
  'accent-border',
  'detect-candidate',
  'dot-grid',
  'focus-ring',
];

// Full class names are written out so Tailwind can see them.
const TYPE_STYLES = [
  ['text-display-xl', 'text-display-xl'],
  ['text-heading-1', 'text-heading-1'],
  ['text-heading-2', 'text-heading-2'],
  ['text-heading-3', 'text-heading-3'],
  ['text-body-l', 'text-body-l'],
  ['text-body', 'text-body'],
  ['text-body-s', 'text-body-s'],
  ['text-label', 'text-label'],
  ['text-mono-label', 'text-mono-label'],
  ['text-mono-s', 'text-mono-s'],
  ['text-detect-tag', 'text-detect-tag'],
];

const TEXT_SAMPLES = [
  ['text-text', 'text-text'],
  ['text-text-secondary', 'text-text-secondary'],
  ['text-text-muted', 'text-text-muted'],
];

const SPACE_TOKENS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `space-${n}`);
const RADIUS_TOKENS = ['radius-sm', 'radius-md', 'radius-lg', 'radius-pill'];

const BUTTON_VARIANTS = ['primary', 'secondary', 'outline', 'text'];
const BUTTON_SIZES = ['md', 'sm'];

const SAMPLE_SENTENCE = 'A vision model scanning the page and locking onto what matters.';

// Re-render when the theme attribute changes, so computed values are read after it is applied.
function subscribeToTheme(callback) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => observer.disconnect();
}

function getThemeSnapshot() {
  return document.documentElement.dataset.theme;
}

function readToken(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim();
}

function Section({ title, children }) {
  return (
    <section className="mt-12">
      <h2 className="text-heading-2 text-text border-border mb-6 border-b pb-3">{title}</h2>
      {children}
    </section>
  );
}

function Swatch({ name }) {
  return (
    <li className="bg-surface border-border rounded-md border p-3">
      <div
        className="border-border-strong h-12 rounded-sm border"
        style={{ backgroundColor: `var(--${name})` }}
        aria-hidden="true"
      />
      <p className="text-mono-label text-text mt-2">{name}</p>
      <p className="text-mono-s text-text-muted">{readToken(name)}</p>
    </li>
  );
}

function TextSamples() {
  const surfaces = [
    ['on bg', 'bg-bg'],
    ['on surface', 'bg-surface'],
  ];
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {surfaces.map(([label, surfaceClass]) => (
        <div key={label} className={`${surfaceClass} border-border rounded-md border p-5`}>
          <p className="text-mono-s text-text-muted mb-3">{label}</p>
          <ul className="space-y-2">
            {TEXT_SAMPLES.map(([name, className]) => (
              <li key={name} className={`${className} text-body`}>
                <span className="text-mono-s">{name}</span> — {SAMPLE_SENTENCE}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function TypeScale() {
  return (
    <ul className="divide-border divide-y">
      {TYPE_STYLES.map(([name, className]) => (
        <li key={name} className="py-4">
          <p className="text-mono-s text-text-muted mb-1">{name}</p>
          <p className={`${className} text-text`}>{SAMPLE_SENTENCE}</p>
        </li>
      ))}
    </ul>
  );
}

function SpacingScale() {
  return (
    <ul className="space-y-2">
      {SPACE_TOKENS.map((name) => (
        <li key={name} className="flex items-center gap-4">
          <span className="text-mono-s text-text-secondary w-24 shrink-0">{name}</span>
          <span className="text-mono-s text-text-muted w-12 shrink-0">{readToken(name)}</span>
          <span
            className="bg-accent h-3 rounded-sm"
            style={{ width: `var(--${name})` }}
            aria-hidden="true"
          />
        </li>
      ))}
    </ul>
  );
}

function RadiusSamples() {
  return (
    <ul className="flex flex-wrap gap-4">
      {RADIUS_TOKENS.map((name) => (
        <li key={name} className="text-center">
          <div
            className="bg-surface border-border-strong h-16 w-24 border"
            style={{ borderRadius: `var(--${name})` }}
            aria-hidden="true"
          />
          <p className="text-mono-s text-text-secondary mt-2">{name}</p>
          <p className="text-mono-s text-text-muted">{readToken(name)}</p>
        </li>
      ))}
    </ul>
  );
}

function Sample({ label, children }) {
  return (
    <div className="bg-surface-sunken border-border rounded-md border p-5">
      <p className="text-mono-s text-text-muted mb-8">{label}</p>
      {children}
    </div>
  );
}

function DetectionFrameSamples() {
  const highlight = site.intro.find((part) => part.type === 'highlight');
  const project = featuredProjects[0];

  return (
    <>
      <h3 className="text-heading-3 text-text mb-4">DetectionFrame</h3>
      <div className="grid gap-4 md:grid-cols-2">
        <Sample label="inline · locked · tag">
          <p className="text-body-l text-text-secondary">
            I work on{' '}
            <DetectionFrame
              tag={highlight.label}
              confidence={highlight.confidence}
              className="text-text font-semibold"
            >
              {highlight.text}
            </DetectionFrame>
            .
          </p>
        </Sample>

        <Sample label="block · candidate">
          <DetectionFrame
            variant="block"
            state="candidate"
            confidence={0.31}
            className="h-24 w-40"
          />
        </Sample>

        <Sample label="block · locked · tag">
          <DetectionFrame
            variant="block"
            tag="person"
            confidence={0.99}
            className="bg-surface-raised h-24 w-40 rounded-sm"
          />
        </Sample>

        <Sample label="interactive · radius lg · hover or tab into the card">
          <DetectionFrame
            as="article"
            variant="block"
            radius="lg"
            interactive
            tag="project"
            confidence={0.98}
            tagInset={12}
            className="bg-surface border-border hover:border-accent-border focus-within:border-accent-border rounded-lg border p-5 transition-colors duration-(--dur-fast) ease-(--ease-standard)"
          >
            <h4 className="text-heading-3 text-text">{project.title}</h4>
            <p className="text-body-s text-text-secondary mt-2">{project.description}</p>
            <a href={`#project-${project.id}`} className="text-label text-accent mt-3 inline-block">
              Case study
            </a>
          </DetectionFrame>
        </Sample>
      </div>
    </>
  );
}

function ButtonSamples() {
  return (
    <>
      <h3 className="text-heading-3 text-text mt-10 mb-4">Button</h3>
      <div className="grid gap-4 md:grid-cols-2">
        {BUTTON_SIZES.map((size) => (
          <Sample key={size} label={`size ${size} · all variants (text ignores size)`}>
            <div className="flex flex-wrap items-center gap-3">
              {BUTTON_VARIANTS.map((variant) => (
                <Button key={variant} variant={variant} size={size}>
                  {variant}
                </Button>
              ))}
            </div>
          </Sample>
        ))}

        <Sample label="icons · <a> links">
          <div className="flex flex-wrap items-center gap-3">
            <Button href="#components" iconRight={ArrowRight}>
              iconRight
            </Button>
            <Button href={`mailto:${links.email}`} variant="secondary" iconLeft={Mail}>
              iconLeft
            </Button>
            <Button href="#components" variant="text" iconRight={ArrowRight}>
              text + icon
            </Button>
          </div>
        </Sample>

        <Sample label="external (new tab, sr-only note) · <button> no-op">
          <div className="flex flex-wrap items-center gap-3">
            <Button href={links.resume} variant="outline" size="sm" external iconLeft={Download}>
              external sm
            </Button>
            <Button href={links.github} variant="secondary" external>
              external md
            </Button>
            <Button onClick={() => {}} variant="secondary" size="sm">
              button
            </Button>
          </div>
        </Sample>
      </div>
    </>
  );
}

function SmallComponentSamples() {
  const [activeFilter, setActiveFilter] = useState(filters[0].id);

  return (
    <>
      <h3 className="text-heading-3 text-text mt-10 mb-4">Small components</h3>
      <div className="grid gap-4 md:grid-cols-2">
        <Sample label="Kbd · default / accent">
          <div className="text-text flex items-center gap-3">
            <Kbd>Esc</Kbd>
            <Kbd accent>⌘K</Kbd>
          </div>
        </Sample>

        <Sample label="StatusPill · site.availability">
          <StatusPill>{site.availability}</StatusPill>
        </Sample>

        <Sample label="Chip · click to select (aria-pressed)">
          <div className="flex flex-wrap gap-2">
            {filters.map((filter) => (
              <Chip
                key={filter.id}
                pressed={activeFilter === filter.id}
                onClick={() => setActiveFilter(filter.id)}
              >
                {filter.label}
              </Chip>
            ))}
          </div>
        </Sample>

        <Sample label="Container · as section (dashed = content edge)">
          <Container as="section" className="border-accent-border border border-dashed">
            <p className="text-mono-s text-text-muted py-2">container-page</p>
          </Container>
        </Sample>
      </div>

      <div className="mt-4 grid gap-4">
        <Sample label="SectionHeader · title only">
          <SectionHeader id="preview-heading-plain" title="About" />
        </Sample>
        <Sample label="SectionHeader · with chips slot (wraps on narrow screens)">
          <SectionHeader id="preview-heading-work" title="Selected work">
            {filters.map((filter) => (
              <Chip key={filter.id} pressed={filter.id === activeFilter}>
                {filter.label}
              </Chip>
            ))}
          </SectionHeader>
        </Sample>
      </div>
    </>
  );
}

function ProjectCardSamples() {
  return (
    <>
      <h3 className="text-heading-3 text-text mt-10 mb-4">ProjectCard</h3>
      <Sample label="featuredProjects[0] · one grid column wide">
        <div className="max-w-sm">
          <ProjectCard project={featuredProjects[0]} />
        </div>
      </Sample>
    </>
  );
}

function DialogSample() {
  const [open, setOpen] = useState(false);
  const fieldId = useId();

  return (
    <>
      <h3 className="text-heading-3 text-text mt-10 mb-4">Dialog</h3>
      <Sample label="modal · Tab stays inside · Esc, backdrop or close button closes">
        <Button variant="secondary" onClick={() => setOpen(true)}>
          Open dialog
        </Button>
        <Dialog
          open={open}
          onClose={() => setOpen(false)}
          label="Sample dialog"
          className="bg-surface border-border-strong shadow-overlay top-12 w-[calc(100%-2*var(--space-4))] max-w-lg rounded-lg border"
        >
          <div className="p-5">
            <div className="flex items-center justify-between gap-4">
              <h4 className="text-heading-3 text-text">Sample dialog</h4>
              <Button
                variant="secondary"
                size="tap"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="w-(--tap-min) px-0!"
              >
                <X size={18} strokeWidth={1.75} aria-hidden="true" />
              </Button>
            </div>
            <label htmlFor={fieldId} className="text-label text-text mt-5 block">
              Text field (data-autofocus)
            </label>
            <input
              id={fieldId}
              type="text"
              data-autofocus
              className="bg-surface-sunken border-border-strong text-body text-text mt-2 h-(--tap-min) w-full rounded-md border px-3"
            />
          </div>
        </Dialog>
      </Sample>
    </>
  );
}

function TokenPreview() {
  const theme = useSyncExternalStore(subscribeToTheme, getThemeSnapshot);

  return (
    <div className="container-page py-8 pb-24">
      <header className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-heading-1 text-text">Token preview</h1>
          <p className="text-mono-s text-text-muted mt-1">dev only · theme: {theme}</p>
        </div>
        <ThemeToggle />
      </header>

      <Section title="Colours">
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {COLOUR_TOKENS.map((name) => (
            <Swatch key={name} name={name} />
          ))}
        </ul>
      </Section>

      <Section title="Text colours">
        <TextSamples />
      </Section>

      <Section title="Type">
        <TypeScale />
      </Section>

      <Section title="Spacing">
        <SpacingScale />
      </Section>

      <Section title="Radius">
        <RadiusSamples />
      </Section>

      <Section title="Components">
        <div id="components">
          <DetectionFrameSamples />
          <ButtonSamples />
          <SmallComponentSamples />
          <ProjectCardSamples />
          <DialogSample />
        </div>
      </Section>
    </div>
  );
}

export default TokenPreview;
