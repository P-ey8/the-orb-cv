# Phase 8.6 — Mode Récompense « Stand / JoJo »

## 1. Objectif et besoin

Récompenser les visiteurs qui résolvent l'énigme complète des 9 symboles (`unlockMode === 'puzzle'`) en transformant l'univers principal vers une palette royale **Aura Stand** (Indigo nuit, Or impérial & Violet) et en débloquant des éléments exclusifs inspirés de _JoJo's Bizarre Adventure_, tout en laissant l'accès direct (`unlockMode === 'direct'`) sur le thème **Solaire Classique** sans les bonus.

## 2. Architecture et fichiers créés / modifiés

- [src/types/orb.ts](file:///c:/dev/CV/src/types/orb.ts) : ajout de `UnlockMode`, `UnlockedTheme`, `StandStatRank` et `StandStatAxis`.
- [src/data/cvData.ts](file:///c:/dev/CV/src/data/cvData.ts) : ajout de `STAND_STATS_DATA` (6 axes placeholders prêts pour la Phase 12).
- [src/scene/constants.ts](file:///c:/dev/CV/src/scene/constants.ts), [src/scene/createMainOrb.ts](file:///c:/dev/CV/src/scene/createMainOrb.ts), [src/scene/createSolarAtmosphere.ts](file:///c:/dev/CV/src/scene/createSolarAtmosphere.ts) et [src/scene/OrbStageController.ts](file:///c:/dev/CV/src/scene/OrbStageController.ts) :
  - support d'un troisième état continu `uStandMix` (`0` = Solaire, `1` = Aura Stand) sur le shader de la sphère (or impérial `#F59E0B`/`#FBBF24` + halo Fresnel violet `#A855F7`), la couronne volatile, le fond indigo nuit `#0E1024`, le brouillard et les particules dorées/violettes ;
  - exposition de `setUnlockedTheme(theme)` pour basculer fluidement (`0.72s`) entre **Aura Stand** et **Solaire** en temps réel ;
  - transmission du `UnlockMode` (`'puzzle'` vs `'direct'`) via `onPuzzleSolved`.
- [src/components/StandStatsRadar.tsx](file:///c:/dev/CV/src/components/StandStatsRadar.tsx) : diagramme radar hexagonal SVG animé par GSAP (cercles concentriques `E → A`, 6 axes issus de `STAND_STATS_DATA`), affiché dans la section **Compétences** uniquement quand `isJojoUnlocked === true`.
- [src/components/SectionTemplates.tsx](file:///c:/dev/CV/src/components/SectionTemplates.tsx), [src/components/SubcategoryMenu.tsx](file:///c:/dev/CV/src/components/SubcategoryMenu.tsx), [src/components/RadialNavMenu.tsx](file:///c:/dev/CV/src/components/RadialNavMenu.tsx), [src/components/OrbCanvas.tsx](file:///c:/dev/CV/src/components/OrbCanvas.tsx), [src/App.tsx](file:///c:/dev/CV/src/App.tsx) et [src/styles/global.css](file:///c:/dev/CV/src/styles/global.css) :
  - onomatopées **`ゴゴゴゴ`** discrètes flottant autour de la sphère et au survol des catégories en thème Aura Stand ;
  - bouton de retour stylisé _**« To Be Continued ➔ »**_ remplaçant le bouton standard en thème Aura Stand ;
  - badge honorifique **« ★ Lignée Joestar · Mode Stand »** + sélecteur de thème **Aura Stand / Solaire** (masqués si entrée directe).

## 3. Choix techniques

- **Séparation stricte `isJojoUnlocked` / `activeTheme`** : résoudre l'énigme débloque `isJojoUnlocked = true` et active `activeTheme = 'stand'`. Le visiteur peut ensuite basculer `activeTheme` vers `'solar'` pour comparer les deux ambiances tout en conservant le badge, le sélecteur et le radar Stand Stats.
- **Contraste élevé en mode Stand** : texte `#F4F1EA` sur cartes indigo translucide `rgba(16, 19, 44, 0.86)` avec bordures violettes/or, préservant une excellente lisibilité du CV.

## 4. Points de vigilance (Performance & Accessibilité)

- **Nettoyage mémoire** : `gsap.killTweensOf` couvre `standMix` dans `OrbStageController.dispose()`, et la timeline SVG de `StandStatsRadar` est tuée au démontage.
- **Mouvement réduit (`prefers-reduced-motion`)** : les onomatopées `ゴゴゴゴ` restent fixes à très faible opacité, le radar s'affiche sans animation de mise à l'échelle et le changement de thème s'effectue en `0.2s`.
