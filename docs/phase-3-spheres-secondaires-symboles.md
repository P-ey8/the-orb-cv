# Phase 3 — Éjection/Rétraction des 9 sphères secondaires & Symboles JoJo

## 1. Objectif et besoin

Vectoriser les 9 symboles de _JoJo's Bizarre Adventure_ (Parties 1 à 9), les afficher nettement sur 9 sphères satellites masquées à l'origine dans la sphère centrale, chorégraphier leur éjection et leur rétraction une par une au double-clic / double-tap, et réagir individuellement au survol de chaque satellite.

## 2. Architecture et fichiers créés / modifiés

- `src/assets/symbols/01-stone-mask.svg` → `09-volcano.svg` : 9 icônes vectorielles SVG (`viewBox="0 0 128 128"`) épurées et contrastées en ton clair `#F4F2EC` d'après la planche de référence.
- [src/types/orb.ts](file:///c:/dev/CV/src/types/orb.ts) : ajout des types `SatelliteOrbitState` et `JojoSymbolDefinition`.
- [src/data/symbols.ts](file:///c:/dev/CV/src/data/symbols.ts) : référentiel isolé `JOJO_SYMBOLS` important les 9 SVG (`?raw`) et décrivant chaque partie (1. Masque de pierre → 9. Volcan).
- [src/scene/createSatelliteOrbs.ts](file:///c:/dev/CV/src/scene/createSatelliteOrbs.ts) :
  - rastérisation haute définition (`512x512`) de chaque SVG sur un médaillon sombre dégradé (`CanvasTexture`, `SRGBColorSpace`, `anisotropy = 4`) ;
  - géométries partagées (`SphereGeometry`, `RingGeometry`, `PlaneGeometry`) entre les 9 satellites pour limiter l'empreinte GPU ;
  - groupe _billboard_ orienté en permanence face à la caméra (`camera.quaternion`) afin de garder les 9 symboles parfaitement lisibles sans distorsion UV ;
  - timeline GSAP en cascade (_stagger_ `0.07s` à l'éjection, _stagger_ inversé `0.055s` à la rétraction) et animations individuelles de survol (échelle `1.15`, émissivité et anneau lumineux).
- [src/scene/OrbStageController.ts](file:///c:/dev/CV/src/scene/OrbStageController.ts) :
  - détection unifiée du double-clic / double-tap sur `mainOrb.mesh` via `PointerEvent` (distance de déplacement `< 6 px` pour ne pas confondre avec un drag, fenêtre `340 ms` / `24 px`) ;
  - raycasting multi-cibles (`mainOrb.mesh` + les 9 sphères satellites déployées) avec gestion du curseur (`grab`, `grabbing`, `pointer`, `default`).

## 3. Choix techniques

- **Détection double-tap par `PointerEvent`** : évite les disparités entre navigateurs desktop et mobiles sur `dblclick` lorsque `touch-action: none` est actif, et empêche qu'un glisser-relâcher rapide déclenche une éjection involontaire.
- **Symbole en médaillon face caméra** : évite l'écrasement polaire d'une texture UV sur sphère tout en conservant le volume 3D (`MeshPhysicalMaterial`) et l'éclairage dynamique de chaque satellite.
- **Géométries partagées** : les 9 sphères, anneaux et plans partagent 3 géométries uniques, réduisant le nombre d'allocations WebGL.

## 4. Points de vigilance (Performance & Accessibilité)

- **Libération asynchrone des SVG** : chaque chargement `Blob`/`Image` révoque son URL objet dès décodage ou annulation dans `dispose()`.
- **Mouvement réduit (`prefers-reduced-motion`)** : lorsque l'option est active, l'éjection/rétraction reste fonctionnelle mais sans rebond (`back.out`) ni flottement sinusoïdal résiduel.
- **Cadrage caméra** : la distance caméra de base (`7.6`) et l'ajustement portrait garantissent que l'orbite des 9 satellites (`2.26`) reste visible sans rognage sur les bords.
