# Phase 2 — Vie de la sphère, rotation manuelle & particules électriques au survol

## 1. Objectif et besoin

Donner vie à la sphère centrale en la rendant organique (flottement, rotation ambiante, inclinaison subtile vers le curseur), manipulable librement à la souris ou au doigt avec inertie fluide, et réactive au survol par l'apparition de particules et micro-arcs électriques.

## 2. Architecture et fichiers créés / modifiés

- [src/scene/constants.ts](file:///c:/dev/CV/src/scene/constants.ts) : ajout des paramètres de flottement, vitesse ambiante, sensibilité/amortissement du drag, et constantes de l'aura électrique (`110` particules, `7` micro-arcs à `14` segments).
- [src/scene/createMainOrb.ts](file:///c:/dev/CV/src/scene/createMainOrb.ts) : séparation en groupe `pivot` (flottement + inclinaison) et `mesh` (rotation utilisateur), et ajout d'une micro-texture procédurale d'obsidienne (`roughnessMap` + `bumpMap`) pour rendre perceptible la rotation manuelle tout en gardant la sobriété visuelle.
- [src/scene/createElectricAura.ts](file:///c:/dev/CV/src/scene/createElectricAura.ts) :
  - système `THREE.Points` en orbite sphérique avec sprite radial doux (`AdditiveBlending`) ;
  - système `THREE.LineSegments` générant des micro-arcs organiques le long de la courbure de la sphère ;
  - fondu fluide d'apparition/extinction piloté par GSAP (`setActive`) avec masquage complet du groupe au repos (`visible = false`).
- [src/scene/OrbStageController.ts](file:///c:/dev/CV/src/scene/OrbStageController.ts) :
  - boucle `requestAnimationFrame` bornée (`deltaTime <= 0.05s`) avec mise en pause automatique via `visibilitychange` ;
  - raycasting sur `mainOrb.mesh` pour le survol (`cursor: grab` / `grabbing`) et l'activation GSAP de l'aura électrique + halo frontal léger (`hoverLight`) ;
  - rotation libre par `PointerEvent` (`rotateOnWorldAxis`) avec lissage de vitesse et décroissance exponentielle d'inertie.
- [src/styles/global.css](file:///c:/dev/CV/src/styles/global.css) : ajout de `touch-action: none` et `user-select: none` sur `.orb-canvas`.

## 3. Choix techniques

- **Zero allocation par frame** : les positions des particules (`Float32Array`) et des sommets des micro-arcs sont mises à jour en place dans des `BufferAttribute` marqués `DynamicDrawUsage`, évitant toute pression sur le ramasse-miettes.
- **Rotation dans le repère caméra (`rotateOnWorldAxis`)** : garantit un ressenti cohérent à la souris et au tactile quelle que soit l'orientation courante de la sphère (pas de blocage de cardan ni d'axes inversés).
- **GSAP + WebGL découplés** : GSAP pilote exclusivement les transitions d'état (`energy.value` et `hoverLight.intensity`) avec `overwrite: 'auto'`, tandis que la boucle `requestAnimationFrame` gère la cinématique continue.

## 4. Points de vigilance (Performance & Accessibilité)

- **Onglet inactif** : `visibilitychange` stoppe la boucle `requestAnimationFrame` dès que l'utilisateur quitte l'onglet afin d'économiser batterie et GPU.
- **Mouvement réduit (`prefers-reduced-motion`)** : lorsque cette préférence système est activée, le flottement vertical, l'inclinaison au curseur et la rotation ambiante automatique sont désactivés tout en conservant l'interaction explicite de rotation manuelle.
- **Nettoyage complet** : `dispose()` annule le `requestAnimationFrame`, tue tous les tweens GSAP (`gsap.killTweensOf`), supprime tous les écouteurs `PointerEvent`/`visibilitychange`/`ResizeObserver` et libère géométries, matériaux et textures procédurales.
