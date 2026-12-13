import Navbar from '@/sections/Navbar.jsx';
import Hero from '@/sections/Hero.jsx';
import QuickFacts from '@/sections/QuickFacts.jsx';
import Work from '@/sections/Work.jsx';
import LaterSection from '@/sections/LaterSection.jsx';
import Contact from '@/sections/Contact.jsx';
import Footer from '@/sections/Footer.jsx';

function App() {
  return (
    <div id="top">
      <Navbar />
      <main id="main" tabIndex={-1}>
        <Hero />
        <QuickFacts />
        <Work />
        <LaterSection id="about" label="About" />
        <LaterSection id="skills" label="Skills" />
        <LaterSection id="experience" label="Experience" />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}

export default App;
