/**
 * État global de l'expérience visuelle THE ORB.
 * - 'dark' : univers d'accueil sombre avant déverrouillage
 * - 'transitioning' : transformation lumineuse en cours
 * - 'light' : univers lumineux déverrouillé affichant la navigation du CV
 */
export type UniverseState = 'dark' | 'transitioning' | 'light';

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
