import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { UI_COPY } from '../data/i18n';
import type { Locale } from '../types/orb';

export interface WelcomeTutorialProps {
  locale: Locale;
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
  locale,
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
  const copy = UI_COPY[locale].tutorial;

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

  const triggerVerb = isTouchDevice ? copy.step2VerbTouch : copy.step2VerbMouse;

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
            aria-label={copy.stepAria(step + 1, TOTAL_STEPS)}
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
            {copy.skip}
          </button>
        </div>

        <div className="welcome-tutorial__content">
          {step === 0 ? (
            <>
              <p className="welcome-tutorial__eyebrow">{copy.step0Eyebrow}</p>
              <h1
                id="welcome-tutorial-title"
                className="welcome-tutorial__title"
              >
                {copy.step0Title}
              </h1>
              <p className="welcome-tutorial__text">{copy.step0Text}</p>
            </>
          ) : step === 1 ? (
            <>
              <p className="welcome-tutorial__eyebrow">{copy.step1Eyebrow}</p>
              <h1
                id="welcome-tutorial-title"
                className="welcome-tutorial__title"
              >
                {copy.step1Title}
              </h1>
              <p className="welcome-tutorial__text">
                {copy.step1TextBeforeHighlight}
                <strong>{copy.step1Highlight}</strong>
                {copy.step1TextMiddle}
                <kbd>Tab</kbd> + <kbd>{copy.step1KeyEnter}</kbd>
                {copy.step1TextAfter}
              </p>
            </>
          ) : (
            <>
              <p className="welcome-tutorial__eyebrow">{copy.step2Eyebrow}</p>
              <h1
                id="welcome-tutorial-title"
                className="welcome-tutorial__title"
              >
                {copy.step2Title}
              </h1>
              <p className="welcome-tutorial__text">
                {triggerVerb}
                {copy.step2TextBeforeHighlight}
                <strong>{copy.step2Highlight}</strong>
                {copy.step2TextAfter}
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
              {copy.back}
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
                ? copy.step0Cta
                : step === 1
                  ? copy.step1Cta
                  : copy.step2Cta}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
