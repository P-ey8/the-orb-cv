import type {
  CvDataDocument,
  Locale,
  LocalizedCvDataDocument,
  PdfVariant,
} from '../types/orb';
import rawCvData from './cvData.json';

const localizedDocument = rawCvData as LocalizedCvDataDocument;

/**
 * Retourne l'ensemble des données structurées (identité, Stand Stats et 7 sections)
 * pour la langue active (`fr` ou `en`).
 */
export function getCvDocument(locale: Locale): CvDataDocument {
  return localizedDocument[locale];
}

export interface PdfDownloadDescriptor {
  href: string;
  filename: string;
  variant: PdfVariant;
  locale: Locale;
}

/**
 * Résout l'URL publique et le nom de fichier du CV PDF correspondant
 * à la variante active (`classic` | `jojo`) et à la langue active (`fr` | `en`).
 */
export function getPdfDownloadDescriptor(
  variant: PdfVariant,
  locale: Locale,
): PdfDownloadDescriptor {
  const langSuffix = locale.toUpperCase();
  const filename =
    variant === 'jojo'
      ? `CV_Pierre_EYSSERIC_JOJO_${langSuffix}.pdf`
      : `CV_Pierre_EYSSERIC_${langSuffix}.pdf`;
  const baseUrl = import.meta.env.BASE_URL;
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;

  return {
    href: `${normalizedBase}${filename}`,
    filename,
    variant,
    locale,
  };
}
