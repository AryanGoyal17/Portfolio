import SkipLink from '@/components/SkipLink/SkipLink.jsx';
import { site } from '@/data/site.js';
import Navbar from '@/sections/Navbar.jsx';
import Hero from '@/sections/Hero.jsx';
import QuickFacts from '@/sections/QuickFacts.jsx';
import Work from '@/sections/Work.jsx';
import Contact from '@/sections/Contact.jsx';
import Footer from '@/sections/Footer.jsx';

function App() {
  return (
    <div id="top">
      <SkipLink href="#main">{site.nav.skipLinkLabel}</SkipLink>
      <Navbar />
      {/* Focused only by the skip link; no ring around the whole page region. */}
      <main id="main" tabIndex={-1} className="focus:outline-none">
        <Hero />
        <QuickFacts />
        <Work />
        {/* TODO (Part 2): About, Skills and Experience go here (ids about / skills /
            experience). sections/LaterSection.jsx is the placeholder kept for them. */}
        <Contact />
      </main>
      <Footer />
    </div>
  );
}

export default App;
