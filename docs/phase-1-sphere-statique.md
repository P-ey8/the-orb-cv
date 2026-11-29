# Phase 1 — Création de la sphère principale (Scène WebGL statique)

## 1. Objectif et besoin

Afficher la sphère centrale noire au centre d'un espace sombre `#1B1B1B` plein écran avec un rendu WebGL net, un éclairage subtil sculptant ses reflets satinés et une gestion propre du cycle de vie React (montage, démontage, redimensionnement).

## 2. Architecture et fichiers créés

- [src/scene/constants.ts](file:///c:/dev/CV/src/scene/constants.ts) : constantes de couleur (`#1B1B1B`, teinte obsidienne de la sphère), géométrie (`ORB_RADIUS`, segmentation `64x64`), caméra (`FOV 42°`) et plafond `MAX_PIXEL_RATIO = 2`.
- [src/scene/createMainOrb.ts](file:///c:/dev/CV/src/scene/createMainOrb.ts) : création de la sphère (`SphereGeometry`) et de son matériau réaliste (`MeshPhysicalMaterial` avec finition satinée et `clearcoat` léger) + fonction `dispose()`.
- [src/scene/createSceneLighting.ts](file:///c:/dev/CV/src/scene/createSceneLighting.ts) : dispositif lumineux à 4 couches :
  - lumière ambiante douce (`AmbientLight`),
  - lumière hémisphérique (`HemisphereLight`) pour un dégradé vertical naturel,
  - lumière clé directionnelle chaude (`DirectionalLight`) pour le reflet satiné supérieur,
  - contre-jour discret (`PointLight` froid) + léger débouchage latéral pour détacher la silhouette sur le fond `#1B1B1B`.
- [src/scene/OrbStageController.ts](file:///c:/dev/CV/src/scene/OrbStageController.ts) : encapsulation du `WebGLRenderer` (antialias, `ACESFilmicToneMapping`, `SRGBColorSpace`), de la `PerspectiveCamera`, du `ResizeObserver`, de la gestion `webglcontextlost`/`webglcontextrestored` et du nettoyage complet (`dispose()`).
- [src/components/OrbCanvas.tsx](file:///c:/dev/CV/src/components/OrbCanvas.tsx) : composant React plein écran avec détection WebGL et solution de repli explicite si WebGL n'est pas disponible.
- [vite.config.ts](file:///c:/dev/CV/vite.config.ts) : séparation des dépendances lourdes en chunks dédiés (`three-vendor`, `react-vendor`) via `rolldownOptions.output.codeSplitting`.

## 3. Choix techniques

- **Rendu à la demande (statique)** : en Phase 1, la scène étant volontairement immobile, le rendu est déclenché au montage, sur restauration du contexte WebGL et lors de chaque redimensionnement (`ResizeObserver` + `window.resize`). Aucune boucle `requestAnimationFrame` inutile ne tourne en arrière-plan (elle sera introduite en Phase 2 avec la vie organique).
- **Netteté HiDPI maîtrisée** : `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))` assure un tracé net sur écrans Retina/4K tout en limitant la charge pixel sur les écrans très haute densité.
- **Cadrage adaptatif portrait** : `computeCameraDistance` recule légèrement la caméra lorsque le ratio `largeur / hauteur` devient inférieur à `1` afin de conserver la sphère bien centrée sans rogner les bords.

## 4. Points de vigilance (Performance & Accessibilité)

- **Fuites mémoire WebGL** : `dispose()` libère systématiquement géométries, matériaux, lumières, observateurs et `WebGLRenderer`, et retire le `<canvas>` du DOM (y compris sous le double-montage `StrictMode` de React en développement).
- **Accessibilité** : le `<canvas>` porte `aria-hidden="true"` tandis que le conteneur expose un rôle `img` avec `aria-label` descriptif, et un message d'alerte sémantique (`role="alert"`) s'affiche si WebGL échoue.
