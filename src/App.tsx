import { useCallback, useEffect, useState } from 'react';
import { SCENES } from './data/cinematicContent';
import { ParticleField } from './components/cinematic/ParticleField';
import {
  FloatingDock,
  PresentationBar,
  SceneMenu,
  SiteHeader,
} from './components/cinematic/Chrome';
import { ResearchView } from './components/cinematic/ResearchView';
import { GatewayScene } from './components/experiences/GatewayScene';
import { OpportunityScene } from './components/experiences/OpportunityScene';
import { UniverseScene } from './components/experiences/UniverseScene';
import { ProductScene } from './components/experiences/ProductScene';
import { BusinessScene } from './components/experiences/BusinessScene';
import { MarketScene } from './components/experiences/MarketScene';
import { TechnologyScene } from './components/experiences/TechnologyScene';
import { GrowthScene } from './components/experiences/GrowthScene';
import { FinancialScene } from './components/experiences/FinancialScene';
import { InvestmentScene } from './components/experiences/InvestmentScene';
import { FutureScene } from './components/experiences/FutureScene';
import { CommandCenterScene } from './components/experiences/CommandCenterScene';

type Mode = 'hq' | 'explore' | 'research';

export default function App() {
  const [mode, setMode] = useState<Mode>('hq');
  const [sceneIndex, setSceneIndex] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [presenting, setPresenting] = useState(false);
  const [researchTarget, setResearchTarget] = useState<number | null>(null);
  const [researchProgress, setResearchProgress] = useState(0);

  const scene = SCENES[sceneIndex] ?? SCENES[0];

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, '');
    if (!hash) return;
    if (hash === 'research' || hash.startsWith('research-')) {
      setMode('research');
      const chapter = Number(hash.split('-')[1]);
      setResearchTarget(Number.isFinite(chapter) && chapter > 0 ? chapter : 1);
      return;
    }
    if (hash === 'hq') {
      setMode('hq');
      return;
    }
    const index = SCENES.findIndex((item) => item.id === hash);
    if (index >= 0) setSceneIndex(index);
  }, []);

  useEffect(() => {
    const hash =
      mode === 'research'
        ? researchTarget
          ? `#research-${researchTarget}`
          : '#research'
        : mode === 'hq'
          ? '#hq'
          : `#${scene.id}`;
    if (window.location.hash !== hash) {
      window.history.replaceState(null, '', hash);
    }
  }, [mode, researchTarget, scene.id]);

  useEffect(() => {
    document.title =
      mode === 'research'
        ? 'Deep Research · AIGAMERIA Global Business Plan 2027–2037'
        : mode === 'hq'
          ? 'Executive Command Center · AIGAMERIA'
          : `${scene.title} · AIGAMERIA`;
  }, [mode, scene.title]);

  useEffect(() => {
    if (mode !== 'explore') return;
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [mode, sceneIndex]);

  useEffect(() => {
    if (mode !== 'research') {
      setResearchProgress(0);
      return;
    }
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setResearchProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [mode]);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [menuOpen]);

  const goToScene = useCallback((index: number) => {
    const next = Math.max(0, Math.min(SCENES.length - 1, index));
    setMode('explore');
    setSceneIndex(next);
    setMenuOpen(false);
    setResearchTarget(null);
  }, []);

  const nextScene = useCallback(() => {
    setSceneIndex((index) => (index + 1) % SCENES.length);
  }, []);

  const prevScene = useCallback(() => {
    setSceneIndex((index) => (index - 1 + SCENES.length) % SCENES.length);
  }, []);

  const startPresentation = useCallback((fromStart = false) => {
    if (fromStart) setSceneIndex(0);
    setMode('explore');
    setPresenting(true);
    setMenuOpen(false);
    setResearchTarget(null);
  }, []);

  const openResearch = useCallback((chapter = 1) => {
    setMode('research');
    setResearchTarget(chapter);
    setPresenting(false);
    setMenuOpen(false);
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, []);

  const exitResearch = useCallback(() => {
    setMode('explore');
    setResearchTarget(null);
    setPresenting(false);
  }, []);

  const handleBrand = useCallback(() => {
    setMode('hq');
    setSceneIndex(0);
    setPresenting(false);
    setMenuOpen(false);
    setResearchTarget(null);
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, []);

  const handleHqMode = useCallback(() => {
    setMode('hq');
    setPresenting(false);
    setMenuOpen(false);
    setResearchTarget(null);
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, []);

  const handleExploreMode = useCallback(() => {
    if (mode === 'research') {
      exitResearch();
    } else if (mode === 'hq') {
      setMode('explore');
      setSceneIndex(0);
      setPresenting(false);
      setMenuOpen(false);
    }
  }, [exitResearch, mode]);

  const handleResearchMode = useCallback(() => {
    if (mode === 'research') {
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    } else {
      openResearch(1);
    }
  }, [mode, openResearch]);

  const handlePrint = useCallback(() => {
    if (mode === 'research') {
      window.print();
      return;
    }
    setMode('research');
    setResearchTarget((current) => current ?? 1);
    setPresenting(false);
    setMenuOpen(false);
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    window.setTimeout(() => window.print(), 450);
  }, [mode]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (event.key === 'Escape') {
        if (menuOpen) {
          setMenuOpen(false);
          event.preventDefault();
        } else if (presenting) {
          setPresenting(false);
          event.preventDefault();
        } else if (mode === 'research') {
          exitResearch();
          event.preventDefault();
        }
        return;
      }

      if (mode !== 'explore' || menuOpen) return;

      let handled = true;
      if (event.key === 'ArrowRight') {
        nextScene();
      } else if (event.key === 'ArrowLeft') {
        prevScene();
      } else if (event.key === 'Home') {
        setSceneIndex(0);
      } else if (event.key === 'End') {
        setSceneIndex(SCENES.length - 1);
      } else if (event.key.toLowerCase() === 'p') {
        if (presenting) {
          setPresenting(false);
        } else {
          startPresentation(false);
        }
      } else if (event.key.toLowerCase() === 'r' && !presenting) {
        openResearch(1);
      } else if (event.key.toLowerCase() === 'm' && !presenting) {
        setMenuOpen(true);
      } else if (/^[0-9]$/.test(event.key)) {
        const index = event.key === '0' ? 9 : Number(event.key) - 1;
        setSceneIndex(Math.min(SCENES.length - 1, index));
      } else {
        handled = false;
      }

      if (handled) event.preventDefault();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [exitResearch, menuOpen, mode, nextScene, openResearch, presenting, prevScene, startPresentation]);

  const renderScene = () => {
    switch (scene.id) {
      case 'gateway':
        return (
          <GatewayScene
            onExplore={() => goToScene(1)}
            onPresent={() => startPresentation(true)}
            onExecutiveSummary={() => openResearch(2)}
          />
        );
      case 'opportunity':
        return <OpportunityScene />;
      case 'universe':
        return <UniverseScene />;
      case 'products':
        return <ProductScene />;
      case 'business-engine':
        return <BusinessScene />;
      case 'market':
        return <MarketScene />;
      case 'technology':
        return <TechnologyScene />;
      case 'growth':
        return <GrowthScene />;
      case 'financial':
        return <FinancialScene />;
      case 'investment':
        return <InvestmentScene />;
      case 'future':
        return (
          <FutureScene
            onRestart={() => goToScene(0)}
            onResearch={() => openResearch(1)}
            onPresent={() => startPresentation(true)}
          />
        );
      default:
        return null;
    }
  };

  const progress =
    mode === 'research'
      ? researchProgress * 100
      : mode === 'hq'
        ? 0
        : ((sceneIndex + 1) / SCENES.length) * 100;

  return (
    <div
      className={`app ${
        mode === 'research' ? 'mode-research' : mode === 'hq' ? 'mode-hq' : 'mode-explore'
      } ${presenting ? 'is-presenting' : ''}`}
    >
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      <div className="ambient ambient-one" aria-hidden="true" />
      <div className="ambient ambient-two" aria-hidden="true" />
      <ParticleField />

      <div className="global-progress" aria-hidden="true">
        <span style={{ width: `${Math.max(0, Math.min(100, progress))}%` }} />
      </div>

      <SiteHeader
        mode={mode}
        onHq={handleHqMode}
        onBrand={handleBrand}
        onExplore={handleExploreMode}
        onResearch={handleResearchMode}
        onPresent={() => startPresentation(false)}
        onPrint={handlePrint}
      />

      <main
        id="main-content"
        className={
          mode === 'hq' ? 'command-stage' : mode === 'explore' ? 'scene-stage' : 'research-stage'
        }
      >
        {mode === 'hq' ? (
          <CommandCenterScene
            onExplore={() => goToScene(0)}
            onOpenScene={(sceneId) => {
              const index = SCENES.findIndex((item) => item.id === sceneId);
              if (index >= 0) goToScene(index);
            }}
            onOpenResearch={openResearch}
            onPresent={() => startPresentation(true)}
          />
        ) : mode === 'explore' ? (
          <div key={scene.id} className="scene-frame">
            {renderScene()}
          </div>
        ) : (
          <ResearchView
            targetChapter={researchTarget}
            onExit={exitResearch}
            onPrint={handlePrint}
          />
        )}
      </main>

      {mode === 'explore' && !presenting ? (
        <FloatingDock
          activeIndex={sceneIndex}
          onPrev={prevScene}
          onNext={nextScene}
          onOpenMenu={() => setMenuOpen(true)}
          menuOpen={menuOpen}
        />
      ) : null}

      {mode === 'explore' && presenting ? (
        <PresentationBar
          scene={scene}
          activeIndex={sceneIndex}
          onExit={() => setPresenting(false)}
          onPrev={prevScene}
          onNext={nextScene}
        />
      ) : null}

      <SceneMenu
        open={menuOpen}
        activeIndex={sceneIndex}
        onClose={() => setMenuOpen(false)}
        onSelect={goToScene}
        onPresent={() => startPresentation(false)}
        onResearch={() => openResearch(1)}
      />
    </div>
  );
}
