# Phase 11.2 — Mode Bilingue FR / EN (Interface, Contenu & PDF)

## 1. Objectif et besoin

Permettre aux recruteurs francophones et anglophones de basculer à tout moment l'ensemble du site **THE ORB** — interface, guide d'accueil, noms des 9 symboles, navigation, contenus structurés du CV, mentions légales et fichiers PDF téléchargeables — entre le **Français (FR)** et l'**Anglais (EN)**.

## 2. Architecture et fichiers créés / modifiés

- [src/types/orb.ts](file:///c:/dev/CV/src/types/orb.ts) & [src/data/i18n.ts](file:///c:/dev/CV/src/data/i18n.ts) :
  - ajout du type strict `Locale = 'fr' | 'en'` et de `LocalizedCvDataDocument = Record<Locale, CvDataDocument>` ;
  - dictionnaire complet et typé `UI_COPY` couvrant 100 % des textes d'interface en français et en anglais (guide d'accueil, consignes de l'Orbe, noms sobres des 9 symboles sans spoiler, catégories, boutons, radar Stand Stats, mentions légales et titres PDF) ;
  - détection automatique de la langue du navigateur au premier chargement (`detectInitialLocale()`, fallback `fr`) et sauvegarde en `localStorage` (`the-orb-locale`).
- [src/data/cvData.json](file:///c:/dev/CV/src/data/cvData.json) & [src/data/cvData.ts](file:///c:/dev/CV/src/data/cvData.ts) :
  - structuration bilingue racine `{ "fr": { ... }, "en": { ... } }` conservant les mêmes identifiants de sous-catégories afin qu'un changement de langue en cours de lecture maintienne l'utilisateur sur la même entrée ;
  - mise à jour de `getCvDocument(locale)` et `getPdfDownloadDescriptor(variant, locale)` vers les 4 fichiers générés (`CV_Pierre_EYSSERIC_FR.pdf`, `CV_Pierre_EYSSERIC_JOJO_FR.pdf`, `CV_Pierre_EYSSERIC_EN.pdf`, `CV_Pierre_EYSSERIC_JOJO_EN.pdf`).
- [src/components/LanguageSwitcher.tsx](file:///c:/dev/CV/src/components/LanguageSwitcher.tsx) & [src/styles/global.css](file:///c:/dev/CV/src/styles/global.css) :
  - sélecteur minimaliste `FR / EN` fixé en haut à droite, harmonisé aux 3 ambiances (**Sombre**, **Solaire**, **Aura Stand**) et conçu pour ne jamais chevaucher le badge Joestar ni la sphère raccourci.
- Composants localisés sans duplication :
  - [src/App.tsx](file:///c:/dev/CV/src/App.tsx) (synchronisation de `document.documentElement.lang` + support `?print=cv&variant=classic|jojo&lang=fr|en`) ;
  - [src/components/PuzzleHud.tsx](file:///c:/dev/CV/src/components/PuzzleHud.tsx), [src/components/WelcomeTutorial.tsx](file:///c:/dev/CV/src/components/WelcomeTutorial.tsx), [src/components/RadialNavMenu.tsx](file:///c:/dev/CV/src/components/RadialNavMenu.tsx), [src/components/SubcategoryMenu.tsx](file:///c:/dev/CV/src/components/SubcategoryMenu.tsx), [src/components/SectionTemplates.tsx](file:///c:/dev/CV/src/components/SectionTemplates.tsx), [src/components/StandStatsRadar.tsx](file:///c:/dev/CV/src/components/StandStatsRadar.tsx), [src/components/LegalNoticeModal.tsx](file:///c:/dev/CV/src/components/LegalNoticeModal.tsx), [src/components/PrintableCv.tsx](file:///c:/dev/CV/src/components/PrintableCv.tsx).
- [scripts/generate-pdf.mjs](file:///c:/dev/CV/scripts/generate-pdf.mjs) :
  - génération automatique des **4 variantes PDF A4** (`FR`/`EN` × `classic`/`jojo`) dans `dist/` lors de chaque déploiement GitHub Actions.

## 3. Choix techniques

- **Zéro dépendance i18n lourde** : un dictionnaire TypeScript strict (`UI_COPY`) garantit à la compilation qu'aucune clé de traduction ne manque en `fr` ou en `en`, sans alourdir le bundle.
- **Scène 3D totalement découplée** : basculer entre `FR` et `EN` met à jour instantanément toute l'UI sans réinitialiser la scène Three.js ni l'état de l'énigme.

## 4. Procédure pas-à-pas pour tester sur GitHub

1. **Valider et pousser la Phase 11.2 sur `main`** depuis `C:\dev\CV` :
   ```powershell
   git add .
   git commit -m "feat: add Phase 11.2 bilingual FR/EN mode and 4 PDF variants"
   git push origin main
   ```
2. **Vérifier le workflow GitHub Actions** :
   - Ouvrir `https://github.com/P-ey8/the-orb-cv/actions` et cliquer sur le run **Deploy THE ORB to GitHub Pages**.
   - Dans l'étape **Generate A4 CV PDFs**, vérifier l'apparition des 4 lignes :
     - `✓ PDF généré : CV_Pierre_EYSSERIC_FR.pdf`
     - `✓ PDF généré : CV_Pierre_EYSSERIC_JOJO_FR.pdf`
     - `✓ PDF généré : CV_Pierre_EYSSERIC_EN.pdf`
     - `✓ PDF généré : CV_Pierre_EYSSERIC_JOJO_EN.pdf`
3. **Tester la bascule FR / EN et les PDF en ligne** sur `https://p-ey8.github.io/the-orb-cv/` :
   - Sur l'écran sombre, basculer `FR / EN` en haut à droite et vérifier que le guide, la consigne basse et les noms des 9 symboles changent immédiatement.
   - Passer en univers lumineux, ouvrir **Profil** en `FR` → télécharger `CV_Pierre_EYSSERIC_FR.pdf`.
   - Basculer en `EN` → vérifier la traduction instantanée des catégories, onglets, mentions légales, puis télécharger `CV_Pierre_EYSSERIC_EN.pdf` (et les variantes `_JOJO_FR.pdf` / `_JOJO_EN.pdf` en mode Aura Stand).
   - Recharger la page (`F5`) pour confirmer que la langue choisie est bien conservée.
