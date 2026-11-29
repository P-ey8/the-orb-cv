# Phase 8.3 — Amélioration des 9 cercles satellites & recentrage parfait des symboles JoJo

## 1. Objectif et besoin

Abandonner l'aspect bille de verre à reflet blanc des 9 sphères secondaires, recentrer rigoureusement les 9 symboles JoJo sur les axes X et Y à l'intérieur de chaque cercle, et enrichir leur comportement visuel (micro-oscillation déphasée, attraction magnétique douce au curseur, embrasement rose/violet et faisceaux vibrants).

## 2. Architecture et fichiers créés / modifiés

- [src/scene/constants.ts](file:///c:/dev/CV/src/scene/constants.ts) : harmonisation chromatique des médaillons et faisceaux (`#F472B6` rose néon, `#C084FC` mauve, `#C4B5FD` lavande) et paramètres magnétiques (`SATELLITE_MAGNET_RADIUS = 1.45`, `SATELLITE_MAGNET_STRENGTH = 0.11`).
- [src/scene/createSatelliteOrbs.ts](file:///c:/dev/CV/src/scene/createSatelliteOrbs.ts) :
  - **recentrage mathématique strict** (`createCenteredSymbolTexture`) : chaque SVG est mesuré pixel par pixel sur un canvas temporaire pour extraire sa boîte englobante réelle (`minX/maxX/minY/maxY`), normalisé à une échelle homogène (`64 %` du médaillon) et recentré au sous-pixel près en teinte blanc/lavande `#F5F0FF` ;
  - **médaillons énergétiques coplanaires** : remplacement de la `SphereGeometry` brillante par un disque shader fumé sombre translucide (`z = 0`), un anneau lumineux fin (`z = 0.002`), un halo externe additif (`z = -0.004`) et le symbole (`z = 0.004`), supprimant totalement le décalage de parallaxe en perspective ;
  - **animations enrichies** : micro-oscillation orbitale indépendante sur X et Y, attraction magnétique douce vers le pointeur, et embrasement rose/mauve au survol et à la connexion.
- [src/scene/createPuzzleBeams.ts](file:///c:/dev/CV/src/scene/createPuzzleBeams.ts) : ajout d'un filament énergétique sinusoïdal vibrant rose/mauve autour de l'âme lumineuse de chaque faisceau validé.
- [src/scene/OrbStageController.ts](file:///c:/dev/CV/src/scene/OrbStageController.ts) : projection du pointeur sur le plan `z = 0` transmise à `satelliteOrbs.update(...)` pour piloter l'attraction magnétique.

## 3. Choix techniques

- **Coplanarité du médaillon et du symbole** : la précédente sphère 3D imposait un décalage `z = +0.325` entre le centre de l'anneau et le plan du symbole, générant une parallaxe sur les cercles en périphérie. Le médaillon coplanaire garantit un alignement centre-sur-centre exact sur 100 % du champ de vision.
- **Zéro allocation par frame** : les positions des filaments sinusoïdaux (`Float32Array`) et les vecteurs magnétiques sont réutilisés en place.

## 4. Points de vigilance (Performance & Accessibilité)

- **Nettoyage mémoire** : `createSatelliteOrbs.dispose()` et `createPuzzleBeams.dispose()` libèrent tous les `ShaderMaterial`, `BufferGeometry`, géométries partagées et textures canvas.
- **Mouvement réduit (`prefers-reduced-motion`)** : la micro-oscillation orbitale et l'attraction magnétique sont automatiquement désactivées.
