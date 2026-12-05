import { useEffect } from 'react';
import { getCvDocument } from '../data/cvData';
import { UI_COPY } from '../data/i18n';
import type { Locale, PdfVariant } from '../types/orb';
import '../styles/print-cv.css';
import { PrintableCvClassic } from './PrintableCvClassic';
import { PrintableCvJojo } from './PrintableCvJojo';

export interface PrintableCvProps {
  variant: PdfVariant;
  locale: Locale;
}

/**
 * Routeur de gabarit HTML/CSS A4 bilingue utilisé par Playwright pour générer
 * les 4 CV PDF (`FR`/`EN` × `classic`/`jojo`) à partir de `src/data/cvData.json`.
 */
export function PrintableCv({ variant, locale }: PrintableCvProps) {
  const doc = getCvDocument(locale);
  const copy = UI_COPY[locale].printCv;

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.classList.add('is-print-cv');
    document.documentElement.dataset.printVariant = variant;
    document.title =
      variant === 'jojo'
        ? `${doc.identity.fullName} — ${copy.titleSuffixStand}`
        : `${doc.identity.fullName} — ${copy.titleSuffixClassic}`;

    return () => {
      document.documentElement.classList.remove('is-print-cv');
      delete document.documentElement.dataset.printVariant;
    };
  }, [variant, locale, doc.identity.fullName, copy]);

  if (variant === 'classic') {
    return <PrintableCvClassic locale={locale} />;
  }

  return <PrintableCvJojo locale={locale} />;
}
