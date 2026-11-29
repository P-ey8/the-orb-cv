# Phase 8 — Pages de contenu (Templates vides / Placeholders)

## 1. Objectif et besoin

Fournir un gabarit éditorial dédié, lisible et contrasté sur fond clair pour chacun des 7 types de sections du CV (_Profil, Expériences, Formations, Projets, Compétences, Certifications, Contact_), rempli exclusivement avec des données placeholders et doté de transitions fluides entre sous-sections.

## 2. Architecture et fichiers créés / modifiés

- [src/types/orb.ts](file:///c:/dev/CV/src/types/orb.ts) : ajout de `CvSkillItem`, `CvActionLink` et enrichissement de `CvSubcategoryEntry` (`badge`, `skills`, `links`).
- [src/data/cvData.ts](file:///c:/dev/CV/src/data/cvData.ts) : données placeholders structurées adaptées à chaque gabarit (`skills` pour la grille de compétences, `links` pour les projets et le contact/CV PDF, `badge` pour les statuts et contrats).
- [src/components/SectionTemplates.tsx](file:///c:/dev/CV/src/components/SectionTemplates.tsx) : gabarits éditoriaux modulaires par `CvSectionKind` (`profile`, `experience`, `education`, `project`, `skill`, `certification`, `contact`) utilisant des sous-composants partagés (`TemplateHeader`, `HighlightList`, `TagList`, `ActionLinkList`, `ContactLegalNotice`).
- [src/components/SubcategoryMenu.tsx](file:///c:/dev/CV/src/components/SubcategoryMenu.tsx) : intégration de `SectionTemplate`, transition GSAP d'ouverture de panneau (`opacity` + translation légère) et boutons de navigation `← Précédent` / `Suivant →`.
- [src/styles/global.css](file:///c:/dev/CV/src/styles/global.css) : styles éditoriaux `.tpl-*` (grille de compétences, badge de certification, liens d'action et aperçu des mentions légales).

## 3. Choix techniques

- **Composants partagés sans duplication** : les 7 gabarits partagent des blocs élémentaires communs (`TemplateHeader`, `HighlightList`, `TagList`, `ActionLinkList`) tout en différenciant leur mise en forme (grille `tpl-skill-grid` pour les compétences, encadré doré `tpl-cert-box` pour les certifications, liens d'action + mentions légales pour le contact).
- **Liens placeholders neutralisés** : les ancres `#...` bloquent la navigation par défaut tant que les vraies URLs/PDF ne sont pas injectés en Phase 12.

## 4. Points de vigilance (Performance & Accessibilité)

- **Navigation complète** : l'utilisateur peut naviguer entre sous-sections via les onglets, les boutons `Précédent` / `Suivant`, ou revenir à la sphère centrée via « Recentrer la sphère » ou la touche `Échap`.
- **Contraste & lisibilité** : tous les textes de lecture restent en `#1C1B18` (ou opacité maîtrisée `>= 0.58`) sur cartes crème `#FFFCF6`.
