# Phase 8.7 — Polissage UI & Finitions du Mode Stand

## 1. Objectif et besoin

Corriger 5 détails visuels et ergonomiques dans l'univers principal déverrouillé avant d'aborder la Phase 9 (Responsive Design) : dégager l'orbite des 7 boutons autour de la sphère, supprimer les lignes pointillées résiduelles, styliser la barre de défilement, rehausser la lisibilité atmosphérique des `ゴゴゴゴ` et rendre le bouton de retour constamment accessible.

## 2. Les 5 ajustements réalisés

1. **Orbite élargie (`--radial-r`)** dans [src/styles/global.css](file:///c:/dev/CV/src/styles/global.css) : passage à `clamp(11.5rem, 32vmin, 19.2rem)` afin qu'aucun bouton ne chevauche le halo de la sphère centrale et que _Compétences_ et _Projets_ respirent confortablement en bas.
2. **Suppression des lignes pointillées** : retrait du `<svg className="radial-stage__rays">` dans [src/components/RadialNavMenu.tsx](file:///c:/dev/CV/src/components/RadialNavMenu.tsx) et des classes CSS associées.
3. **Scrollbar personnalisée** dans [src/styles/global.css](file:///c:/dev/CV/src/styles/global.css) : barre fine (`6px` / `scrollbar-width: thin`) adaptée au thème actif (or translucide sur piste indigo sombre en **Aura Stand**, doré/sable doux sur piste transparente en **Solaire Classique**).
4. **Visibilité des onomatopées `ゴゴゴゴ`** : teinte `#C084FC`, halo lumineux violet/doré (`text-shadow`) et opacité au pic d'animation portée à `0.27` (`0.22` sous `prefers-reduced-motion`).
5. **Pied de panneau fixe** dans [src/components/SubcategoryMenu.tsx](file:///c:/dev/CV/src/components/SubcategoryMenu.tsx) et [src/styles/global.css](file:///c:/dev/CV/src/styles/global.css) : séparation en en-tête fixe, zone centrale scrollable (`.radial-preview-card__body`) et pied de page fixe (`.radial-preview-card__footer`) gardant _**« To Be Continued ➔ »**_ / « Recentrer la sphère » et `← Précédent` / `Suivant →` toujours visibles sans scroller.
