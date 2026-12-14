import Button from '@/components/Button/Button.jsx';
import Container from '@/components/Container/Container.jsx';
import DetectionFrame from '@/components/DetectionFrame/DetectionFrame.jsx';
import StatusPill from '@/components/StatusPill/StatusPill.jsx';
import { links } from '@/data/links.js';
import { site } from '@/data/site.js';
import DetectionLog from '@/sections/hero/DetectionLog.jsx';
import ScanViewport from '@/sections/hero/ScanViewport.jsx';

/** Intro paragraph: plain text parts, and highlight parts as framed links to their project card. */
function Intro({ parts }) {
  return (
    <p className="text-body-l leading-[2.5] text-text-secondary">
      {parts.map((part, index) =>
        part.type === 'highlight' ? (
          <a
            key={index}
            href={`#project-${part.projectId}`}
            className="mx-0.5 font-semibold whitespace-nowrap text-text no-underline"
          >
            <DetectionFrame
              variant="inline"
              state="locked"
              tag={part.label}
              confidence={part.confidence}
            >
              {part.text}
            </DetectionFrame>
          </a>
        ) : (
          <span key={index}>{part.text}</span>
        ),
      )}
    </p>
  );
}

function Hero() {
  return (
    <section id="home">
      <Container className="grid grid-cols-1 gap-y-10 pt-10 pb-14 lg:grid-cols-12 lg:items-start lg:gap-x-8 lg:pt-20">
        <div className="flex min-w-0 flex-col gap-6.5 lg:col-span-7">
          <StatusPill>{site.availability}</StatusPill>
          <h1 className="text-display-xl text-text">{site.headline}</h1>
          <Intro parts={site.intro} />
          <div className="flex flex-wrap items-center gap-3.5">
            <Button variant="primary" href="#work">
              {site.hero.primaryCta}
            </Button>
            <Button variant="secondary" href={links.resume} external>
              {site.hero.resumeCta}
            </Button>
            <span className="text-mono-label text-text-muted">{site.hero.searchHint}</span>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-3.5 lg:col-span-5">
          <ScanViewport />
          <DetectionLog />
        </div>
      </Container>
    </section>
  );
}

export default Hero;
