import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';

export interface WelcomeTutorialProps {
  onClose: () => void;
  onStepChange?: (stepIndex: number) => void;
}

const TOTAL_STEPS = 3;

/**
 * Accueil et mini-tutoriel en 3 étapes affiché à la première visite sur l'écran sombre :
 * - présentation de Pierre Eysseric,
 * - explication du chemin direct (sphère lumineuse / clavier),
 * - invitation mystérieuse vers l'énigme des 9 symboles (sans dévoiler la référence).
 */
export function WelcomeTutorial({
  onClose,
  onStepChange,
}: WelcomeTutorialProps) {
  const [step, setStep] = useState(0);
  const [isTouchDevice] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(pointer: coarse)').matches
      : false,
  );
  const cardRef = useRef<HTMLDivElement | null>(null);
  const primaryBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    onStepChange?.(step);
  }, [step, onStepChange]);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) {
      return;
    }

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    const tween = gsap.fromTo(
      card,
      {
        opacity: 0,
        y: reducedMotion ? 0 : 14,
        scale: reducedMotion ? 1 : 0.97,
      },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: reducedMotion ? 0.16 : 0.48,
        ease: 'power3.out',
        clearProps: 'transform',
      },
    );

    primaryBtnRef.current?.focus();

    return () => {
      tween.kill();
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      } else if (event.key === 'ArrowRight') {
        setStep((prev) => Math.min(prev + 1, TOTAL_STEPS - 1));
      } else if (event.key === 'ArrowLeft') {
        setStep((prev) => Math.max(prev - 1, 0));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const handleNext = (): void => {
    if (step < TOTAL_STEPS - 1) {
      setStep((prev) => prev + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = (): void => {
    setStep((prev) => Math.max(prev - 1, 0));
  };

  const triggerVerb = isTouchDevice ? 'Un double-tap' : 'Un double-clic';

  return (
    <div
      className="welcome-tutorial"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-tutorial-title"
    >
      <div ref={cardRef} className="welcome-tutorial__card">
        <div className="welcome-tutorial__top">
          <div
            className="welcome-tutorial__dots"
            aria-label={`Étape ${String(step + 1)} sur ${String(TOTAL_STEPS)}`}
          >
            {[0, 1, 2].map((index) => (
              <span
                key={index}
                className={`welcome-tutorial__dot${
                  index === step ? ' is-active' : ''
                }${index < step ? ' is-done' : ''}`}
                aria-hidden="true"
              />
            ))}
          </div>

          <button
            type="button"
            className="welcome-tutorial__skip"
            onClick={onClose}
          >
            Passer
          </button>
        </div>

        <div className="welcome-tutorial__content">
          {step === 0 ? (
            <>
              <p className="welcome-tutorial__eyebrow">Bienvenue · THE ORB</p>
              <h1
                id="welcome-tutorial-title"
                className="welcome-tutorial__title"
              >
                Bonjour, je m&apos;appelle Pierre Eysseric, et bienvenue sur mon
                CV.
              </h1>
              <p className="welcome-tutorial__text">
                Deux chemins s&apos;offrent à vous pour découvrir mon parcours :
                un accès immédiat, ou un passage plus mystérieux.
              </p>
            </>
          ) : step === 1 ? (
            <>
              <p className="welcome-tutorial__eyebrow">01 · Le chemin direct</p>
              <h1
                id="welcome-tutorial-title"
                className="welcome-tutorial__title"
              >
                Accéder rapidement au CV
              </h1>
              <p className="welcome-tutorial__text">
                À tout moment, cliquez sur la{' '}
                <strong>sphère lumineuse en bas à droite</strong> — ou appuyez
                sur <kbd>Tab</kbd> puis <kbd>Entrée</kbd> au clavier — pour
                ouvrir directement l&apos;ensemble du CV.
              </p>
            </>
          ) : (
            <>
              <p className="welcome-tutorial__eyebrow">02 · Le chemin caché</p>
              <h1
                id="welcome-tutorial-title"
                className="welcome-tutorial__title"
              >
                Une énigme pour les connaisseurs
              </h1>
              <p className="welcome-tutorial__text">
                {triggerVerb} sur la sphère centrale révèle{' '}
                <strong>9 symboles gravés</strong>. Si vous reconnaissez leur
                origine, reliez-les dans le bon ordre pour éveiller un accès
                secret…
              </p>
            </>
          )}
        </div>

        <div className="welcome-tutorial__actions">
          {step > 0 ? (
            <button
              type="button"
              className="welcome-tutorial__secondary"
              onClick={handlePrev}
            >
              ← Retour
            </button>
          ) : (
            <span />
          )}

          <div className="welcome-tutorial__primary-group">
            <button
              ref={primaryBtnRef}
              type="button"
              className="welcome-tutorial__primary"
              onClick={handleNext}
            >
              {step === 0
                ? 'Découvrir →'
                : step === 1
                  ? 'Suivant →'
                  : 'Explorer la sphère'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
