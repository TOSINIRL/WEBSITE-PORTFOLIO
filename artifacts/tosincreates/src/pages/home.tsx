import { useEffect, useState } from 'react';
import { Preloader } from '@/components/preloader';
import { Navbar } from '@/components/navbar';
import { HudFrame } from '@/components/hud-frame';
import { Hero } from '@/components/hero';
import { About } from '@/components/about';
import { Marquee } from '@/components/marquee';
import { Work } from '@/components/work';
import { SocialLinks } from '@/components/social-links';
import { Contact } from '@/components/contact';
import { SystemInfra } from '@/components/system-infra';
import { Footer } from '@/components/footer';

export default function Home() {
  const [ready, setReady] = useState(false);
  const [shown, setShown] = useState(false);

  // Mount the page only after the preloader finishes, so its heavy styles
  // (blur cards, marquee, aura glow) do not run behind the loader.
  useEffect(() => {
    if (!ready) return;
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setShown(true));
    });
    // A hidden tab runs no animation frames, so never leave the page invisible.
    const fallback = setTimeout(() => setShown(true), 120);
    return () => {
      cancelAnimationFrame(outer);
      if (inner) cancelAnimationFrame(inner);
      clearTimeout(fallback);
    };
  }, [ready]);

  return (
    <>
      <div className="bg-grid" />
      <div className="noise-overlay" />
      
      <Preloader onComplete={() => setReady(true)} />

      {/* Fade in main content after preloader */}
      {ready && (
        <div
          className="relative z-10"
          style={{
            opacity: shown ? 1 : 0,
            transition: 'opacity 0.8s ease',
          }}
        >
          <Navbar />
          <HudFrame />
          <main>
            <Hero />
            <About />
            <Marquee />
            <Work />
            <SocialLinks />
            <Contact />
            <SystemInfra />
          </main>
          <Footer />
        </div>
      )}
    </>
  );
}
