# Phase 8.1 — Arrière-plan atmosphérique sombre, brumeux et vivant

## 1. Objectif et besoin

Remplacer le fond plat `#1B1B1B` par un environnement spatial profond, brumeux et organique qui intègre naturellement la sphère centrale dans l'espace tout en conservant une transition fluide vers l'univers lumineux.

## 2. Architecture et fichiers créés / modifiés

- [src/scene/constants.ts](file:///c:/dev/CV/src/scene/constants.ts) : ajout de `DARK_BACKGROUND_HEX = 0x0b0b10`, `DARK_FOG_HEX = 0x0d0d13`, `DARK_FOG_DENSITY = 0.042` et `DARK_DUST_COUNT = 120`.
- [src/scene/createDarkAtmosphere.ts](file:///c:/dev/CV/src/scene/createDarkAtmosphere.ts) :
  - plan d'arrière-plan (`z = -12`) animé par un shader GLSL à bruit fBm 4 octaves et dégradé radial abyssal (`#09090d` vers anthracite brumeux profond) ;
  - voile brumeux intermédiaire (`z = -4.5`, `AdditiveBlending`) créant une profondeur en parallaxe ;
  - nuage de `120` poussières lumineuses en profondeur (`THREE.Points`) dérivant lentement et réagissant à la parallaxe de la souris ;
  - redimensionnement automatique (`fitPlaneToFrustum`) couvrant toujours 100 % du champ de vision quel que soit le ratio d'écran.
- [src/scene/OrbStageController.ts](file:///c:/dev/CV/src/scene/OrbStageController.ts) : ajout de `THREE.FogExp2`, mise à jour de la parallaxe et fondu continu de la brume/poussières/brouillard lors du passage vers l'univers lumineux (`applySolarProgress`).
- [index.html](file:///c:/dev/CV/index.html) et [src/styles/global.css](file:///c:/dev/CV/src/styles/global.css) : harmonisation de la teinte de fond initiale `#0b0b10` pour éviter tout flash au chargement.

## 3. Choix techniques

- **Shaders GLSL légers sans textures externes** : le bruit fBm est entièrement calculé en GPU avec 4 octaves en arrière-plan et 3 octaves en couche intermédiaire, garantissant fluidité et poids bundle minimal.
- **Zéro coût dans l'univers lumineux** : `darkAtmosphere.group.visible` passe à `false` dès que `solarProgress` approche `1`, stoppant le rendu des shaders sombres et des poussières.

## 4. Points de vigilance (Performance & Accessibilité)

- **Nettoyage mémoire** : `dispose()` libère la géométrie partagée, les deux `ShaderMaterial`, le `BufferGeometry` des poussières, leur `PointsMaterial` et la texture canvas radiale.
- **Mouvement réduit (`prefers-reduced-motion`)** : lorsque la préférence est active, la parallaxe souris et la dérive des poussières/brumes sont figées.
