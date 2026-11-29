# Phase 8.5 — Double transition : Spectaculaire (Énigme) vs Sobre (Bouton lumineux)

## 1. Objectif et besoin

Différencier nettement les deux chemins d'entrée vers l'univers lumineux : offrir une véritable montée en puissance spectaculaire lorsqu'un visiteur résout l'énigme complète des 9 symboles JoJo, tout en garantissant un basculement rapide, doux et minimaliste lors d'un clic sur le bouton circulaire lumineux.

## 2. Architecture et fichiers créés / modifiés

- [src/scene/createElectricAura.ts](file:///c:/dev/CV/src/scene/createElectricAura.ts) : ajout de `setOvercharge(multiplier)` permettant de surcharger temporairement les arcs fractals et les étincelles rose/violet/blanc pendant la contraction de la sphère.
- [src/scene/createPuzzleBeams.ts](file:///c:/dev/CV/src/scene/createPuzzleBeams.ts) :
  - `triggerConvergence(resolvePosition, reducedMotion)` : lance 9 faisceaux énergétiques depuis les 9 médaillons vers le centre `(0, 0, 0)` ;
  - `triggerSolarShockwave(reducedMotion)` : déclenche une double onde de choc radiale dorée/blanche accompagnée d'un flash solaire doux (`SpriteMaterial`, `AdditiveBlending`).
- [src/scene/OrbStageController.ts](file:///c:/dev/CV/src/scene/OrbStageController.ts) : séparation en deux timelines GSAP distinctes :
  - **Scénario A (`triggerSpectacularUnlock`)** : convergence des 9 faisceaux (`0.0s`) → rétraction des médaillons + contraction de la sphère (`0.80`) + surcharge d'arcs (`0.42s`) → détente (`1.13 → 1.0`), onde de choc lumineuse / flash solaire doux et dissipation de la brume sombre vers l'univers lumineux (`0.96s → 2.3s`) ;
  - **Scénario B (`triggerSoberDirectUnlock`)** : fondu enchaîné sobre et fluide (`0.72s`) avec légère respiration lumineuse (`1.035`), sans onde de choc, sans contraction ni explosion, amenant immédiatement sur le menu principal.

## 3. Choix techniques

- **Flash solaire non agressif** : le sprite radial plafonne à une opacité douce (`0.76`) en ton crème chaud `#FFF8E1` et se dissout sur `0.95s` pour préserver l'esthétique contemplative.
- **Nettoyage complet des rayons de convergence** : `disposeConvergenceRays()` libère systématiquement matériaux et tweens GSAP dès la fin de la convergence ou au démontage.

## 4. Points de vigilance (Performance & Accessibilité)

- **Mouvement réduit (`prefers-reduced-motion`)** : les deux scénarios basculent automatiquement sur un fondu court (`0.25s–0.3s`) sans contraction, sans flash et sans onde de choc.
- **Zéro fuite mémoire** : toutes les géométries, textures canvas (`solarFlashTexture`) et tweens GSAP sont libérés dans `dispose()`.
