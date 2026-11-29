# Phase 5 — Transformation lumineuse (Transition d'univers)

## 1. Objectif et besoin

Orchestrer une transition apaisante et mémorable entre l'univers sombre d'accueil (`#1B1B1B`, sphère noire, symboles et liens) et l'univers lumineux du CV (fond blanc cassé / sable clair `#F6F3EB`, sphère centrale rayonnante d'une lumière jaune solaire douce et atmosphère de particules flottantes sereines).

## 2. Architecture et fichiers créés / modifiés

- [src/scene/constants.ts](file:///c:/dev/CV/src/scene/constants.ts) : ajout de la palette lumineuse (`LIGHT_BACKGROUND_HEX = 0xf6f3eb`, `SOLAR_ORB_SURFACE_HEX`, `SOLAR_ORB_EMISSIVE_HEX`, `SOLAR_HALO_HEX`, `SOLAR_PARTICLE_COUNT = 130`).
- [src/scene/createSolarAtmosphere.ts](file:///c:/dev/CV/src/scene/createSolarAtmosphere.ts) :
  - halo solaire radial doux (`THREE.Sprite`) positionné derrière la sphère ;
  - système de `130` particules lumineuses (`THREE.Points`) dérivant lentement vers le haut avec balancement horizontal sinusoïdal ;
  - apparition/extinction progressive via GSAP et masquage complet (`visible = false`) dans l'univers sombre.
- [src/scene/createMainOrb.ts](file:///c:/dev/CV/src/scene/createMainOrb.ts) : ajout de `setSolarProgress(progress)` interpolant le matériau physique de la sphère (couleur, émissivité, métal, rugosité et relief) de l'obsidienne noire vers le jaune solaire doux.
- [src/scene/createSceneLighting.ts](file:///c:/dev/CV/src/scene/createSceneLighting.ts) : ajout de `setSolarProgress(progress)` adoucissant et réchauffant l'éclairage ambiant, hémisphérique, directionnel et de contour.
- [src/scene/createSatelliteOrbs.ts](file:///c:/dev/CV/src/scene/createSatelliteOrbs.ts) : exposition directe de `retract(reducedMotion)` pour replier proprement les 9 sphères lors de la transition.
- [src/scene/OrbStageController.ts](file:///c:/dev/CV/src/scene/OrbStageController.ts) :
  - timeline GSAP chorégraphiée (`impulsion → dissolution des faisceaux/satellites → transformation du fond, des lumières et de la sphère → déploiement de l'atmosphère solaire`) ;
  - exposition de `returnToDarkUniverse()` permettant de revenir en douceur à l'écran initial sombre ;
  - désactivation de l'aura électrique sombre une fois dans l'univers lumineux tout en conservant la rotation tactile de la sphère.
- [src/components/OrbCanvas.tsx](file:///c:/dev/CV/src/components/OrbCanvas.tsx), [src/App.tsx](file:///c:/dev/CV/src/App.tsx) et [src/styles/global.css](file:///c:/dev/CV/src/styles/global.css) : synchronisation de `UniverseState` (`dark` / `transitioning` / `light`) et affichage d'un bandeau lumineux minimal avec bouton de retour vers l'écran sombre.

## 3. Choix techniques

- **Interpolation continue sans coupure** : un unique scalaire `solarTransition.value` (`0 → 1`) piloté par GSAP met à jour simultanément le fond Three.js, les 4 couches d'éclairage et le matériau physique de la sphère pour éviter tout saut visuel.
- **Zéro allocation par frame pour les particules solaires** : les `130` particules utilisent un `Float32Array` réutilisé dans un `BufferAttribute` (`DynamicDrawUsage`).
- **Respect de `prefers-reduced-motion`** : la transition s'effectue en fondu rapide (`0.3s`) sans pulsation ni dérive continue des particules.

## 4. Points de vigilance (Performance & Accessibilité)

- **Nettoyage mémoire** : `createSolarAtmosphere.dispose()` libère géométrie, matériaux, textures canvas radiales et tweens GSAP.
- **Contrastes UI** : le HUD de l'univers lumineux utilise un texte sombre `#1C1B18` sur carte translucide crème pour garantir une lisibilité élevée sur fond `#F6F3EB`.
