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
 * Identifiants ordonnés des 9 symboles (Parties 1 à 9 de JoJo's Bizarre Adventure).
 */
export type SymbolOrder = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
