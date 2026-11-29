import { useCallback, useRef, useState } from 'react';
import { OrbCanvas } from './components/OrbCanvas';
import { PuzzleHud } from './components/PuzzleHud';
import { RadialNavMenu } from './components/RadialNavMenu';
import type { OrbStageController } from './scene/OrbStageController';
import type {
  NavCategoryId,
  PuzzleProgressSnapshot,
  UniverseState,
} from './types/orb';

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
  const [activeCategoryId, setActiveCategoryId] =
    useState<NavCategoryId | null>(null);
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

  const handleSelectCategory = useCallback(
    (categoryId: NavCategoryId | null) => {
      setActiveCategoryId(categoryId);
      stageControllerRef.current?.setNavigationFocus(categoryId !== null);
    },
    [],
  );

  const handleReturnToDark = useCallback(() => {
    setActiveCategoryId(null);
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
        <RadialNavMenu
          activeCategoryId={activeCategoryId}
          onSelectCategory={handleSelectCategory}
          onReturnToDark={handleReturnToDark}
        />
      ) : null}
    </main>
  );
}

export default App;
