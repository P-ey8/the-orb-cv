import { useState } from 'react';
import type { PuzzleProgressSnapshot } from '../types/orb';

export interface PuzzleHudProps {
  snapshot: PuzzleProgressSnapshot;
  highlightSolarShortcut?: boolean;
  onDirectUnlock: () => void;
  onOpenTutorial: () => void;
}

/**
 * Interface minimaliste de l'univers sombre :
 * - indication typographique discrète en bas au centre (sans dévoiler la référence des symboles),
 * - bouton discret « ? » en bas à gauche pour rouvrir le guide,
 * - bouton circulaire « sphère lumineuse » sans texte en bas à droite pour l'accès direct.
 */
export function PuzzleHud({
  snapshot,
  highlightSolarShortcut = false,
  onDirectUnlock,
  onOpenTutorial,
}: PuzzleHudProps) {
  const [isTouchDevice] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(pointer: coarse)').matches
      : false,
  );

  const captionText =
    snapshot.orbitState === 'hidden' || snapshot.orbitState === 'retracting'
      ? isTouchDevice
        ? 'Double-tapez sur la sphère'
        : 'Double-cliquez sur la sphère'
      : snapshot.hoveredSymbol
        ? snapshot.hoveredSymbol.symbolName
        : `${String(snapshot.validatedCount)} / 9`;

  return (
    <aside className="puzzle-hud" aria-label="Navigation d'accueil">
      <p className="puzzle-hud__caption" aria-live="polite">
        {captionText}
      </p>

      <button
        type="button"
        className={`solar-shortcut-btn${
          highlightSolarShortcut ? ' is-highlighted' : ''
        }`}
        aria-label="Accéder directement au CV"
        title="Accéder directement au CV"
        onClick={onDirectUnlock}
      >
        <span className="solar-shortcut-btn__tooltip" aria-hidden="true">
          Accéder directement au CV
        </span>
        <span className="solar-shortcut-btn__halo" aria-hidden="true" />
        <span className="solar-shortcut-btn__core" aria-hidden="true" />
      </button>

      <button
        type="button"
        className="tutorial-replay-btn"
        aria-label="Afficher le guide de bienvenue"
        title="Afficher le guide"
        onClick={onOpenTutorial}
      >
        <span aria-hidden="true">?</span>
        <span className="tutorial-replay-btn__tooltip" aria-hidden="true">
          Afficher le guide
        </span>
      </button>
    </aside>
  );
}
