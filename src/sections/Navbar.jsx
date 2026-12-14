import { useRef } from 'react';
import Button from '@/components/Button/Button.jsx';
import Container from '@/components/Container/Container.jsx';
import DetectionFrame from '@/components/DetectionFrame/DetectionFrame.jsx';
import Kbd from '@/components/Kbd/Kbd.jsx';
import ThemeToggle from '@/components/ThemeToggle/ThemeToggle.jsx';
import { site } from '@/data/site.js';
import { links, navLinks } from '@/data/links.js';
import { useActiveSection } from '@/hooks/useActiveSection.js';
import { useReducedMotion } from '@/hooks/useReducedMotion.js';
import { gsap, useGSAP } from '@/lib/gsap.js';
import { DUR, EASE } from '@/lib/motion.js';

const sectionIds = navLinks.map((link) => link.href.slice(1));

function handleSearchClick() {
  // TODO: opens the command palette — later part.
}

/**
 * One centre nav link. The active one is framed by small corner brackets that snap in when
 * it becomes active. Inactive labels carry the frame's padding too, so nothing shifts.
 */
function NavLink({ label, href, active }) {
  const linkRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (!active || reducedMotion) return;
      gsap.fromTo(
        '.detect-frame__brackets',
        { opacity: 0, scale: 1.15 },
        {
          opacity: 1,
          scale: 1,
          duration: DUR.fast,
          ease: EASE.snap,
          clearProps: 'opacity,transform',
        },
      );
    },
    { scope: linkRef, dependencies: [active] },
  );

  return (
    <a
      ref={linkRef}
      href={href}
      aria-current={active ? 'true' : undefined}
      className={`text-body inline-flex min-h-(--tap-min) items-center rounded-sm no-underline transition-colors duration-(--dur-fast) ease-(--ease-standard) ${
        active ? 'text-text' : 'text-text-secondary hover:text-text'
      }`}
    >
      {active ? (
        <DetectionFrame bracketSize={8}>{label}</DetectionFrame>
      ) : (
        <span className="px-1.5 py-0.5">{label}</span>
      )}
    </a>
  );
}

/**
 * 2px page-scroll progress bar hung just below the header's 1px bottom border. The fill's
 * scaleX is tied straight to scroll position by a ScrollTrigger with scrub: true (no lag, no
 * easing), so it is plain state and stays the same under reduced motion. Transform only, so
 * scrolling never triggers layout.
 */
function ScrollProgress() {
  const trackRef = useRef(null);

  useGSAP(
    () => {
      gsap.fromTo(
        '.scroll-progress__fill',
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: { start: 0, end: 'max', scrub: true },
        },
      );
    },
    { scope: trackRef },
  );

  return (
    <div
      ref={trackRef}
      aria-hidden="true"
      className="bg-surface pointer-events-none absolute inset-x-0 top-full mt-px h-0.5"
    >
      <div className="scroll-progress__fill bg-accent h-full origin-left will-change-transform" />
    </div>
  );
}

/**
 * Sticky site header: logo, main navigation (lg and up), search, résumé and theme toggle.
 * Spec: docs/design-spec.md section 1.
 */
function Navbar() {
  const { nav } = site;
  const activeId = useActiveSection(sectionIds);

  return (
    <header className="border-border bg-bg/85 sticky top-0 z-40 h-(--nav-height) border-b backdrop-blur-md">
      <Container className="flex h-full items-center justify-between gap-6">
        <a
          href="#top"
          aria-label={nav.homeLabel}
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

        <nav aria-label="Main" className="hidden lg:block">
          {/* 10px gap + 6px label padding each side keeps the 22px spacing between words. */}
          <ul className="flex items-center gap-2.5">
            {navLinks.map((link) => (
              <li key={link.href}>
                <NavLink
                  label={link.label}
                  href={link.href}
                  active={link.href.slice(1) === activeId}
                />
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-2 lg:gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleSearchClick}
            aria-label={nav.searchAriaLabel}
            className="text-mono-label max-lg:h-11 max-lg:w-11 max-lg:px-0 lg:px-3"
          >
            <span className="hidden lg:inline">{nav.searchLabel}</span>
            <Kbd accent className="max-lg:border-0 max-lg:px-0 max-lg:text-mono-label">
              {nav.searchShortcut}
            </Kbd>
          </Button>
          <Button
            variant="outline"
            size="sm"
            href={links.resume}
            external
            className="max-sm:hidden"
          >
            {nav.resumeLabel}
          </Button>
          <ThemeToggle />
          {/* Reserved slot for the menu button (below lg), added in 5.4. */}
          <span className="size-11 shrink-0 lg:hidden" aria-hidden="true" />
        </div>
      </Container>
      <ScrollProgress />
    </header>
  );
}

export default Navbar;
