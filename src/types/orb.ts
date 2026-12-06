/**
 * État global de l'expérience visuelle THE ORB.
 * - 'dark' : univers d'accueil sombre avant déverrouillage
 * - 'transitioning' : transformation lumineuse en cours
 * - 'light' : univers déverrouillé affichant la navigation du CV
 */
export type UniverseState = 'dark' | 'transitioning' | 'light';

/**
 * Mode par lequel le visiteur a déverrouillé l'univers principal.
 */
export type UnlockMode = 'puzzle' | 'direct';

/**
 * Thème visuel actif dans l'univers principal déverrouillé.
 */
export type UnlockedTheme = 'solar' | 'stand';

/**
 * Rangs inspirés des fiches de Stand (de E à A).
 */
export type StandStatRank = 'E' | 'D' | 'C' | 'B' | 'A';

/**
 * Axe du diagramme radar hexagonal « Stand Stats » (données isolées).
 */
export interface StandStatAxis {
  id: string;
  label: string;
  rank: StandStatRank;
  /** Valeur normalisée entre 0.2 (E) et 1.0 (A). */
  value: number;
}

/**
 * Identifiants des 7 catégories principales du CV.
 */
export type NavCategoryId =
  | 'profil'
  | 'experiences'
  | 'formations'
  | 'projets'
  | 'competences'
  | 'certifications'
  | 'contact';

/**
 * Définition d'une catégorie du menu principal rayonnant.
 */
export interface NavCategoryDefinition {
  id: NavCategoryId;
  label: string;
  shortDescription: string;
  angleDeg: number;
}

/**
 * Type de gabarit éditorial associé à une section du CV.
 */
export type CvSectionKind =
  | 'profile'
  | 'experience'
  | 'education'
  | 'project'
  | 'skill'
  | 'certification'
  | 'contact';

/**
 * Élément de compétence pour la grille dédiée (avec provenance optionnelle).
 */
export interface CvSkillItem {
  name: string;
  level: string;
  sources?: readonly string[];
  /**
   * Tags explicites pour le CV PDF A4 (optionnel).
   * S'il est omis, le PDF extrait automatiquement le contenu entre les dernières parenthèses `(...)` de `name`.
   */
  pdfTags?: readonly string[];
}

/**
 * Lien externe ou action associée à une entrée du CV.
 */
export interface CvActionLink {
  label: string;
  href: string;
  isDownload?: boolean;
}

/**
 * Langues supportées par l'interface, les données CV et l'export PDF.
 */
export type Locale = 'fr' | 'en';

/**
 * Variante visuelle du CV PDF généré au format A4.
 */
export type PdfVariant = 'classic' | 'jojo';

/**
 * Coordonnées d'en-tête utilisées pour le gabarit papier A4 du CV.
 */
export interface CvIdentityMetadata {
  fullName: string;
  headline: string;
  availability: string;
  location: string;
  email: string;
  links: readonly CvActionLink[];
}

/**
 * Entrée individuelle d'une sous-catégorie du CV (données structurées).
 */
export interface CvSubcategoryEntry {
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
  period?: string;
  location?: string;
  summary: string;
  highlights?: readonly string[];
  tags?: readonly string[];
  skills?: readonly CvSkillItem[];
  links?: readonly CvActionLink[];
  /** Permet d'exclure une entrée longue de la version papier A4 (true par défaut). */
  showInPdf?: boolean;
}

/**
 * Collection complète associée à une catégorie principale dans `cvData.json`.
 */
export interface CvSectionCollection {
  categoryId: NavCategoryId;
  sectionKind: CvSectionKind;
  intro: string;
  items: readonly CvSubcategoryEntry[];
}

/**
 * Structure d'un document CV pour une langue donnée.
 */
export interface CvDataDocument {
  identity: CvIdentityMetadata;
  standStats: readonly StandStatAxis[];
  sections: Record<NavCategoryId, CvSectionCollection>;
}

/**
 * Structure racine bilingue du fichier `src/data/cvData.json`.
 */
export type LocalizedCvDataDocument = Record<Locale, CvDataDocument>;

/**
 * Identifiants ordonnés des 9 symboles (Parties 1 à 9 de JoJo's Bizarre Adventure).
 */
export type SymbolOrder = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

/**
 * État du déploiement des 9 sphères satellites autour de la sphère centrale.
 */
export type SatelliteOrbitState =
  'hidden' | 'ejecting' | 'deployed' | 'retracting';

/**
 * Définition isolée d'un symbole JoJo associé à une sphère secondaire.
 */
export interface JojoSymbolDefinition {
  id: string;
  order: SymbolOrder;
  orbitSlot: number;
  symbolName: string;
  partTitle: string;
  svgMarkup: string;
}

/**
 * Instantané d'état de l'énigme d'accès exposé à l'interface React.
 */
export interface PuzzleProgressSnapshot {
  orbitState: SatelliteOrbitState;
  validatedCount: number;
  errorCount: number;
  hoveredSymbol: JojoSymbolDefinition | null;
  solved: boolean;
}
