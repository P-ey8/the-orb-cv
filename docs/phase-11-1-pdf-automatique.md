# Phase 11.1 — Génération automatique du CV PDF A4 via GitHub Actions & Téléchargement

## 1. Objectif et besoin

Centraliser les données du CV dans un fichier JSON propre et éditable directement depuis l'interface web de GitHub (`src/data/cvData.json`), générer automatiquement deux versions PDF A4 (classique et édition Stand) à chaque mise à jour via GitHub Actions, et proposer un téléchargement discret et harmonisé sur le site.

## 2. Architecture et fichiers créés / modifiés

- [src/data/cvData.json](file:///c:/dev/CV/src/data/cvData.json) & [src/data/cvData.ts](file:///c:/dev/CV/src/data/cvData.ts) :
  - migration complète des données placeholders dans `cvData.json` (identité d'en-tête, `standStats` et 7 `sections`) ;
  - ajout du champ optionnel `showInPdf?: boolean` sur chaque entrée (`CvSubcategoryEntry`) pour exclure facilement les contenus longs de la version papier A4 ;
  - typage strict TypeScript sans aucun `any` + utilitaire `getPdfDownloadDescriptor(variant)` résolvant dynamiquement l'URL et le nom du fichier (`CV_Pierre_EYSSERIC.pdf` ou `CV_Pierre_EYSSERIC_JOJO.pdf`).
- [src/components/PrintableCv.tsx](file:///c:/dev/CV/src/components/PrintableCv.tsx) & [src/styles/print-cv.css](file:///c:/dev/CV/src/styles/print-cv.css) :
  - gabarit HTML/CSS A4 sobre et ATS-friendly (`@page { size: A4 portrait; margin: 10mm; }`), accessible via `?print=cv&variant=classic` ou `?print=cv&variant=jojo` dans [src/App.tsx](file:///c:/dev/CV/src/App.tsx) sans initialiser WebGL ;
  - architecture modulaire par `data-pdf-variant` prête à accueillir deux designs papier sur-mesure (classique & JoJo avec diagramme radar Stand).
- [src/components/SectionTemplates.tsx](file:///c:/dev/CV/src/components/SectionTemplates.tsx) :
  - branchement du téléchargement dynamique sur les boutons existants dans **Profil** et **Contact**, servant automatiquement la version correspondant au thème actif (`CV_Pierre_EYSSERIC.pdf` ou `CV_Pierre_EYSSERIC_JOJO.pdf`).
- [scripts/generate-pdf.mjs](file:///c:/dev/CV/scripts/generate-pdf.mjs) & [.github/workflows/deploy.yml](file:///c:/dev/CV/.github/workflows/deploy.yml) :
  - serveur statique Node local éphémère + Playwright Chromium headless générant `dist/CV_Pierre_EYSSERIC.pdf` et `dist/CV_Pierre_EYSSERIC_JOJO.pdf` (option `--copy-public` disponible pour le dev local) ;
  - intégration complète dans GitHub Actions (`npx playwright install --with-deps chromium` puis `npm run generate:pdf` avant `actions/upload-pages-artifact@v3`).

## 3. Choix techniques

- **Mode impression par paramètre URL (`?print=cv&variant=...`)** : fonctionne nativement sur les sous-répertoires GitHub Pages (`/the-orb-cv/`) sans ajouter de routeur client et sans charger Three.js pendant la génération PDF.
- **Zéro panneau d'administration** : la mise à jour du CV s'effectue directement en éditant `src/data/cvData.json` sur GitHub, ce qui déclenche automatiquement le rebuild et la régénération des PDF.

## 4. Procédure pas-à-pas pour vérifier sur GitHub

1. **Valider et pousser la Phase 11.1 sur `main`** depuis `C:\dev\CV` :
   ```powershell
   git add .
   git commit -m "feat: add Phase 11.1 automated A4 PDF generation and download"
   git push origin main
   ```
2. **Suivre le workflow GitHub Actions** :
   - Ouvrir `https://github.com/P-ey8/the-orb-cv/actions`.
   - Cliquer sur l'exécution en cours de **Deploy THE ORB to GitHub Pages**.
   - Vérifier que les étapes **Build static bundle**, **Install Playwright Chromium for PDF generation**, **Generate A4 CV PDFs** (affichant `✓ PDF généré : CV_Pierre_EYSSERIC.pdf` et `✓ PDF généré : CV_Pierre_EYSSERIC_JOJO.pdf`) et **Deploy to GitHub Pages** passent toutes au vert (`✓`).
3. **Tester le téléchargement en ligne** :
   - Ouvrir `https://p-ey8.github.io/the-orb-cv/`.
   - Passer en univers lumineux (accès direct → thème **Solaire**), puis cliquer sur **« ↓ CV (PDF) »** en haut à droite (ou dans _Profil_ / _Contact_) : vérifier que `CV_Pierre_EYSSERIC.pdf` se télécharge et s'ouvre au format A4.
   - Optionnel : résoudre l'énigme pour activer le thème **Aura Stand** et cliquer à nouveau sur **« ↓ CV (PDF) »** : vérifier que `CV_Pierre_EYSSERIC_JOJO.pdf` (avec le radar Stand) se télécharge correctement.
4. **Test rapide en local (optionnel)** :
   ```powershell
   npx playwright install chromium
   npm run build
   npm run generate:pdf -- --copy-public
   ```
