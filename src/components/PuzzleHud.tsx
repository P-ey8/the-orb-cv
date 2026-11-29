import { useState } from 'react';
import type { PuzzleProgressSnapshot } from '../types/orb';

export interface PuzzleHudProps {
  snapshot: PuzzleProgressSnapshot;
  onDirectUnlock: () => void;
  onHighlightNext: () => void;
  onResetPuzzle: () => void;
}

/**
 * Interface discrète superposée à l'univers sombre :
 * affiche la progression de l'énigme, les indices progressifs après erreur
 * et un bouton d'accès direct pour ne jamais bloquer un visiteur.
 */
export function PuzzleHud({
  snapshot,
  onDirectUnlock,
  onHighlightNext,
  onResetPuzzle,
}: PuzzleHudProps) {
  const [hintRequested, setHintRequested] = useState(false);

  const showAutoHint = snapshot.errorCount >= 2 && !snapshot.solved;
  const isHintVisible = (hintRequested || showAutoHint) && !snapshot.solved;

  return (
    <aside className="puzzle-hud" aria-label="Aide et progression d'accès">
      <div className="puzzle-hud__top">
        {!snapshot.solved ? (
          <p className="puzzle-hud__whisper">
            {snapshot.orbitState === 'hidden' ||
            snapshot.orbitState === 'retracting'
              ? 'Double-cliquez sur la sphère pour révéler les symboles'
              : snapshot.hoveredSymbol
                ? `${snapshot.hoveredSymbol.symbolName} · ${snapshot.hoveredSymbol.partTitle}`
                : `Reliez les symboles dans l'ordre (${String(snapshot.validatedCount)} / 9)`}
          </p>
        ) : (
          <p className="puzzle-hud__whisper puzzle-hud__whisper--unlocked">
            Accès déverrouillé — prêt pour la transformation lumineuse (Phase 5)
          </p>
        )}
      </div>

      <div className="puzzle-hud__bottom">
        {isHintVisible ? (
          <div className="puzzle-hud__hint-card" role="status">
            <p className="puzzle-hud__hint-text">
              Reliez les 9 symboles dans l&apos;ordre chronologique des parties
              de <em>JoJo&apos;s Bizarre Adventure</em> (de{' '}
              <em>Phantom Blood</em> à <em>The JOJOLands</em>), par clics
              successifs ou en glissant d&apos;une sphère à l&apos;autre.
            </p>
            <button
              type="button"
              className="puzzle-hud__hint-action"
              onClick={onHighlightNext}
            >
              {snapshot.orbitState === 'hidden'
                ? 'Déployer les sphères'
                : 'Révéler le symbole suivant'}
            </button>
          </div>
        ) : null}

        <div className="puzzle-hud__controls">
          {!snapshot.solved ? (
            <>
              <button
                type="button"
                className="puzzle-hud__btn puzzle-hud__btn--ghost"
                onClick={() => {
                  setHintRequested((prev) => !prev);
                }}
                aria-expanded={isHintVisible}
              >
                {isHintVisible ? 'Masquer l’indice' : 'Indice'}
              </button>
              <button
                type="button"
                className="puzzle-hud__btn"
                onClick={onDirectUnlock}
              >
                Passager pressé · Accès direct
              </button>
            </>
          ) : (
            <button
              type="button"
              className="puzzle-hud__btn"
              onClick={() => {
                setHintRequested(false);
                onResetPuzzle();
              }}
            >
              Rejouer l&apos;énigme
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
