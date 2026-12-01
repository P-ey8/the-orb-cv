import { useState } from 'react';
import { UI_COPY } from '../data/i18n';
import type { Locale, PuzzleProgressSnapshot } from '../types/orb';

export interface PuzzleHudProps {
  locale: Locale;
  snapshot: PuzzleProgressSnapshot;
  highlightSolarShortcut?: boolean;
  onDirectUnlock: () => void;
  onOpenTutorial: () => void;
}

/**
 * Interface minimaliste de l'univers sombre :
 * - indication typographique discrète en bas au centre (noms sobres sans spoiler),
 * - sphère lumineuse en bas à droite (premier arrêt Tab) pour l'accès direct,
 * - bouton discret « ? » en bas à gauche pour rouvrir le guide.
 */
export function PuzzleHud({
  locale,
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
  const copy = UI_COPY[locale].hud;

  const hoveredLabel = snapshot.hoveredSymbol
    ? (copy.symbolNames[snapshot.hoveredSymbol.id] ??
      snapshot.hoveredSymbol.symbolName)
    : null;

  const captionText =
    snapshot.orbitState === 'hidden' || snapshot.orbitState === 'retracting'
      ? isTouchDevice
        ? copy.doubleTap
        : copy.doubleClick
      : hoveredLabel
        ? hoveredLabel
        : `${String(snapshot.validatedCount)} / 9`;

  return (
    <aside className="puzzle-hud" aria-label={copy.regionLabel}>
      <p className="puzzle-hud__caption" aria-live="polite">
        {captionText}
      </p>

      <button
        type="button"
        className={`solar-shortcut-btn${
          highlightSolarShortcut ? ' is-highlighted' : ''
        }`}
        aria-label={copy.directAccessLabel}
        title={copy.directAccessLabel}
        onClick={onDirectUnlock}
      >
        <span className="solar-shortcut-btn__tooltip" aria-hidden="true">
          {copy.directAccessLabel}
        </span>
        <span className="solar-shortcut-btn__halo" aria-hidden="true" />
        <span className="solar-shortcut-btn__core" aria-hidden="true" />
      </button>

      <button
        type="button"
        className="tutorial-replay-btn"
        aria-label={copy.replayGuideLabel}
        title={copy.replayGuideTooltip}
        onClick={onOpenTutorial}
      >
        <span aria-hidden="true">?</span>
        <span className="tutorial-replay-btn__tooltip" aria-hidden="true">
          {copy.replayGuideTooltip}
        </span>
      </button>
    </aside>
  );
}
