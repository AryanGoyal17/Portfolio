import Intro from '@/components/Intro/Intro.jsx';
import SkipLink from '@/components/SkipLink/SkipLink.jsx';
import { DetectionProvider } from '@/context/DetectionContext.jsx';
import { PaletteProvider } from '@/context/PaletteContext.jsx';
import { site } from '@/data/site.js';
import { useInitialHash } from '@/hooks/useInitialHash.js';
import Navbar from '@/sections/Navbar.jsx';
import Hero from '@/sections/Hero.jsx';
import QuickFacts from '@/sections/QuickFacts.jsx';
import Work from '@/sections/Work.jsx';
import About from '@/sections/About.jsx';
import Skills from '@/sections/Skills.jsx';
import Experience from '@/sections/Experience.jsx';
import Contact from '@/sections/Contact.jsx';
import Footer from '@/sections/Footer.jsx';

function App() {
  useInitialHash();

  return (
    <DetectionProvider>
      <PaletteProvider>
        <div id="top">
          <SkipLink href="#main">{site.nav.skipLinkLabel}</SkipLink>
          <Navbar />
          {/* Focused only by the skip link; no ring around the whole page region. */}
          <main id="main" tabIndex={-1} className="focus:outline-none">
            <Hero />
            <QuickFacts />
            <Work />
            <About />
            <Skills />
            <Experience />
            <Contact />
          </main>
          <Footer />
        </div>
        <Intro />
      </PaletteProvider>
    </DetectionProvider>
  );
}

export default App;
