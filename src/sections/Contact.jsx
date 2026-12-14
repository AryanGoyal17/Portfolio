import Button from '@/components/Button/Button.jsx';
import Container from '@/components/Container/Container.jsx';
import { site } from '@/data/site.js';
import { links } from '@/data/links.js';

const TITLE_ID = 'contact-title';

/**
 * Contact strip: one surface panel with the heading and reply line on the left and the
 * contact buttons (Email me, Résumé, GitHub, LinkedIn; all 44px) on the right.
 * The two groups wrap onto separate rows when the panel is too narrow.
 */
function Contact() {
  const { contact } = site;

  return (
    <Container as="section" id="contact" aria-labelledby={TITLE_ID} className="mt-12 lg:mt-18">
      <div className="flex flex-wrap items-center justify-between gap-6 rounded-lg border border-border bg-surface px-5 py-5 sm:px-8 sm:py-7">
        <div className="flex flex-col gap-1.5">
          <h2 id={TITLE_ID} className="text-heading-2 text-text">
            {contact.heading}
          </h2>
          <p className="text-body text-text-secondary">{contact.line}</p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button href={`mailto:${links.email}`} size="tap">
            {contact.emailCta}
          </Button>
          <Button href={links.resume} variant="secondary" size="tap" external>
            {contact.resumeCta}
          </Button>
          <Button href={links.github} variant="secondary" size="tap" external>
            {contact.githubCta}
          </Button>
          <Button href={links.linkedin} variant="secondary" size="tap" external>
            {contact.linkedinCta}
          </Button>
        </div>
      </div>
    </Container>
  );
}

export default Contact;
