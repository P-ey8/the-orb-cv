# Phase 10 — Optimisation des performances WebGL, Accessibilité & Qualité

## 1. Objectif et besoin

Garantir une expérience fluide sur une large gamme d'appareils (desktop, tablettes et smartphones à GPU modeste), éliminer tout risque de fuite mémoire WebGL, et permettre une navigation complète **100 % clavier et accessible** sans avoir besoin de manipuler la scène 3D, tout en respectant `prefers-reduced-motion` et les contrastes WCAG AA.

## 2. Architecture et fichiers créés / modifiés

- [src/scene/detectPerformanceTier.ts](file:///c:/dev/CV/src/scene/detectPerformanceTier.ts) :
  - détecte dynamiquement le profil matériel (`high` | `medium` | `low`) à partir de `(pointer: coarse)`, `navigator.hardwareConcurrency`, `navigator.deviceMemory` (typé sans `any`) et `(prefers-reduced-motion: reduce)` ;
  - fournit un budget WebGL adapté : plafond `devicePixelRatio` (`2` / `1.5` / `1.25`), `antialias`, `powerPreference`, finesse géométrique de la sphère et de sa couronne, densité des poussières sombres, particules solaires, étincelles et arcs fractals, et désactivation du second plan de brume fBm sur profil `low`.
- [src/scene/createMainOrb.ts](file:///c:/dev/CV/src/scene/createMainOrb.ts), [src/scene/createDarkAtmosphere.ts](file:///c:/dev/CV/src/scene/createDarkAtmosphere.ts), [src/scene/createSolarAtmosphere.ts](file:///c:/dev/CV/src/scene/createSolarAtmosphere.ts), [src/scene/createElectricAura.ts](file:///c:/dev/CV/src/scene/createElectricAura.ts) :
  - paramétrage optionnel des budgets de géométrie et particules ;
  - prise en charge de `reducedMotion` dans `createElectricAura.update()` pour calmer les éclairs haute fréquence.
- [src/scene/OrbStageController.ts](file:///c:/dev/CV/src/scene/OrbStageController.ts) :
  - application du budget matériel à la création du `WebGLRenderer`, des modules de scène et lors du `resize()` ;
  - mise en pause/reprise conjointe de la boucle `requestAnimationFrame` **et** de `transitionTimeline` GSAP sur `document.visibilitychange` ;
  - audit complet des appels `dispose()` (géométries, matériaux, textures canvas, lumières, faisceaux de convergence, GSAP tweens et écouteurs DOM).
- [src/App.tsx](file:///c:/dev/CV/src/App.tsx) & [src/components/PuzzleHud.tsx](file:///c:/dev/CV/src/components/PuzzleHud.tsx) :
  - sur l'écran sombre, le premier `Tab` place directement le focus sur la sphère solaire en bas à droite avec affichage d'une info-bulle clavier **« Accéder directement au CV »** ;
  - dans l'univers lumineux, lien d'évitement `.skip-link` vers le menu ou la section active, info-bulle clavier sur la sphère de retour, et région `aria-live="polite"` (`.sr-only`) annonçant les transitions d'univers et de thème.
- [src/components/RadialNavMenu.tsx](file:///c:/dev/CV/src/components/RadialNavMenu.tsx) :
  - navigation au clavier par flèches (`ArrowUp` / `ArrowDown` / `ArrowLeft` / `ArrowRight` / `Home` / `End`) entre les 7 catégories avec défilement automatique (`scrollIntoView`) ;
  - restauration automatique du focus sur la catégorie active lors de la fermeture d'une section (`Escape`, _Recentrer la sphère_ ou _To Be Continued_).
- [src/components/SubcategoryMenu.tsx](file:///c:/dev/CV/src/components/SubcategoryMenu.tsx) :
  - motif WAI-ARIA complet `tablist` / `tab` / `tabpanel` (`id`, `aria-controls`, `aria-labelledby`, `tabIndex` glissant) avec changement d'onglet via `ArrowLeft` / `ArrowRight` / `Home` / `End` ;
  - défilement au clavier du corps de la section (`tabIndex={0}` + prise en charge de `ArrowDown`, `ArrowUp`, `PageDown`, `PageUp`).
- [src/styles/global.css](file:///c:/dev/CV/src/styles/global.css) :
  - styles `.sr-only` et `.skip-link` adaptés aux 3 ambiances (Sombre, Solaire, Aura Stand) ;
  - anneaux `:focus-visible` à haut contraste sur l'ensemble des contrôles interactifs ;
  - renforcement du contraste de `.puzzle-hud__caption` et désactivation globale des transitions/animations sous `@media (prefers-reduced-motion: reduce)`.

## 3. Choix techniques

- **Dégradation gracieuse sans surcoût** : l'évaluation matérielle s'exécute une seule fois à l'initialisation de la scène WebGL, sans benchmark artificiel ni blocage du rendu initial.
- **Accessibilité non intrusive** : le `.skip-link` reste totalement invisible à la souris pour préserver l'épure visuelle inspirée de _Journey_, et n'apparaît que lors d'une navigation clavier (`Tab`).

## 4. Points de vigilance et vérifications

- **Zéro fuite mémoire** : toutes les ressources Three.js (`BufferGeometry`, `Material`, `CanvasTexture`, `Light`, `WebGLRenderer`) et timelines GSAP sont libérées proprement au démontage.
- **Qualité outillage** : `prettier --check`, `eslint .` (zéro erreur, zéro `any`) et `tsc -b && vite build` validés sans avertissement.
