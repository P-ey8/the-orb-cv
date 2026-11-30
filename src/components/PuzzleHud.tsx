import { useState } from 'react';
import type { PuzzleProgressSnapshot } from '../types/orb';

export interface PuzzleHudProps {
  snapshot: PuzzleProgressSnapshot;
  onDirectUnlock: () => void;
}

/**
 * Interface minimaliste de l'univers sombre (Phase 8.4 / Phase 9) :
 * - indication typographique discrète en bas au centre adaptée souris/tactile,
 * - bouton circulaire « sphère lumineuse » sans texte en bas à droite pour l'accès direct.
 */
export function PuzzleHud({ snapshot, onDirectUnlock }: PuzzleHudProps) {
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
        ? `${snapshot.hoveredSymbol.symbolName} · ${snapshot.hoveredSymbol.partTitle}`
        : `${String(snapshot.validatedCount)} / 9`;

  return (
    <aside className="puzzle-hud" aria-label="Navigation d'accueil">
      <p className="puzzle-hud__caption" aria-live="polite">
        {captionText}
      </p>

      <button
        type="button"
        className="solar-shortcut-btn"
        aria-label="Accès direct au CV"
        title="Accès direct au CV"
        onClick={onDirectUnlock}
      >
        <span className="solar-shortcut-btn__halo" aria-hidden="true" />
        <span className="solar-shortcut-btn__core" aria-hidden="true" />
      </button>
    </aside>
  );
}
