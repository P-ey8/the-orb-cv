import { useCallback, useRef, useState } from 'react';
import { OrbCanvas } from './components/OrbCanvas';
import { PuzzleHud } from './components/PuzzleHud';
import { RadialNavMenu } from './components/RadialNavMenu';
import { CV_DATA } from './data/cvData';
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
  const [activeSubcategoryId, setActiveSubcategoryId] = useState<string | null>(
    null,
  );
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
      setActiveSubcategoryId(
        categoryId ? (CV_DATA[categoryId].items[0]?.id ?? null) : null,
      );
      stageControllerRef.current?.setNavigationFocus(categoryId !== null);
    },
    [],
  );

  const handleSelectSubcategory = useCallback((subcategoryId: string) => {
    setActiveSubcategoryId(subcategoryId);
  }, []);

  const handleReturnToDark = useCallback(() => {
    setActiveCategoryId(null);
    setActiveSubcategoryId(null);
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
          activeSubcategoryId={activeSubcategoryId}
          onSelectCategory={handleSelectCategory}
          onSelectSubcategory={handleSelectSubcategory}
          onReturnToDark={handleReturnToDark}
        />
      ) : null}
    </main>
  );
}

export default App;
