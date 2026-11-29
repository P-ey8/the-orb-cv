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
  const [universe] = useState<UniverseState>('dark');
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

  return (
    <main className="orb-app" data-universe={universe}>
      <OrbCanvas
        onControllerReady={handleControllerReady}
        onSnapshotChange={setSnapshot}
      />
      <PuzzleHud
        snapshot={snapshot}
        onDirectUnlock={handleDirectUnlock}
        onHighlightNext={handleHighlightNext}
        onResetPuzzle={handleResetPuzzle}
      />
    </main>
  );
}

export default App;
