# Phase 9 — Responsive Design & Interactions tactiles (Mobile, Tablette, Desktop)

## 1. Objectif et besoin

Adapter l'ensemble de l'expérience 3D et UI aux smartphones, tablettes et écrans desktop (portrait et paysage) : cadrage caméra Three.js adaptatif (`FOV` et distance), disposition sans chevauchement des 9 médaillons sur petit écran, ergonomie tactile fluide (rotation au doigt, double-tap, glisser-relier) et adaptation des menus/panneaux de lecture.

## 2. Architecture et fichiers modifiés

- [src/scene/constants.ts](file:///c:/dev/CV/src/scene/constants.ts) : ajout des constantes `CAMERA_FOV_TABLET = 46`, `CAMERA_FOV_MOBILE = 52`, ainsi que des tolérances dédiées au tactile (`TOUCH_DRAG_SENSITIVITY`, `TOUCH_DRAG_CLICK_THRESHOLD_PX = 14`, `TOUCH_DOUBLE_TAP_MAX_DELAY_MS = 390`, `TOUCH_DOUBLE_TAP_MAX_DISTANCE_PX = 46`).
- [src/scene/createSatelliteOrbs.ts](file:///c:/dev/CV/src/scene/createSatelliteOrbs.ts) :
  - ajout d'un disque de collision transparent généreux (`SATELLITE_RADIUS * 1.32`) pour faciliter le tap et le glisser-relier au doigt sans agrandir visuellement les médaillons ;
  - ajout de `setResponsiveLayout(orbitScaleX, orbitScaleY, medallionScale)` recalant l'orbite et la taille des 9 médaillons en temps réel au redimensionnement.
- [src/scene/OrbStageController.ts](file:///c:/dev/CV/src/scene/OrbStageController.ts) :
  - calcul dynamique `computeViewportMetrics(width, height)` ajustant `camera.fov`, `camera.position.z` et l'orbite elliptique des 9 médaillons selon 4 profils (desktop, tablette, mobile portrait, mobile paysage) ;
  - différenciation `event.pointerType === 'touch'` vs `'mouse'` pour la sensibilité du drag et les seuils du double-tap ;
  - adaptation du repositionnement focal de la sphère en mode navigation sur mobile portrait et paysage.
- [src/components/PuzzleHud.tsx](file:///c:/dev/CV/src/components/PuzzleHud.tsx) : détection `(pointer: coarse)` affichant « Double-tapez sur la sphère » sur appareils tactiles.
- [src/styles/global.css](file:///c:/dev/CV/src/styles/global.css) :
  - `overscroll-behavior: none` et `-webkit-tap-highlight-color: transparent` ;
  - prise en charge des `env(safe-area-inset-*)` pour encoches et barres gestuelles ;
  - requêtes `@media` dédiées tablette (`<= 1024px`), mobile portrait (`<= 640px` : menu regroupé sous la sphère sans débordement, rail horizontal scrollable en mode lecture, cibles tactiles confortables) et mobile paysage (`max-height: 520px`).

## 3. Choix techniques

- **Hitbox dissociée du visuel** : les 9 médaillons conservent leur finesse visuelle tout en offrant une zone de capture tactile `+32 %` plus tolérante au doigt.
- **Repli ergonomique du menu centré sur mobile** : sous `640px`, une orbite radiale de 7 libellés couperait inévitablement les bords latéraux ; la disposition en nuage centré sous la sphère solaire garantit zéro rognage tout en gardant la sphère pleinement visible.

## 4. Points de vigilance (Performance & Accessibilité)

- **Zéro fuite mémoire** : `sharedHitGeometry` et `sharedHitMaterial` sont partagés entre les 9 satellites et libérés dans `createSatelliteOrbs.dispose()`.
- **Zones tactiles** : les boutons principaux mobiles (`solar-shortcut-btn`, `dark-shortcut-btn`, onglets, `To Be Continued`) offrent une zone d'appui confortable (`>= 38px–44px`).
