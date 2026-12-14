import Button from '@/components/Button/Button.jsx';
import Container from '@/components/Container/Container.jsx';
import DetectionFrame from '@/components/DetectionFrame/DetectionFrame.jsx';
import Kbd from '@/components/Kbd/Kbd.jsx';
import ThemeToggle from '@/components/ThemeToggle/ThemeToggle.jsx';
import { site } from '@/data/site.js';
import { links, navLinks } from '@/data/links.js';

function handleSearchClick() {
  // TODO: opens the command palette — later part.
}

/**
 * Sticky site header: logo, main navigation (lg and up), search, résumé and theme toggle.
 * Spec: docs/design-spec.md section 1.
 */
function Navbar() {
  const { nav } = site;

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
          <ul className="flex items-center gap-5.5">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="text-body text-text-secondary hover:text-text inline-flex min-h-(--tap-min) items-center rounded-sm no-underline transition-colors duration-(--dur-fast) ease-(--ease-standard)"
                >
                  {link.label}
                </a>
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
    </header>
  );
}

export default Navbar;
