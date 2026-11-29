# Phase 8.4 — Épuration de l'interface (HUD) & nouveau bouton lumineux sans texte

## 1. Objectif et besoin

Épurer totalement l'écran d'accueil sombre afin qu'aucun élément d'interface ne chevauche les 9 cercles satellites, supprimer le bouton « Indice » et remplacer le bouton textuel d'accès direct par une petite sphère lumineuse circulaire minimaliste.

## 2. Architecture et fichiers créés / modifiés

- [src/components/PuzzleHud.tsx](file:///c:/dev/CV/src/components/PuzzleHud.tsx) :
  - suppression complète du bouton « Indice », de sa carte d'aide et du bandeau encadré en haut ;
  - nouvelle légende typographique minimaliste sans fond ni bordure positionnée en bas au centre (`.puzzle-hud__caption`, hors de l'orbite des 9 cercles) ;
  - bouton circulaire « sphère lumineuse » sans texte en bas à droite (`.solar-shortcut-btn`) doté d'un `aria-label="Accès direct au CV"` et d'un `title`.
- [src/App.tsx](file:///c:/dev/CV/src/App.tsx), [src/scene/OrbStageController.ts](file:///c:/dev/CV/src/scene/OrbStageController.ts) et [src/scene/createSatelliteOrbs.ts](file:///c:/dev/CV/src/scene/createSatelliteOrbs.ts) : nettoyage complet de la logique d'indice supprimée (`highlightNextHint`, `flashHintOrder`).
- [src/scene/constants.ts](file:///c:/dev/CV/src/scene/constants.ts) : léger recul caméra (`CAMERA_BASE_DISTANCE = 7.9`) garantissant une marge confortable sous les cercles inférieurs.
- [src/styles/global.css](file:///c:/dev/CV/src/styles/global.css) : styles épurés et pulsation solaire lente (`solarShortcutPulse`), désactivée sous `prefers-reduced-motion`.

## 3. Choix techniques

- **Zéro chevauchement** : le sommet à 12h est intégralement libéré et la légende discrète (`0.78rem`, `bottom: 1.15rem`) se place sous l'orbite complète des 9 médaillons.
- **Signifiant visuel pur** : la petite sphère blanc chaud / jaune solaire en bas à droite évoque immédiatement l'allumage de la sphère centrale sans rompre l'atmosphère contemplative par du texte.

## 4. Points de vigilance (Performance & Accessibilité)

- **Accessibilité** : le bouton sans texte expose `aria-label="Accès direct au CV"`, un `title` natif et un anneau de focus clavier visible (`:focus-visible`).
- **Mouvement réduit (`prefers-reduced-motion`)** : l'animation de pulsation du halo est automatiquement mise en pause.
