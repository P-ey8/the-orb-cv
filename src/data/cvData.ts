import type {
  CvSectionCollection,
  NavCategoryId,
  StandStatAxis,
} from '../types/orb';

/**
 * 6 axes placeholders pour le diagramme radar hexagonal « Stand Stats »
 * débloqué dans la section Compétences après résolution de l'énigme JoJo.
 * Les valeurs définitives seront renseignées en Phase 12.
 */
export const STAND_STATS_DATA: readonly StandStatAxis[] = [
  { id: 'network-defense', label: '[Défense Réseau]', rank: 'A', value: 0.94 },
  { id: 'soc-detection', label: '[Détection SOC]', rank: 'B', value: 0.8 },
  { id: 'administration', label: '[Administration]', rank: 'A', value: 0.9 },
  { id: 'automation', label: '[Automatisation]', rank: 'B', value: 0.76 },
  { id: 'analysis', label: '[Analyse]', rank: 'A', value: 0.92 },
  { id: 'resilience', label: '[Résilience]', rank: 'B', value: 0.82 },
] as const;

/**
 * Données structurées des sous-catégories et gabarits du CV.
 * Phase 8 : exclusivement des libellés placeholders prêts pour les gabarits.
 * Les données réelles seront injectées en Phase 12.
 */
export const CV_DATA: Record<NavCategoryId, CvSectionCollection> = {
  profil: {
    categoryId: 'profil',
    sectionKind: 'profile',
    intro: '[Introduction placeholder de la section Profil]',
    items: [
      {
        id: 'profil-synthese',
        title: '[Synthèse du profil]',
        subtitle: '[Titre professionnel placeholder]',
        badge: '[Disponibilité placeholder]',
        summary:
          '[Texte de présentation placeholder décrivant le positionnement technique, la rigueur méthodologique et le sens du détail.]',
        highlights: ['[Axe fort placeholder 1]', '[Axe fort placeholder 2]'],
        tags: ['[Mot-clé 1]', '[Mot-clé 2]', '[Mot-clé 3]'],
      },
      {
        id: 'profil-objectifs',
        title: '[Objectifs & perspectives]',
        subtitle: '[Cap professionnel placeholder]',
        badge: '[Horizon placeholder]',
        summary:
          "[Texte placeholder précisant les objectifs d'évolution et les domaines techniques visés.]",
        highlights: ['[Point clé placeholder A]', '[Point clé placeholder B]'],
      },
    ],
  },
  experiences: {
    categoryId: 'experiences',
    sectionKind: 'experience',
    intro: '[Introduction placeholder des expériences professionnelles]',
    items: [
      {
        id: 'exp-poste-1',
        title: '[Poste 1 — Intitulé placeholder]',
        subtitle: '[Organisation A]',
        badge: '[Type de contrat]',
        period: '[MM/AAAA — MM/AAAA]',
        location: '[Ville]',
        summary:
          '[Description placeholder des responsabilités principales et de l’environnement technique.]',
        highlights: [
          '[Mission réalisée placeholder 1]',
          '[Mission réalisée placeholder 2]',
          '[Impact mesurable placeholder 3]',
        ],
        tags: ['[Techno A]', '[Techno B]', '[Méthode C]'],
      },
      {
        id: 'exp-poste-2',
        title: '[Poste 2 — Intitulé placeholder]',
        subtitle: '[Organisation B]',
        badge: '[Type de contrat]',
        period: '[MM/AAAA — MM/AAAA]',
        location: '[Ville]',
        summary:
          '[Description placeholder d’une seconde expérience structurée dans les données.]',
        highlights: [
          '[Réalisation clé placeholder 1]',
          '[Réalisation clé placeholder 2]',
        ],
        tags: ['[Techno C]', '[Techno D]'],
      },
    ],
  },
  formations: {
    categoryId: 'formations',
    sectionKind: 'education',
    intro: '[Introduction placeholder du parcours de formation]',
    items: [
      {
        id: 'form-diplome-1',
        title: '[Formation 1 — Diplôme placeholder]',
        subtitle: '[Établissement placeholder]',
        badge: '[Niveau Bac+X]',
        period: '[AAAA — AAAA]',
        location: '[Ville]',
        summary:
          '[Résumé placeholder des enseignements fondamentaux et spécialisations.]',
        highlights: [
          '[Module principal placeholder A]',
          '[Projet tuteuré placeholder B]',
        ],
        tags: ['[Matière 1]', '[Matière 2]'],
      },
      {
        id: 'form-diplome-2',
        title: '[Formation 2 — Poursuite d’études]',
        subtitle: '[Orientation placeholder]',
        badge: '[Objectif Bac+5]',
        period: '[À venir]',
        summary:
          '[Description placeholder du projet de spécialisation académique.]',
        tags: ['[Spécialité placeholder]'],
      },
    ],
  },
  projets: {
    categoryId: 'projets',
    sectionKind: 'project',
    intro: '[Introduction placeholder des projets techniques]',
    items: [
      {
        id: 'projet-a',
        title: '[Projet A — Nom placeholder]',
        subtitle: '[Catégorie technique A]',
        badge: '[Statut placeholder]',
        period: '[AAAA]',
        summary:
          '[Présentation placeholder du contexte, de l’architecture et des résultats obtenus.]',
        highlights: ['[Livrable placeholder A1]', '[Livrable placeholder A2]'],
        tags: ['[Stack 1]', '[Stack 2]'],
        links: [{ label: '[Voir la fiche / dépôt]', href: '#projet-a' }],
      },
      {
        id: 'projet-b',
        title: '[Projet B — Nom placeholder]',
        subtitle: '[Catégorie technique B]',
        badge: '[Statut placeholder]',
        period: '[AAAA]',
        summary:
          '[Présentation placeholder d’un deuxième projet technique ou laboratoire.]',
        tags: ['[Stack 3]', '[Stack 4]'],
      },
      {
        id: 'projet-c',
        title: '[Projet C — Nom placeholder]',
        subtitle: '[Catégorie technique C]',
        badge: '[Statut placeholder]',
        period: '[AAAA]',
        summary:
          '[Présentation placeholder d’un troisième projet démontrant la mise à jour automatique du sous-menu.]',
      },
    ],
  },
  competences: {
    categoryId: 'competences',
    sectionKind: 'skill',
    intro: '[Introduction placeholder des domaines de compétences]',
    items: [
      {
        id: 'comp-domaine-1',
        title: '[Domaine 1 — Intitulé placeholder]',
        subtitle: '[Pôle technique A]',
        summary:
          '[Synthèse placeholder des compétences opérationnelles du premier pôle.]',
        skills: [
          { name: '[Compétence A1]', level: '[Maîtrise]' },
          { name: '[Compétence A2]', level: '[Avancé]' },
          { name: '[Compétence A3]', level: '[Intermédiaire]' },
          { name: '[Compétence A4]', level: '[Pratique]' },
        ],
      },
      {
        id: 'comp-domaine-2',
        title: '[Domaine 2 — Intitulé placeholder]',
        subtitle: '[Pôle technique B]',
        summary:
          '[Synthèse placeholder des compétences opérationnelles du second pôle.]',
        skills: [
          { name: '[Compétence B1]', level: '[Avancé]' },
          { name: '[Compétence B2]', level: '[Pratique]' },
          { name: '[Compétence B3]', level: '[Intermédiaire]' },
        ],
      },
      {
        id: 'comp-domaine-3',
        title: '[Domaine 3 — Intitulé placeholder]',
        subtitle: '[Pôle technique C]',
        summary:
          '[Synthèse placeholder des outils, méthodes et environnements maîtrisés.]',
        skills: [
          { name: '[Outil C1]', level: '[Quotidien]' },
          { name: '[Outil C2]', level: '[Pratique]' },
        ],
      },
    ],
  },
  certifications: {
    categoryId: 'certifications',
    sectionKind: 'certification',
    intro: '[Introduction placeholder des certifications]',
    items: [
      {
        id: 'cert-1',
        title: '[Certification 1 — Libellé placeholder]',
        subtitle: '[Organisme émetteur A]',
        badge: '[Statut : Obtenue / En cours]',
        period: '[AAAA]',
        summary:
          '[Description placeholder du périmètre technique validé par la certification.]',
        tags: ['[Domaine certifié A]', '[Domaine certifié B]'],
      },
      {
        id: 'cert-2',
        title: '[Certification 2 — Libellé placeholder]',
        subtitle: '[Organisme émetteur B]',
        badge: '[Statut : Placeholder]',
        period: '[AAAA]',
        summary:
          '[Description placeholder d’une seconde certification ou accréditation.]',
      },
    ],
  },
  contact: {
    categoryId: 'contact',
    sectionKind: 'contact',
    intro: '[Introduction placeholder des moyens de contact]',
    items: [
      {
        id: 'contact-liens',
        title: '[Coordonnées & Liens]',
        subtitle: '[Canaux directs placeholder]',
        summary:
          '[Emplacement placeholder pour l’adresse e-mail professionnelle et les profils externes.]',
        links: [
          { label: '[E-mail placeholder]', href: '#contact-email' },
          { label: '[Profil LinkedIn placeholder]', href: '#contact-linkedin' },
          { label: '[Profil GitHub placeholder]', href: '#contact-github' },
        ],
      },
      {
        id: 'contact-cv-pdf',
        title: '[Document CV & Mentions]',
        subtitle: '[Format PDF · Informations légales]',
        summary:
          '[Emplacement placeholder pour le téléchargement du CV PDF et l’accès aux mentions légales.]',
        links: [
          {
            label: '[Télécharger le CV (PDF placeholder)]',
            href: '#cv-pdf-placeholder',
            isDownload: true,
          },
        ],
      },
    ],
  },
};
