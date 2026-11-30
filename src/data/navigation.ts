import type { NavCategoryDefinition } from '../types/orb';

/**
 * Référentiel isolé des 7 catégories principales du CV.
 * Les angles forment une symétrie miroir exacte autour de l'axe vertical
 * (Profil à 12h, puis 3 paires parfaitement symétriques gauche/droite).
 */
export const NAV_CATEGORIES: readonly NavCategoryDefinition[] = [
  {
    id: 'profil',
    label: 'Profil',
    shortDescription: 'Identité, approche et synthèse du parcours.',
    angleDeg: -90,
  },
  {
    id: 'experiences',
    label: 'Expériences',
    shortDescription: 'Missions, postes occupés et responsabilités.',
    angleDeg: -36,
  },
  {
    id: 'formations',
    label: 'Formations',
    shortDescription: 'Cursus académique et spécialisations.',
    angleDeg: 10,
  },
  {
    id: 'projets',
    label: 'Projets',
    shortDescription: 'Réalisations techniques et expérimentations.',
    angleDeg: 58,
  },
  {
    id: 'competences',
    label: 'Compétences',
    shortDescription: 'Savoir-faire réseaux, systèmes et sécurité.',
    angleDeg: 122,
  },
  {
    id: 'certifications',
    label: 'Certifications',
    shortDescription: 'Accréditations et validations techniques.',
    angleDeg: 170,
  },
  {
    id: 'contact',
    label: 'Contact',
    shortDescription: 'Coordonnées, liens et téléchargement du CV.',
    angleDeg: 216,
  },
] as const;
