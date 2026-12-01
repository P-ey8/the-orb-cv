import { useCallback, useEffect, useRef, useState } from 'react';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { OrbCanvas } from './components/OrbCanvas';
import { PrintableCv } from './components/PrintableCv';
import { PuzzleHud } from './components/PuzzleHud';
import { RadialNavMenu } from './components/RadialNavMenu';
import { WelcomeTutorial } from './components/WelcomeTutorial';
import { getCvDocument } from './data/cvData';
import { detectInitialLocale, persistLocale, UI_COPY } from './data/i18n';
import type { OrbStageController } from './scene/OrbStageController';
import type {
  Locale,
  NavCategoryId,
  PdfVariant,
  PuzzleProgressSnapshot,
  UniverseState,
  UnlockMode,
  UnlockedTheme,
} from './types/orb';

interface PrintModeParams {
  variant: PdfVariant;
  locale: Locale;
}

function resolvePrintMode(): PrintModeParams | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const params = new URLSearchParams(window.location.search);
  if (params.get('print') !== 'cv') {
    return null;
  }
  const variant: PdfVariant =
    params.get('variant') === 'jojo' ? 'jojo' : 'classic';
  const locale: Locale = params.get('lang') === 'en' ? 'en' : 'fr';
  return { variant, locale };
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
  const [printMode] = useState<PrintModeParams | null>(() =>
    resolvePrintMode(),
  );

  if (printMode !== null) {
    return (
      <PrintableCv variant={printMode.variant} locale={printMode.locale} />
    );
  }

  return <InteractiveOrbApp />;
}

function InteractiveOrbApp() {
  const stageControllerRef = useRef<OrbStageController | null>(null);
  const [locale, setLocale] = useState<Locale>(() => detectInitialLocale());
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

  const localeRef = useRef<Locale>(locale);
  useEffect(() => {
    localeRef.current = locale;
    document.documentElement.lang = locale;
  }, [locale]);

  const handleChangeLocale = useCallback((nextLocale: Locale) => {
    setLocale(nextLocale);
    persistLocale(nextLocale);
    setLiveAnnouncement(UI_COPY[nextLocale].announcements.localeSwitched);
  }, []);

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
    const announcements = UI_COPY[localeRef.current].announcements;
    if (mode === 'puzzle') {
      setIsJojoUnlocked(true);
      setActiveTheme('stand');
      setLiveAnnouncement(announcements.puzzleSolved);
    } else {
      setIsJojoUnlocked(false);
      setActiveTheme('solar');
      setLiveAnnouncement(announcements.directUnlocked);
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
      const announcements = UI_COPY[localeRef.current].announcements;
      setLiveAnnouncement(
        next === 'stand'
          ? announcements.standEnabled
          : announcements.solarEnabled,
      );
      return next;
    });
  }, []);

  const handleSelectCategory = useCallback(
    (categoryId: NavCategoryId | null) => {
      setActiveCategoryId(categoryId);
      const sections = getCvDocument(localeRef.current).sections;
      setActiveSubcategoryId(
        categoryId ? (sections[categoryId].items[0]?.id ?? null) : null,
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
    setLiveAnnouncement(UI_COPY[localeRef.current].announcements.returnedDark);
    stageControllerRef.current?.returnToDarkUniverse();
  }, []);

  const copy = UI_COPY[locale];

  return (
    <main className="orb-app" data-universe={universe} data-theme={activeTheme}>
      {universe === 'light' ? (
        <a
          className="skip-link"
          href={activeCategoryId ? '#cv-section-content' : '#cv-main-nav'}
        >
          {activeCategoryId ? copy.skipLinks.toSection : copy.skipLinks.toNav}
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
            locale={locale}
            snapshot={snapshot}
            highlightSolarShortcut={showTutorial && tutorialStep === 1}
            onDirectUnlock={handleDirectUnlock}
            onOpenTutorial={handleOpenTutorial}
          />
          {showTutorial ? (
            <WelcomeTutorial
              locale={locale}
              onClose={handleCloseTutorial}
              onStepChange={setTutorialStep}
            />
          ) : null}
        </>
      ) : null}

      {universe === 'light' ? (
        <RadialNavMenu
          locale={locale}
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

      <LanguageSwitcher locale={locale} onChange={handleChangeLocale} />
    </main>
  );
}

export default App;
