# Phase 6 — Menu principal rayonnant autour de la sphère

## 1. Objectif et besoin

Faire émerger les 7 catégories principales du CV (_Profil, Expériences, Formations, Projets, Compétences, Certifications, Contact_) en rayonnement autour de la sphère lumineuse, pilotées exclusivement depuis `src/data/navigation.ts`, avec animation d'apparition, mise en évidence de la catégorie active, repositionnement harmonieux de la sphère lors de la navigation et bouton discret de retour à l'écran sombre.

## 2. Architecture et fichiers créés / modifiés

- [src/types/orb.ts](file:///c:/dev/CV/src/types/orb.ts) : ajout de l'interface `NavCategoryDefinition`.
- [src/data/navigation.ts](file:///c:/dev/CV/src/data/navigation.ts) : référentiel isolé `NAV_CATEGORIES` des 7 catégories principales avec libellé, description courte et angle rayonnant (`angleDeg`).
- [src/scene/OrbStageController.ts](file:///c:/dev/CV/src/scene/OrbStageController.ts) :
  - ajout de `setNavigationFocus(focused: boolean)` repositionnant la sphère via GSAP (`pivotOffset` x/y/scale) sur le côté gauche en paysage (ou en haut en portrait) lorsqu'une section est sélectionnée, puis la recentrant à la désélection ;
  - réinitialisation automatique du repositionnement lors du retour vers l'écran sombre (`returnToDarkUniverse()`).
- [src/components/RadialNavMenu.tsx](file:///c:/dev/CV/src/components/RadialNavMenu.tsx) :
  - apparition en cascade GSAP (_stagger_) des 7 entrées autour de la sphère ;
  - connecteurs radiaux SVG discrets en vue centrée ;
  - bascule fluide vers un rail latéral avec mise en évidence de la catégorie active (`aria-current="page"`), aperçu de section prêt pour les Phases 7 et 8, raccourci clavier `Échap` pour recentrer la sphère et bouton « Écran sombre ».
- [src/App.tsx](file:///c:/dev/CV/src/App.tsx) et [src/styles/global.css](file:///c:/dev/CV/src/styles/global.css) : branchement complet de `RadialNavMenu` dans l'univers lumineux et styles responsives.

## 3. Choix techniques

- **Typographie nette en surcouche HTML/CSS** : le menu rayonnant est rendu en HTML/CSS/SVG synchronisé avec la sphère WebGL (plutôt que des textures 3D), garantissant une netteté parfaite à toute résolution et une accessibilité clavier/lecteur d'écran native.
- **Composantes unitaires `--nx` / `--ny`** : calculées en TypeScript à partir de `angleDeg` pour positionner chaque entrée radialement sans dépendre du support CSS `cos()`/`sin()`.
- **Découplage strict des données** : ajouter ou renommer une entrée dans `src/data/navigation.ts` met automatiquement à jour le menu et les rayons SVG.

## 4. Points de vigilance (Performance & Accessibilité)

- **Navigation clavier** : chaque catégorie est un `<button type="button">` focusable avec `aria-current="page"` sur l'élément actif et touche `Escape` pour revenir au menu rayonnant centré.
- **Mouvement réduit (`prefers-reduced-motion`)** : l'apparition du menu et le repositionnement de la sphère réduisent leur durée et suppriment les effets de mise à l'échelle.
