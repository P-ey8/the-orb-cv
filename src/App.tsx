import { useCallback, useRef, useState } from 'react';
import { OrbCanvas } from './components/OrbCanvas';
import { PrintableCv } from './components/PrintableCv';
import { PuzzleHud } from './components/PuzzleHud';
import { RadialNavMenu } from './components/RadialNavMenu';
import { WelcomeTutorial } from './components/WelcomeTutorial';
import { CV_DATA } from './data/cvData';
import type { OrbStageController } from './scene/OrbStageController';
import type {
  NavCategoryId,
  PdfVariant,
  PuzzleProgressSnapshot,
  UniverseState,
  UnlockMode,
  UnlockedTheme,
} from './types/orb';

function resolvePrintMode(): PdfVariant | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const params = new URLSearchParams(window.location.search);
  if (params.get('print') !== 'cv') {
    return null;
  }
  return params.get('variant') === 'jojo' ? 'jojo' : 'classic';
}

const ONBOARDING_STORAGE_KEY = 'the-orb-onboarding-seen';

function hasSeenOnboarding(): boolean {
  if (typeof window === 'undefined') {
    return true;
  }
  try {
    return window.localStorage.getItem(ONBOARDING_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function markOnboardingSeen(): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(ONBOARDING_STORAGE_KEY, 'true');
  } catch {
    // Stockage local indisponible (mode privé restrictif)
  }
}

const INITIAL_SNAPSHOT: PuzzleProgressSnapshot = {
  orbitState: 'hidden',
  validatedCount: 0,
  errorCount: 0,
  hoveredSymbol: null,
  solved: false,
};

export function App() {
  const [printVariant] = useState<PdfVariant | null>(() => resolvePrintMode());

  if (printVariant !== null) {
    return <PrintableCv variant={printVariant} />;
  }

  return <InteractiveOrbApp />;
}

function InteractiveOrbApp() {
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
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>('');
  const [showTutorial, setShowTutorial] = useState<boolean>(
    () => !hasSeenOnboarding(),
  );
  const [tutorialStep, setTutorialStep] = useState<number>(0);

  const handleCloseTutorial = useCallback(() => {
    markOnboardingSeen();
    setShowTutorial(false);
    setTutorialStep(0);
  }, []);

  const handleOpenTutorial = useCallback(() => {
    setTutorialStep(0);
    setShowTutorial(true);
  }, []);

  const handleControllerReady = useCallback(
    (controller: OrbStageController | null) => {
      stageControllerRef.current = controller;
    },
    [],
  );

  const handlePuzzleSolved = useCallback((mode: UnlockMode) => {
    markOnboardingSeen();
    setShowTutorial(false);
    setTutorialStep(0);
    if (mode === 'puzzle') {
      setIsJojoUnlocked(true);
      setActiveTheme('stand');
      setLiveAnnouncement(
        'Énigme résolue. Mode Stand débloqué. Navigation principale du CV disponible.',
      );
    } else {
      setIsJojoUnlocked(false);
      setActiveTheme('solar');
      setLiveAnnouncement(
        'Univers lumineux ouvert. Navigation principale du CV disponible.',
      );
    }
  }, []);

  const handleDirectUnlock = useCallback(() => {
    markOnboardingSeen();
    setShowTutorial(false);
    setTutorialStep(0);
    stageControllerRef.current?.triggerDirectUnlock();
  }, []);

  const handleToggleTheme = useCallback(() => {
    setActiveTheme((prev) => {
      const next: UnlockedTheme = prev === 'stand' ? 'solar' : 'stand';
      stageControllerRef.current?.setUnlockedTheme(next);
      setLiveAnnouncement(
        next === 'stand' ? 'Thème Aura Stand activé.' : 'Thème Solaire activé.',
      );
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
    setLiveAnnouncement("Retour à l'univers sombre.");
    stageControllerRef.current?.returnToDarkUniverse();
  }, []);

  return (
    <main className="orb-app" data-universe={universe} data-theme={activeTheme}>
      {universe === 'light' ? (
        <a
          className="skip-link"
          href={activeCategoryId ? '#cv-section-content' : '#cv-main-nav'}
        >
          {activeCategoryId
            ? 'Aller au contenu de la section active'
            : 'Aller à la navigation principale du CV'}
        </a>
      ) : null}

      <p
        className="sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {liveAnnouncement}
      </p>

      <OrbCanvas
        onControllerReady={handleControllerReady}
        onSnapshotChange={setSnapshot}
        onPuzzleSolved={handlePuzzleSolved}
        onUniverseStateChange={setUniverse}
      />

      {universe === 'dark' ? (
        <>
          <PuzzleHud
            snapshot={snapshot}
            highlightSolarShortcut={showTutorial && tutorialStep === 1}
            onDirectUnlock={handleDirectUnlock}
            onOpenTutorial={handleOpenTutorial}
          />
          {showTutorial ? (
            <WelcomeTutorial
              onClose={handleCloseTutorial}
              onStepChange={setTutorialStep}
            />
          ) : null}
        </>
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
