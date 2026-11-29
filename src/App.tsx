import { useCallback, useRef, useState } from 'react';
import { OrbCanvas } from './components/OrbCanvas';
import { PuzzleHud } from './components/PuzzleHud';
import type { OrbStageController } from './scene/OrbStageController';
import type { PuzzleProgressSnapshot, UniverseState } from './types/orb';

const INITIAL_SNAPSHOT: PuzzleProgressSnapshot = {
  orbitState: 'hidden',
  validatedCount: 0,
  errorCount: 0,
  hoveredSymbol: null,
  solved: false,
};

export function App() {
  const stageControllerRef = useRef<OrbStageController | null>(null);
  const [universe, setUniverse] = useState<UniverseState>('dark');
  const [snapshot, setSnapshot] =
    useState<PuzzleProgressSnapshot>(INITIAL_SNAPSHOT);

  const handleControllerReady = useCallback(
    (controller: OrbStageController | null) => {
      stageControllerRef.current = controller;
    },
    [],
  );

  const handleDirectUnlock = useCallback(() => {
    stageControllerRef.current?.triggerDirectUnlock();
  }, []);

  const handleHighlightNext = useCallback(() => {
    stageControllerRef.current?.highlightNextHint();
  }, []);

  const handleResetPuzzle = useCallback(() => {
    stageControllerRef.current?.resetPuzzle();
  }, []);

  const handleReturnToDark = useCallback(() => {
    stageControllerRef.current?.returnToDarkUniverse();
  }, []);

  return (
    <main className="orb-app" data-universe={universe}>
      <OrbCanvas
        onControllerReady={handleControllerReady}
        onSnapshotChange={setSnapshot}
        onUniverseStateChange={setUniverse}
      />

      {universe === 'dark' ? (
        <PuzzleHud
          snapshot={snapshot}
          onDirectUnlock={handleDirectUnlock}
          onHighlightNext={handleHighlightNext}
          onResetPuzzle={handleResetPuzzle}
        />
      ) : null}

      {universe === 'light' ? (
        <aside
          className="light-hud"
          aria-label="Contrôles de l'univers lumineux"
        >
          <p className="light-hud__whisper">
            Univers solaire actif — prêt pour le menu rayonnant (Phase 6)
          </p>
          <button
            type="button"
            className="light-hud__return-btn"
            onClick={handleReturnToDark}
          >
            Revenir à l&apos;écran sombre
          </button>
        </aside>
      ) : null}
    </main>
  );
}

export default App;
