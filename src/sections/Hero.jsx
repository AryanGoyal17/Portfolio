import { useRef } from 'react';
import Button from '@/components/Button/Button.jsx';
import Container from '@/components/Container/Container.jsx';
import DetectionFrame from '@/components/DetectionFrame/DetectionFrame.jsx';
import StatusPill from '@/components/StatusPill/StatusPill.jsx';
import { links } from '@/data/links.js';
import { site } from '@/data/site.js';
import DetectionLog from '@/sections/hero/DetectionLog.jsx';
import { useReducedMotion } from '@/hooks/useReducedMotion.js';
import { gsap, useGSAP } from '@/lib/gsap.js';
import { DUR, EASE } from '@/lib/motion.js';
import { shortcutLabel } from '@/lib/platform.js';
import ScanViewport from '@/sections/hero/ScanViewport.jsx';
import { getProjectLinkProps } from '@/sections/work/caseStudies.js';
import { useHeroScan } from '@/sections/hero/useHeroScan.js';

/** Start scale of the corner pulse replayed on an intro highlight on hover / keyboard focus. */
const PULSE_SCALE = 1.08;

/**
 * One intro highlight: a locked DetectionFrame linking to its case study. On hover and
 * keyboard focus the phrase turns accent-hover and its corners replay a short snap pulse
 * (none under reduced motion). The native cursor is left as is.
 */
function Highlight({ part }) {
  const linkRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const { contextSafe } = useGSAP({ scope: linkRef });

  const pulse = contextSafe(() => {
    if (reducedMotion) return;
    gsap.fromTo(
      '.detect-frame__brackets',
      { scale: PULSE_SCALE },
      { scale: 1, duration: DUR.fast, ease: EASE.snap, clearProps: 'transform' },
    );
  });

  // Keyboard focus only: a mouse click also focuses the link, right after the hover pulse.
  function handleFocus(event) {
    if (event.currentTarget.matches(':focus-visible')) pulse();
  }

  return (
    <a
      ref={linkRef}
      {...getProjectLinkProps(part.projectId)}
      onMouseEnter={pulse}
      onFocus={handleFocus}
      // The ::before strip stretches the hit area to var(--tap-min) (44px) tall; the intro's
      // 45px line height (leading 2.5) keeps strips on neighbouring lines from overlapping.
      className="relative mx-0.5 font-semibold whitespace-nowrap text-text no-underline transition-colors duration-(--dur-fast) ease-(--ease-standard) before:absolute before:inset-x-0 before:top-1/2 before:h-(--tap-min) before:-translate-y-1/2 before:content-[''] hover:text-accent-hover focus-visible:text-accent-hover"
    >
      <DetectionFrame
        variant="inline"
        state="locked"
        tag={part.label}
        confidence={part.confidence}
        data-highlight=""
      >
        {part.text}
      </DetectionFrame>
    </a>
  );
}

/** Intro paragraph: plain text parts, and highlight parts as framed links to their case study. */
function Intro({ parts }) {
  return (
    <p className="text-body-l leading-[2.5] text-text-secondary">
      {parts.map((part, index) =>
        part.type === 'highlight' ? (
          <Highlight key={index} part={part} />
        ) : (
          <span key={index}>{part.text}</span>
        ),
      )}
    </p>
  );
}

function Hero() {
  const heroRef = useRef(null);
  useHeroScan(heroRef);

  // overflow-x-clip: the detection-log rows are interactive DetectionFrames whose hidden
  // brackets rest at scale(1.15) (spec section 4), ~7.5% wider than the row on each side.
  // Below lg the rows are full width, so that overhang is larger than the page gutter;
  // clip (not hidden) stops it scrolling the page without making a scroll container.
  return (
    <section id="home" ref={heroRef} className="overflow-x-clip">
      <Container className="grid grid-cols-1 gap-y-10 pt-10 pb-14 lg:grid-cols-12 lg:items-start lg:gap-x-8 lg:pt-20">
        <div className="relative flex min-w-0 flex-col gap-6.5 lg:col-span-7" data-scan-text="">
          <StatusPill data-detect="availability">{site.availability}</StatusPill>
          <h1 className="text-display-xl text-text">{site.headline}</h1>
          <Intro parts={site.intro} />
          <div className="flex flex-wrap items-center gap-3.5">
            <Button variant="primary" href="#work" data-detect="cta">
              {site.hero.primaryCta}
            </Button>
            <Button variant="secondary" href={links.resume} external>
              {site.hero.resumeCta}
            </Button>
            {/* Not on touch screens, which have no keys to press. */}
            <span className="hidden text-mono-label text-text-muted sm:pointer-fine:inline">
              {site.hero.searchHint(shortcutLabel)}
            </span>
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
