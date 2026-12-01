import type {
  CvDataDocument,
  CvIdentityMetadata,
  CvSectionCollection,
  NavCategoryId,
  PdfVariant,
  StandStatAxis,
} from '../types/orb';
import rawCvData from './cvData.json';

const typedDocument = rawCvData as CvDataDocument;

/**
 * Coordonnées et identité d'en-tête utilisées notamment sur la version PDF A4.
 */
export const CV_IDENTITY: CvIdentityMetadata = typedDocument.identity;

/**
 * 6 axes du diagramme radar hexagonal « Stand Stats »
 * débloqué dans la section Compétences après résolution de l'énigme.
 */
export const STAND_STATS_DATA: readonly StandStatAxis[] =
  typedDocument.standStats;

/**
 * Données structurées des 7 catégories du CV, centralisées dans `src/data/cvData.json`
 * pour faciliter les éditions directes sur GitHub et la génération automatique du PDF.
 */
export const CV_DATA: Record<NavCategoryId, CvSectionCollection> =
  typedDocument.sections;

export interface PdfDownloadDescriptor {
  href: string;
  filename: string;
  variant: PdfVariant;
}

/**
 * Résout l'URL publique et le nom de fichier du CV PDF correspondant à la variante active.
 */
export function getPdfDownloadDescriptor(
  variant: PdfVariant,
): PdfDownloadDescriptor {
  const filename =
    variant === 'jojo'
      ? 'CV_Pierre_EYSSERIC_JOJO.pdf'
      : 'CV_Pierre_EYSSERIC.pdf';
  const baseUrl = import.meta.env.BASE_URL;
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;

  return {
    href: `${normalizedBase}${filename}`,
    filename,
    variant,
  };
}
