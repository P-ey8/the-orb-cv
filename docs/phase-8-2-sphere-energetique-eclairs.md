# Phase 8.2 — Refonte énergétique de la sphère centrale & éclairs rose / mauve / violet

## 1. Objectif et besoin

Remplacer le rendu « bille de verre noire brillante » par une matière sombre vibrante, absorbante et volatile, et refondre l'aura électrique de survol avec des arcs fractals organiques rampants et des étincelles dégradées rose néon doux (`#F472B6`) → mauve (`#C084FC`) → violet profond (`#7C3AED`).

## 2. Architecture et fichiers créés / modifiés

- [src/scene/constants.ts](file:///c:/dev/CV/src/scene/constants.ts) : nouvelle palette électrique (`ELECTRIC_PINK_HEX = 0xf472b6`, `ELECTRIC_MAUVE_HEX = 0xc084fc`, `ELECTRIC_VIOLET_HEX = 0x7c3aed`), `140` micro-étincelles et `10` arcs fractals de profondeur `4` (`16` segments par arc).
- [src/scene/createMainOrb.ts](file:///c:/dev/CV/src/scene/createMainOrb.ts) :
  - remplacement du `MeshPhysicalMaterial` par un `ShaderMaterial` GLSL personnalisé : distorsion douce des sommets, cœur noir profond absorbant la lumière, plasma sombre mouvant en espace objet (`vLocalPos`, rendant la rotation manuelle parfaitement visible) et halo Fresnel violet/mauve/rose réactif à `uHoverEnergy` ;
  - couronne externe volatile (`MainOrbCorona`, `BackSide`, `AdditiveBlending`) animée par bruit 3D ;
  - interpolation fluide vers l'astre solaire lumineux conservée via `uSolarProgress`.
- [src/scene/createElectricAura.ts](file:///c:/dev/CV/src/scene/createElectricAura.ts) :
  - algorithme de **midpoint displacement** fractal (`depth = 4`) projeté sur la courbure sphérique, avec points d'ancrage qui rampent doucement à la surface ;
  - coloration par sommet (`vertexColors: true`) du centre chaud rose-blanc vers le mauve et le violet profond en `AdditiveBlending` ;
  - `140` micro-étincelles en dégradé rose/mauve/violet qui tourbillonnent puis se dissipent vers l'extérieur.
- [src/scene/OrbStageController.ts](file:///c:/dev/CV/src/scene/OrbStageController.ts) : synchronisation de `mainOrb.setHoverEnergy(...)`, `mainOrb.update(...)` et harmonisation de `hoverLight` en mauve (`#C084FC`).

## 3. Choix techniques

- **Plasma en espace objet (`vLocalPos`)** : les courants sombres tournent physiquement avec le `mesh` lors du `drag` manuel, offrant un retour tactile organique sans reflets spéculaires durs.
- **Zéro allocation par frame** : les `17` points de travail du midpoint displacement et les buffers GPU (`position`, `color`) sont pré-alloués et mis à jour en place (`DynamicDrawUsage`).

## 4. Points de vigilance (Performance & Accessibilité)

- **Nettoyage mémoire** : `createMainOrb.dispose()` et `createElectricAura.dispose()` libèrent géométries, `ShaderMaterial`s, `BufferGeometry`, matériaux et textures canvas.
- **Mouvement réduit (`prefers-reduced-motion`)** : la déformation des sommets (`uReducedMotion = 1`) et l'animation temporelle du shader sont gelées.
