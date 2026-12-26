import Button from '@/components/Button/Button.jsx';
import Container from '@/components/Container/Container.jsx';
import { site } from '@/data/site.js';

const YEAR = new Date().getFullYear();

// Picked here, not in the component, so it stays the same until the page is loaded again.
const { lines } = site.footer;
const LINE = lines[Math.floor(Math.random() * lines.length)];

/**
 * Page footer: full-width top border; inside the container, "© {year} Aryan Goyal" and a short
 * random line on the left (under each other below lg), and the "Built with" line plus a
 * back-to-top link on the right. Wraps on narrow screens.
 */
function Footer() {
  const { footer } = site;

  return (
    <footer className="mt-20 border-t border-border">
      <Container className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-8">
        <div
          data-detect="copyright"
          className="flex flex-col gap-x-6 gap-y-1 text-mono-s text-text-muted lg:flex-row"
        >
          <p>{footer.copyright(YEAR)}</p>
          <p>{LINE}</p>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <p className="text-mono-s text-text-muted">{footer.builtWith}</p>
          {/* -mx-1.5 cancels the text button's side padding so the label lines up with the edge. */}
          <Button href="#top" variant="text" className="-mx-1.5">
            {footer.backToTop}
            <span aria-hidden="true">↑</span>
          </Button>
        </div>
      </Container>
    </footer>
  );
}

export default Footer;
