import { UI_COPY } from '../data/i18n';
import type { Locale } from '../types/orb';

export interface LanguageSwitcherProps {
  locale: Locale;
  onChange: (locale: Locale) => void;
}

/**
 * Sélecteur minimaliste FR | EN positionné en haut à droite,
 * harmonisé avec les 3 ambiances (Sombre, Solaire, Aura Stand).
 */
export function LanguageSwitcher({ locale, onChange }: LanguageSwitcherProps) {
  const copy = UI_COPY[locale].languageSwitcher;

  return (
    <div className="lang-switcher" role="group" aria-label={copy.groupLabel}>
      <button
        type="button"
        className={`lang-switcher__btn${locale === 'fr' ? ' is-active' : ''}`}
        aria-pressed={locale === 'fr'}
        aria-label={copy.switchToFr}
        onClick={() => {
          if (locale !== 'fr') {
            onChange('fr');
          }
        }}
      >
        FR
      </button>
      <span className="lang-switcher__sep" aria-hidden="true">
        /
      </span>
      <button
        type="button"
        className={`lang-switcher__btn${locale === 'en' ? ' is-active' : ''}`}
        aria-pressed={locale === 'en'}
        aria-label={copy.switchToEn}
        onClick={() => {
          if (locale !== 'en') {
            onChange('en');
          }
        }}
      >
        EN
      </button>
    </div>
  );
}
