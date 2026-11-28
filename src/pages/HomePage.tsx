import Lenis from 'lenis';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { DoubtSupportSection } from '../components/DoubtSupportSection';
import { LevelsSection } from '../components/LevelsSection';
import { LibraryPreviewSection } from '../components/LibraryPreviewSection';
import { MockTestsSection } from '../components/MockTestsSection';
import { PdfPreviewModal } from '../components/PdfPreviewModal';
import { PortalRevealHero } from '../components/PortalRevealHero';
import { UpdatesSection } from '../components/UpdatesSection';
import type { MaterialRecord } from '../types/cma';

export function HomePage() {
  const [previewMaterial, setPreviewMaterial] = useState<MaterialRecord | null>(null);
  const location = useLocation();

  // Smooth scrolling powered by Lenis (respects prefers-reduced-motion)
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    }
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  // Scroll to hash target when navigating from another route (e.g. /library -> /#mock-tests)
  useEffect(() => {
    if (!location.hash) return;
    const targetId = location.hash.replace('#', '');
    const timer = window.setTimeout(() => {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [location.hash]);

  function jumpToLevels() {
    const el = document.getElementById('levels');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  return (
    <main>
      <PortalRevealHero onJumpToLevels={jumpToLevels} />
      <LevelsSection />
      <LibraryPreviewSection onPreview={setPreviewMaterial} />
      <MockTestsSection />
      <DoubtSupportSection />
      <UpdatesSection />
      <PdfPreviewModal material={previewMaterial} onClose={() => setPreviewMaterial(null)} />
    </main>
  );
}
