# Phase 7 — Sous-catégories dynamiques et architecture réutilisable

## 1. Objectif et besoin

Mettre en place un système modulaire capable de générer automatiquement les sous-catégories de chacune des 7 sections principales du CV uniquement à partir des données présentes dans `src/data/cvData.ts` (remplies avec des placeholders à ce stade), sans jamais modifier le code WebGL ou React lors de l'ajout ou de la suppression d'une entrée.

## 2. Architecture et fichiers créés / modifiés

- [src/types/orb.ts](file:///c:/dev/CV/src/types/orb.ts) : définition des types stricts `CvSectionKind`, `CvSubcategoryEntry` et `CvSectionCollection`.
- [src/data/cvData.ts](file:///c:/dev/CV/src/data/cvData.ts) : dictionnaire typé `CV_DATA: Record<NavCategoryId, CvSectionCollection>` garantissant à la compilation que les 7 catégories disposent d'une structure homogène (avec libellés placeholders).
- [src/components/SubcategoryMenu.tsx](file:///c:/dev/CV/src/components/SubcategoryMenu.tsx) : composant réutilisable qui :
  - compte dynamiquement les entrées disponibles (`N entrées`) ;
  - génère les onglets (`role="tablist"` / `role="tab"`) avec animation GSAP en cascade ;
  - résout automatiquement l'élément sélectionné (repli sûr vers le premier élément ou état vide explicite) ;
  - affiche les métadonnées structurées de l'entrée active (`subtitle`, `period`, `location`, `summary`, `highlights`, `tags`).
- [src/components/RadialNavMenu.tsx](file:///c:/dev/CV/src/components/RadialNavMenu.tsx), [src/App.tsx](file:///c:/dev/CV/src/App.tsx) et [src/styles/global.css](file:///c:/dev/CV/src/styles/global.css) : gestion de `activeSubcategoryId` et stylisation éditoriale claire sur fond crème.

## 3. Choix techniques

- **Contrat typé `Record<NavCategoryId, CvSectionCollection>`** : empêche toute désynchronisation entre les 7 catégories de `navigation.ts` et les données de `cvData.ts`.
- **Zéro couplage 3D** : `OrbStageController.ts` n'a aucune connaissance du nombre ou du libellé des sous-catégories ; il ne gère que le repositionnement focal de la sphère.

## 4. Points de vigilance (Performance & Accessibilité)

- **Accessibilité sémantique** : utilisation des rôles ARIA `tablist`, `tab` (`aria-selected`), `tabpanel` et `aria-live="polite"` sur le compteur d'entrées.
- **Défilement contenu** : `.radial-preview-card` borne sa hauteur à `76dvh` avec `overflow-y: auto` afin qu'une liste longue ne déborde jamais hors de l'écran.
