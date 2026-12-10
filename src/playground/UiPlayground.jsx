import '../styles/ui-system.css';
import '../design-system/tokens/tokens.css';
import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Toaster, TooltipProvider } from '../design-system/primitives/index.js';
import { CursorFeedbackToast } from '../design-system/patterns/index.js';
import DocsLayout, { DOC_SECTIONS } from './DocsLayout.jsx';
import PrinciplesSection from './sections/PrinciplesSection.jsx';
import ColorsSection from './sections/ColorsSection.jsx';
import TypographySection from './sections/TypographySection.jsx';
import SpacingSection from './sections/SpacingSection.jsx';
import LayoutSection from './sections/LayoutSection.jsx';
import PrimitivesSection from './sections/PrimitivesSection.jsx';
import PatternsSection from './sections/PatternsSection.jsx';
import ChartsSection from './sections/ChartsSection.jsx';
import MotionSection from './sections/MotionSection.jsx';
import BackgroundStudioSection from './sections/BackgroundStudioSection.jsx';
import MorphIconStudioSection from './sections/MorphIconStudioSection.jsx';
import TemplatesSection from './sections/TemplatesSection.jsx';

const VALID_IDS = new Set(DOC_SECTIONS.map((s) => s.id));

function readSectionFromHash() {
  if (typeof window === 'undefined') return 'principles';
  const raw = window.location.hash.replace(/^#/, '').trim();
  return VALID_IDS.has(raw) ? raw : 'principles';
}

export default function UiPlayground() {
  const [activeSection, setActiveSection] = useState(readSectionFromHash);

  useEffect(() => {
    document.title = "TimYu'ui";

    const syncFromHash = () => {
      setActiveSection(readSectionFromHash());
    };
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  const navigateToSection = (id) => {
    if (!VALID_IDS.has(id)) return;
    setActiveSection(id);
    if (window.location.hash !== `#${id}`) {
      window.history.replaceState(null, '', `#${id}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderSection = () => {
    switch (activeSection) {
      case 'principles':
        return <PrinciplesSection onNavigate={navigateToSection} />;
      case 'colors':
        return <ColorsSection />;
      case 'typography':
        return <TypographySection />;
      case 'spacing':
        return <SpacingSection />;
      case 'layout':
        return <LayoutSection />;
      case 'primitives':
        return <PrimitivesSection />;
      case 'patterns':
        return <PatternsSection onNavigate={navigateToSection} />;
      case 'charts':
        return <ChartsSection />;
      case 'motion':
        return <MotionSection onNavigate={navigateToSection} />;
      case 'backgrounds':
        return <BackgroundStudioSection />;
      case 'morphicons':
        return <MorphIconStudioSection />;
      case 'templates':
        return <TemplatesSection onNavigate={navigateToSection} />;
      default:
        return <PrinciplesSection onNavigate={navigateToSection} />;
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <TooltipProvider delayDuration={200}>
        <Toaster position="top-right" richColors />
        <CursorFeedbackToast />
        <DocsLayout activeSection={activeSection} onSelectSection={navigateToSection}>
          {renderSection()}
        </DocsLayout>
      </TooltipProvider>
    </MotionConfig>
  );
}
