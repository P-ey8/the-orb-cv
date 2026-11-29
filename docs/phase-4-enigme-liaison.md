# Phase 4 — Mécanique de liaison des 9 symboles (Énigme d'accès)

## 1. Objectif et besoin

Permettre de résoudre l'énigme d'entrée en reliant les 9 symboles de _JoJo's Bizarre Adventure_ (disposés dans un ordre mélangé autour de la sphère centrale) selon l'ordre chronologique des parties **1 → 9**, par clics successifs ou par glisser-relier, tout en offrant une aide progressive et un accès direct discret pour garantir zéro blocage aux recruteurs.

## 2. Architecture et fichiers créés / modifiés

- [src/types/orb.ts](file:///c:/dev/CV/src/types/orb.ts) : ajout de `orbitSlot` sur `JojoSymbolDefinition` et du type `PuzzleProgressSnapshot`.
- [src/data/symbols.ts](file:///c:/dev/CV/src/data/symbols.ts) : affectation d'un `orbitSlot` mélangé non trivial à chaque symbole (`[3, 7, 1, 5, 8, 2, 6, 0, 4]`) afin qu'aucune étape consécutive `k → k+1` ne soit adjacente.
- [src/scene/createPuzzleBeams.ts](file:///c:/dev/CV/src/scene/createPuzzleBeams.ts) :
  - gestion des faisceaux lumineux 3D persistants (âme claire + gaine additive dorée) orientés à chaque frame entre les positions vivantes des satellites ;
  - rayon de prévisualisation bleu pâle vers le pointeur (ou aimanté sur le satellite survolé) ;
  - fondu doux des faisceaux en cas d'erreur (`clearBeams(true)`) et onde d'expansion circulaire (`flashCompletion`) à la réussite complète.
- [src/scene/createSatelliteOrbs.ts](file:///c:/dev/CV/src/scene/createSatelliteOrbs.ts) :
  - positionnement par `orbitSlot` et déploiement ordonné sur le cercle ;
  - états visuels de validation (`setValidatedUpTo`), impulsion douce d'erreur (`flashErrorOnOrder`), mise en valeur d'indice (`flashHintOrder`) et illumination finale (`pulseCompletion`).
- [src/scene/OrbStageController.ts](file:///c:/dev/CV/src/scene/OrbStageController.ts) :
  - prise en charge combinée du **clic successif** et du **glisser-relier** (`isLinkingDrag`) via `PointerEvent` et raycasting ;
  - ignorance des sphères déjà validées lors d'un glisser continu pour éviter les fausses erreurs ;
  - impulsion énergétique globale sur la sphère centrale à la résolution ou via `triggerDirectUnlock()`.
- [src/components/PuzzleHud.tsx](file:///c:/dev/CV/src/components/PuzzleHud.tsx), [src/components/OrbCanvas.tsx](file:///c:/dev/CV/src/components/OrbCanvas.tsx), [src/App.tsx](file:///c:/dev/CV/src/App.tsx) et [src/styles/global.css](file:///c:/dev/CV/src/styles/global.css) : interface discrète de progression, indice automatique dès 2 erreurs (ou manuel via « Indice ») et bouton « Passager pressé · Accès direct ».

## 3. Choix techniques

- **Dualité clic successif + drag-to-connect** : la validation s'effectue dès `pointerdown` sur le symbole attendu et continue à la volée pendant `pointermove` si l'utilisateur maintient le bouton/doigt, ou attend le clic suivant s'il relâche.
- **Faisceaux cylindriques réutilisables** : chaque lien repose sur des géométries cylindriques partagées redimensionnées en `scale.y` et orientées par quaternion à chaque frame, sans recréation de géométrie.
- **Zéro blocage UX** : le bouton « Passager pressé · Accès direct » fonctionne à tout moment (même avant le double-clic) et déclenche la même impulsion énergétique d'accès.

## 4. Points de vigilance (Performance & Accessibilité)

- **Nettoyage des faisceaux** : `disposeBeam()` tue les tweens GSAP et libère les matériaux de chaque faisceau à l'effacement comme au démontage.
- **Accessibilité** : la couche HUD n'intercepte les événements pointeur que sur ses boutons (`pointer-events: none` sur le conteneur), expose `aria-expanded` sur le bouton d'indice et `role="status"` sur l'encart d'aide.
