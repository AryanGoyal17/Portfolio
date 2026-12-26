import Button from '@/components/Button/Button.jsx';
import Container from '@/components/Container/Container.jsx';
import DetectionFrame from '@/components/DetectionFrame/DetectionFrame.jsx';
import ThemeToggle from '@/components/ThemeToggle/ThemeToggle.jsx';
import { site } from '@/data/site.js';
// Dotted panel and readout styles, shared with the hero's scan viewport.
import '@/sections/hero/ScanViewport.css';
import './NotFound.css';

/** Logo and theme toggle only: the Navbar's links point to sections this page does not have. */
function SlimHeader() {
  return (
    <header className="border-border h-(--nav-height) border-b">
      <Container className="flex h-full items-center justify-between gap-6">
        <a
          href="/"
          aria-label={site.nav.homeLabel}
          className="text-text flex min-h-(--tap-min) shrink-0 items-center gap-3 rounded-md no-underline"
        >
          <DetectionFrame
            variant="block"
            className="text-mono-label text-accent flex size-9.5 items-center justify-center"
          >
            {site.shortName}
          </DetectionFrame>
          <span className="font-display text-[17px] font-bold">{site.name}</span>
        </a>
        <ThemeToggle />
      </Container>
    </header>
  );
}

/** Scan panel that found nothing: two candidate boxes, no target. Decorative and static. */
function EmptyScan() {
  const { scan } = site.notFound;

  return (
    <div
      aria-hidden="true"
      className="scan-viewport border-border relative h-55 min-w-0 overflow-hidden rounded-lg border lg:h-95"
    >
      <span className="scan-viewport__readout text-mono-s text-text-muted absolute top-3 left-3.5">
        {scan.readoutLeft}
      </span>
      <span className="scan-viewport__readout text-mono-s text-text-muted absolute top-3 right-3.5">
        {scan.readoutRight}
      </span>
      {scan.candidates.map(({ tag, confidence }, index) => (
        <DetectionFrame
          key={tag}
          as="div"
          variant="block"
          state="candidate"
          tag={tag}
          confidence={confidence}
          className={`not-found__candidate--${index} absolute`}
        />
      ))}
      <div className="not-found__line bg-accent shadow-glow-scan absolute inset-x-0 h-px opacity-55" />
    </div>
  );
}

/** The whole 404 page (404.html). Spec: docs/design-spec-part-2.md section 10. */
function NotFound() {
  const { notFound } = site;

  return (
    <>
      <SlimHeader />
      <main>
        <Container className="grid grid-cols-1 items-center gap-10 py-16 lg:grid-cols-2 lg:gap-x-16 lg:py-24">
          <div className="flex min-w-0 flex-col gap-6">
            <p className="text-mono-label text-accent">{notFound.code}</p>
            <h1 className="text-display-xl text-text">{notFound.title}</h1>
            <p className="text-body-l text-text-secondary">{notFound.text}</p>
            <div className="flex flex-wrap gap-3.5">
              <Button variant="primary" href="/">
                {notFound.homeCta}
              </Button>
              <Button variant="secondary" href="/#work">
                {notFound.workCta}
              </Button>
            </div>
          </div>
          <EmptyScan />
        </Container>
      </main>
    </>
  );
}

export default NotFound;
