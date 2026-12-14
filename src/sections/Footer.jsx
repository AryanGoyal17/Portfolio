import Button from '@/components/Button/Button.jsx';
import Container from '@/components/Container/Container.jsx';
import { site } from '@/data/site.js';

const YEAR = new Date().getFullYear();

/**
 * Page footer: full-width top border; inside the container, "© {year} Aryan Goyal" on the
 * left and the "Built with" line plus a back-to-top link on the right. Wraps on narrow screens.
 */
function Footer() {
  const { footer } = site;

  return (
    <footer className="mt-20 border-t border-border">
      <Container className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-8">
        <p className="text-mono-s text-text-muted">{footer.copyright(YEAR)}</p>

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
