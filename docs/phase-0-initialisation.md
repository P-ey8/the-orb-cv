# Phase 0 — Initialisation du projet & Environnement de travail

## 1. Objectif et besoin

Mettre en place le socle technique 100 % statique du projet **THE ORB** avec React, TypeScript strict et Vite, en préparant dès le départ l'architecture modulaire permettant de séparer le rendu WebGL, les composants d'interface, les données du CV et les ressources graphiques.

## 2. Arborescence du projet

```text
CV/
├── docs/                        # Documentation technique par phase
├── public/
│   └── favicon.svg              # Icône minimaliste THE ORB
├── src/
│   ├── assets/
│   │   └── symbols/             # Futurs SVG des 9 symboles JoJo (Phase 3)
│   ├── components/              # Composants React d'interface (UI)
│   ├── data/                    # Données isolées (navigation, CV, symboles)
│   ├── scene/                   # Scène Three.js, lumières, sphère, particules
│   ├── styles/
│   │   └── global.css           # Styles globaux et variables des deux univers
│   ├── types/
│   │   └── orb.ts               # Types TypeScript globaux stricts
│   ├── App.tsx                  # Composant racine minimal (socle Phase 0)
│   └── main.tsx                 # Point d'entrée React
├── .gitignore
├── .prettierignore
├── .prettierrc.json
├── eslint.config.js
├── index.html
├── package.json
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
```

## 3. Choix techniques

- **Bundler & Framework** : Vite `8.4.0`, React `19.3.1`, TypeScript (`>=5.8.0 <6.1.0`, compatible avec `typescript-eslint`).
- **Moteur 3D & Animations** : `three` (`^0.187.0`), `@types/three` et `gsap` (`^3.15.1`) installés et prêts pour les phases suivantes.
- **Typage strict** : `strict: true`, `noImplicitAny: true`, `noUncheckedIndexedAccess: true`, `noUnusedLocals: true` et `noUnusedParameters: true` dans `tsconfig.app.json` et `tsconfig.node.json`.
- **Qualité de code** :
  - ESLint en configuration flat (`eslint.config.js`) avec `strictTypeChecked`, règles React Hooks / React Refresh et `@typescript-eslint/no-explicit-any: "error"`.
  - Prettier (`.prettierrc.json`) couplé à `eslint-config-prettier` pour éviter tout conflit de formatage.
- **Anti-flash au chargement** : `index.html` et `src/styles/global.css` initialisent immédiatement le fond sombre `#1b1b1b` et un viewport plein écran sans défilement parasite.

## 4. Commandes de vérification

- `npm run format:check` : vérifie le formatage Prettier sur l'ensemble du projet.
- `npm run format` : formate automatiquement les fichiers avec Prettier.
- `npm run lint` : exécute ESLint avec contrôle de types strict.
- `npm run build` : vérifie la compilation TypeScript (`tsc -b`) puis génère le bundle de production (`vite build`).
- `npm run dev` : lance le serveur de développement local Vite.

## 5. Points de vigilance (Performance & Accessibilité)

- **Séparation des données** : aucun contenu métier ou texte définitif du CV ne doit être codé en dur dans `src/scene/` ou `src/components/` ; tout devra transiter par `src/data/` lors des phases dédiées.
- **Gestion mémoire WebGL (à anticiper dès la Phase 1)** : les géométries, matériaux, textures et écouteurs (`resize`, pointeur) qui seront créés dans `src/scene/` devront être explicitement libérés au démontage React.
- **Accessibilité** : `index.html` définit `lang="fr"`, un titre descriptif et les variables CSS distinguent déjà les deux palettes (univers sombre `#1B1B1B` / univers lumineux `#F6F3EB`) pour préserver des contrastes élevés.
