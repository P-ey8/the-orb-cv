import type { CvSectionCollection, NavCategoryId } from '../types/orb';

/**
 * Données structurées des sous-catégories et contenus du CV.
 * Phase 7 : uniquement des libellés placeholders pour valider l'architecture
 * dynamique. Les données réelles seront injectées en Phase 12.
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
        summary:
          '[Texte de présentation placeholder décrivant le positionnement technique et la démarche professionnelle.]',
        tags: ['[Mot-clé 1]', '[Mot-clé 2]', '[Mot-clé 3]'],
      },
      {
        id: 'profil-objectifs',
        title: '[Objectifs & perspectives]',
        subtitle: '[Cap professionnel placeholder]',
        summary:
          "[Texte placeholder précisant les objectifs d'évolution et les domaines d'intérêt.]",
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
        period: '[MM/AAAA — MM/AAAA]',
        location: '[Ville]',
        summary:
          '[Description placeholder des responsabilités principales et de l’environnement technique.]',
        highlights: [
          '[Mission réalisée placeholder 1]',
          '[Mission réalisée placeholder 2]',
        ],
        tags: ['[Techno A]', '[Techno B]'],
      },
      {
        id: 'exp-poste-2',
        title: '[Poste 2 — Intitulé placeholder]',
        subtitle: '[Organisation B]',
        period: '[MM/AAAA — MM/AAAA]',
        location: '[Ville]',
        summary:
          '[Description placeholder d’une seconde expérience structurée dans les données.]',
        highlights: ['[Réalisation clé placeholder]'],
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
        period: '[AAAA — AAAA]',
        location: '[Ville]',
        summary:
          '[Résumé placeholder des enseignements fondamentaux et spécialisations.]',
        tags: ['[Matière 1]', '[Matière 2]'],
      },
      {
        id: 'form-diplome-2',
        title: '[Formation 2 — Poursuite d’études]',
        subtitle: '[Orientation placeholder]',
        period: '[À venir]',
        summary:
          '[Description placeholder du projet de spécialisation académique.]',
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
        period: '[AAAA]',
        summary:
          '[Présentation placeholder du contexte, de l’architecture et des résultats obtenus.]',
        highlights: ['[Livrable placeholder A1]', '[Livrable placeholder A2]'],
        tags: ['[Stack 1]', '[Stack 2]'],
      },
      {
        id: 'projet-b',
        title: '[Projet B — Nom placeholder]',
        subtitle: '[Catégorie technique B]',
        period: '[AAAA]',
        summary:
          '[Présentation placeholder d’un deuxième projet technique ou laboratoire.]',
        tags: ['[Stack 3]', '[Stack 4]'],
      },
      {
        id: 'projet-c',
        title: '[Projet C — Nom placeholder]',
        subtitle: '[Catégorie technique C]',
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
        tags: ['[Compétence A1]', '[Compétence A2]', '[Compétence A3]'],
      },
      {
        id: 'comp-domaine-2',
        title: '[Domaine 2 — Intitulé placeholder]',
        subtitle: '[Pôle technique B]',
        summary:
          '[Synthèse placeholder des compétences opérationnelles du second pôle.]',
        tags: ['[Compétence B1]', '[Compétence B2]'],
      },
      {
        id: 'comp-domaine-3',
        title: '[Domaine 3 — Intitulé placeholder]',
        subtitle: '[Pôle technique C]',
        summary:
          '[Synthèse placeholder des outils, méthodes et environnements maîtrisés.]',
        tags: ['[Outil C1]', '[Outil C2]'],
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
        period: '[AAAA]',
        summary:
          '[Description placeholder du périmètre validé par la certification.]',
      },
      {
        id: 'cert-2',
        title: '[Certification 2 — Libellé placeholder]',
        subtitle: '[Organisme émetteur B]',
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
        highlights: [
          '[E-mail placeholder]',
          '[Profil professionnel placeholder]',
        ],
      },
      {
        id: 'contact-cv-pdf',
        title: '[Document CV téléchargeable]',
        subtitle: '[Format PDF]',
        summary:
          '[Emplacement placeholder pour le bouton de téléchargement du CV complet en PDF.]',
      },
    ],
  },
};
