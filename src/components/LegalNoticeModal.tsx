import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { UI_COPY } from '../data/i18n';
import type { Locale } from '../types/orb';

export interface LegalNoticeModalProps {
  locale: Locale;
  onClose: () => void;
}

/**
 * Modale complète de mentions légales conforme LCEN / RGPD (FR & EN)
 * pour un site CV 100 % statique hébergé sur GitHub Pages.
 */
export function LegalNoticeModal({ locale, onClose }: LegalNoticeModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const copy = UI_COPY[locale].legalModal;

  useEffect(() => {
    closeBtnRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [onClose]);

  const modalContent = (
    <div
      className="legal-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="legal-modal__dialog">
        <header className="legal-modal__header">
          <div>
            <p className="legal-modal__eyebrow">{copy.eyebrow}</p>
            <h2 id="legal-modal-title" className="legal-modal__title">
              {copy.title}
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="legal-modal__close"
            aria-label={copy.closeAria}
            onClick={onClose}
          >
            {copy.close}
          </button>
        </header>

        <div className="legal-modal__body" tabIndex={0}>
          {copy.sections.map((section) => (
            <section key={section.heading} className="legal-modal__section">
              <h3>{section.heading}</h3>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </section>
          ))}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
