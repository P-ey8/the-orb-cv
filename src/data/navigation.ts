import type { NavCategoryDefinition } from '../types/orb';

/**
 * Référentiel isolé des 7 catégories principales du CV.
 * Les angles répartissent harmonieusement les entrées autour de la sphère lumineuse.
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
    angleDeg: -38.6,
  },
  {
    id: 'formations',
    label: 'Formations',
    shortDescription: 'Cursus académique et spécialisations.',
    angleDeg: 12.9,
  },
  {
    id: 'projets',
    label: 'Projets',
    shortDescription: 'Réalisations techniques et expérimentations.',
    angleDeg: 64.3,
  },
  {
    id: 'competences',
    label: 'Compétences',
    shortDescription: 'Savoir-faire réseaux, systèmes et sécurité.',
    angleDeg: 115.7,
  },
  {
    id: 'certifications',
    label: 'Certifications',
    shortDescription: 'Accréditations et validations techniques.',
    angleDeg: 167.1,
  },
  {
    id: 'contact',
    label: 'Contact',
    shortDescription: 'Coordonnées, liens et téléchargement du CV.',
    angleDeg: 218.6,
  },
] as const;
