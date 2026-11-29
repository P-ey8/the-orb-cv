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
  UnlockMode,
  UnlockedTheme,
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
  const [isJojoUnlocked, setIsJojoUnlocked] = useState(false);
  const [activeTheme, setActiveTheme] = useState<UnlockedTheme>('solar');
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

  const handlePuzzleSolved = useCallback((mode: UnlockMode) => {
    if (mode === 'puzzle') {
      setIsJojoUnlocked(true);
      setActiveTheme('stand');
    } else {
      setIsJojoUnlocked(false);
      setActiveTheme('solar');
    }
  }, []);

  const handleDirectUnlock = useCallback(() => {
    stageControllerRef.current?.triggerDirectUnlock();
  }, []);

  const handleToggleTheme = useCallback(() => {
    setActiveTheme((prev) => {
      const next: UnlockedTheme = prev === 'stand' ? 'solar' : 'stand';
      stageControllerRef.current?.setUnlockedTheme(next);
      return next;
    });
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
    <main className="orb-app" data-universe={universe} data-theme={activeTheme}>
      <OrbCanvas
        onControllerReady={handleControllerReady}
        onSnapshotChange={setSnapshot}
        onPuzzleSolved={handlePuzzleSolved}
        onUniverseStateChange={setUniverse}
      />

      {universe === 'dark' ? (
        <PuzzleHud snapshot={snapshot} onDirectUnlock={handleDirectUnlock} />
      ) : null}

      {universe === 'light' ? (
        <RadialNavMenu
          activeCategoryId={activeCategoryId}
          activeSubcategoryId={activeSubcategoryId}
          isJojoUnlocked={isJojoUnlocked}
          activeTheme={activeTheme}
          onSelectCategory={handleSelectCategory}
          onSelectSubcategory={handleSelectSubcategory}
          onToggleTheme={handleToggleTheme}
          onReturnToDark={handleReturnToDark}
        />
      ) : null}
    </main>
  );
}

export default App;
