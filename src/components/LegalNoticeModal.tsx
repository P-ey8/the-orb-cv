import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

export interface LegalNoticeModalProps {
  onClose: () => void;
}

/**
 * Modale complète de mentions légales conforme LCEN / RGPD
 * pour un site CV 100 % statique hébergé sur GitHub Pages.
 */
export function LegalNoticeModal({ onClose }: LegalNoticeModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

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
            <p className="legal-modal__eyebrow">Informations réglementaires</p>
            <h2 id="legal-modal-title" className="legal-modal__title">
              Mentions légales
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="legal-modal__close"
            aria-label="Fermer les mentions légales"
            onClick={onClose}
          >
            Fermer ✕
          </button>
        </header>

        <div className="legal-modal__body" tabIndex={0}>
          <section className="legal-modal__section">
            <h3>1. Éditeur du site</h3>
            <p>
              Ce site web (<strong>THE ORB</strong>) est un curriculum vitae
              interactif personnel et non commercial édité par{' '}
              <strong>Pierre Eysseric</strong>. Pour toute demande, vous pouvez
              utiliser les moyens de contact indiqués dans la rubrique{' '}
              <em>Contact</em>.
            </p>
          </section>

          <section className="legal-modal__section">
            <h3>2. Hébergement</h3>
            <p>
              Ce site statique est hébergé gratuitement par{' '}
              <strong>GitHub Pages</strong>, un service fourni par{' '}
              <strong>GitHub, Inc.</strong>, 88 Colin P. Kelly Jr. Street, San
              Francisco, CA 94107, États-Unis (
              <a
                href="https://pages.github.com"
                target="_blank"
                rel="noopener noreferrer"
              >
                pages.github.com
              </a>
              ).
            </p>
          </section>

          <section className="legal-modal__section">
            <h3>3. Données personnelles &amp; cookies (RGPD)</h3>
            <p>
              Ce site est entièrement statique : il ne dispose d&apos;aucune
              base de données, n&apos;utilise aucun formulaire serveur, ne
              dépose aucun cookie publicitaire ni traceur analytique et ne
              collecte aucune donnée personnelle.
            </p>
            <p>
              Seule une clé technique locale (<code>localStorage</code>) est
              enregistrée dans votre navigateur afin de mémoriser l&apos;état du
              guide d&apos;accueil. Cette information reste strictement sur
              votre appareil et peut être supprimée à tout moment depuis les
              paramètres de votre navigateur.
            </p>
          </section>

          <section className="legal-modal__section">
            <h3>4. Propriété intellectuelle</h3>
            <p>
              Le code source, la mise en scène 3D, les shaders et les textes de
              présentation de ce CV sont la propriété de Pierre Eysseric, sauf
              mention contraire. Les clins d&apos;œil culturels intégrés à
              l&apos;énigme d&apos;entrée constituent un hommage strictement non
              commercial ; les œuvres et marques associées demeurent la
              propriété exclusive de leurs ayants droit respectifs.
            </p>
          </section>

          <section className="legal-modal__section">
            <h3>5. Liens externes</h3>
            <p>
              Les liens hypertextes présents dans le CV redirigent vers des
              plateformes tierces (GitHub, LinkedIn, etc.). L&apos;éditeur
              n&apos;exerce aucun contrôle sur ces sites externes et décline
              toute responsabilité quant à leur contenu.
            </p>
          </section>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
