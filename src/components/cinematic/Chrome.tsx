import React, { useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Menu,
  Play,
  Printer,
  X,
} from 'lucide-react';
import { SCENES, SCENE_SHORTCUTS, type SceneId, type SceneMeta } from '../../data/cinematicContent';

interface SiteHeaderProps {
  mode: 'hq' | 'explore' | 'research';
  onHq: () => void;
  onBrand: () => void;
  onExplore: () => void;
  onResearch: () => void;
  onPresent: () => void;
  onPrint: () => void;
}

export const SiteHeader: React.FC<SiteHeaderProps> = ({
  mode,
  onHq,
  onBrand,
  onExplore,
  onResearch,
  onPresent,
  onPrint,
}) => (
  <header className="site-header app-chrome">
    <button type="button" className="brand-button" onClick={onBrand} aria-label="AIGAMERIA — return to Gateway">
      <span className="brand-wordmark">AIGAMERIA</span>
      <span className="brand-sub">Gaming Intelligence · 2027–2037</span>
    </button>

    <div className="mode-switch" role="group" aria-label="Reading mode">
      <button
        type="button"
        className={`mode-button ${mode === 'hq' ? 'is-active' : ''}`}
        aria-pressed={mode === 'hq'}
        onClick={onHq}
      >
        HQ
      </button>
      <button
        type="button"
        className={`mode-button ${mode === 'explore' ? 'is-active' : ''}`}
        aria-pressed={mode === 'explore'}
        onClick={onExplore}
      >
        Explore
      </button>
      <button
        type="button"
        className={`mode-button ${mode === 'research' ? 'is-active' : ''}`}
        aria-pressed={mode === 'research'}
        onClick={onResearch}
      >
        Research
      </button>
    </div>

    <div className="header-actions">
      <button type="button" className="header-button" onClick={onPresent} aria-label="Start investor presentation">
        <Play aria-hidden="true" />
        <span>Present</span>
      </button>
      <button type="button" className="header-button header-button-icon" onClick={onPrint} aria-label="Print or save the full plan as PDF">
        <Printer aria-hidden="true" />
      </button>
    </div>
  </header>
);

interface FloatingDockProps {
  activeIndex: number;
  onPrev: () => void;
  onNext: () => void;
  onOpenMenu: () => void;
  menuOpen: boolean;
}

export const FloatingDock: React.FC<FloatingDockProps> = ({
  activeIndex,
  onPrev,
  onNext,
  onOpenMenu,
  menuOpen,
}) => {
  const scene = SCENES[activeIndex];
  const progress = ((activeIndex + 1) / SCENES.length) * 100;

  return (
    <nav className="floating-dock app-chrome" aria-label="Environment navigation">
      <div className="dock-progress" aria-hidden="true">
        <span style={{ width: `${progress}%` }} />
      </div>
      <button type="button" className="dock-arrow" onClick={onPrev} aria-label="Previous environment">
        <ArrowLeft aria-hidden="true" />
      </button>
      <button
        type="button"
        className="dock-current"
        onClick={onOpenMenu}
        aria-haspopup="dialog"
        aria-expanded={menuOpen}
        aria-label={`Open environment menu. Current: ${scene.code} ${scene.title}`}
      >
        <Menu aria-hidden="true" />
        <span className="dock-current-code">{scene.code}</span>
        <span className="dock-current-body">
          <strong>{scene.title}</strong>
          <small>{scene.code} / {String(SCENES.length).padStart(2, '0')}</small>
        </span>
      </button>
      <button type="button" className="dock-arrow" onClick={onNext} aria-label="Next environment">
        <ArrowRight aria-hidden="true" />
      </button>
    </nav>
  );
};

interface SceneMenuProps {
  open: boolean;
  activeIndex: number;
  onClose: () => void;
  onSelect: (index: number) => void;
  onPresent: () => void;
  onResearch: () => void;
}

export const SceneMenu: React.FC<SceneMenuProps> = ({
  open,
  activeIndex,
  onClose,
  onSelect,
  onPresent,
  onResearch,
}) => {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const dialog = dialogRef.current;
    if (!dialog) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const focusables = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        )
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    dialog.addEventListener('keydown', onKeyDown);
    return () => dialog.removeEventListener('keydown', onKeyDown);
  }, [open]);

  if (!open) return null;

  return (
    <div className="scene-menu-backdrop" onMouseDown={onClose}>
      <div
        ref={dialogRef}
        className="scene-menu"
        role="dialog"
        aria-modal="true"
        aria-labelledby="scene-menu-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="scene-menu-head">
          <div>
            <p className="eyebrow">Environment map</p>
            <h2 id="scene-menu-title">AIGAMERIA Business Universe</h2>
            <p>Jump directly to any chapter of the immersive plan.</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="Close environment menu"
          >
            <X aria-hidden="true" />
          </button>
        </div>

        <div className="scene-menu-grid">
          {SCENES.map((scene, index) => {
            const active = index === activeIndex;
            return (
              <button
                key={scene.id}
                type="button"
                className={`scene-menu-item ${active ? 'is-active' : ''}`}
                onClick={() => onSelect(index)}
                aria-current={active ? 'page' : undefined}
              >
                <span className="scene-menu-code">{scene.code}</span>
                <span className="scene-menu-body">
                  <span className="scene-menu-kicker">{scene.kicker}</span>
                  <strong>{scene.title}</strong>
                  <span>{scene.short}</span>
                </span>
                {active ? <span className="scene-menu-here">Current</span> : null}
              </button>
            );
          })}
        </div>

        <div className="scene-menu-foot">
          <div className="scene-menu-actions">
            <button type="button" className="button button-warm" onClick={onPresent}>
              <Play aria-hidden="true" />
              Investor Presentation
            </button>
            <button type="button" className="button button-glass" onClick={onResearch}>
              <BookOpen aria-hidden="true" />
              Deep Research
            </button>
          </div>
          <div className="shortcut-list" aria-label="Keyboard shortcuts">
            {SCENE_SHORTCUTS.map((shortcut) => (
              <span key={shortcut.label}>
                <kbd>{shortcut.keys}</kbd>
                {shortcut.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

interface PresentationBarProps {
  scene: SceneMeta;
  activeIndex: number;
  onExit: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export const PresentationBar: React.FC<PresentationBarProps> = ({
  scene,
  activeIndex,
  onExit,
  onPrev,
  onNext,
}) => (
  <>
    <div className="presentation-bar app-chrome-presenting">
      <div className="presentation-brand">
        <strong>AIGAMERIA</strong>
        <span>Investor Presentation</span>
      </div>
      <span className="presentation-counter" aria-live="polite">
        <span className="presentation-count-number">
          {scene.code} / {String(SCENES.length).padStart(2, '0')}
        </span>
        <span className="presentation-count-title"> · {scene.title}</span>
      </span>
      <button type="button" className="button button-glass presentation-exit" onClick={onExit}>
        <X aria-hidden="true" />
        Exit
      </button>
    </div>
    <div className="presentation-controls app-chrome-presenting">
      <button type="button" className="dock-arrow" onClick={onPrev} aria-label="Previous slide">
        <ArrowLeft aria-hidden="true" />
      </button>
      <span className="presentation-control-title">{scene.kicker}</span>
      <button type="button" className="dock-arrow" onClick={onNext} aria-label="Next slide">
        <ArrowRight aria-hidden="true" />
      </button>
    </div>
  </>
);

export type { SceneId };
