# Phase 12.1 — Personnalisation du CV PDF Classique (Thème Solaire / Sable)

## 1. Objectif et besoin

Habiller la variante papier **Classique** du CV PDF (`CV_Pierre_EYSSERIC_FR.pdf` et `CV_Pierre_EYSSERIC_EN.pdf`) avec un design éditorial A4 Solaire / Sable fidèle à l'univers **THE ORB**, en extrayant exclusivement le style visuel du modèle fourni et en l'alimentant à 100 % depuis [src/data/cvData.json](file:///c:/dev/CV/src/data/cvData.json) (FR & EN).

## 2. Architecture et fichiers créés / modifiés

- [src/components/PrintableCvClassic.tsx](file:///c:/dev/CV/src/components/PrintableCvClassic.tsx) :
  - composant autonome dédié à la variante `classic` (laissant la variante `jojo` totalement isolée pour son futur design sur-mesure) ;
  - en-tête architectural avec halo solaire, anneau + cœur lumineux, pastille de statut, identité et métadonnées avec icônes SVG inline (localisation, email, LinkedIn, GitHub, TryHackMe) ;
  - bandeau Synthèse à barre verticale dorée ;
  - grille asymétrique 2 colonnes (`66mm 1fr`) :
    - **Sidebar sable** : Compétences extraites automatiquement en tags compacts (`.classic-tag` / `.classic-tag--highlight`), Certifications en cartes à bordure gauche dorée (`.classic-cert-item`), Centres d'intérêt (`.classic-interest-list`) ;
    - **Colonne principale** : Expériences et Formations en timeline verticale (`.classic-timeline`, pastille pleine `.is-current`, puces `›` avec mise en gras automatique avant `:`), Projets en grille 2 colonnes (`.classic-projects-grid`) ;
  - pied de page bilingue avec lien cliquable vers `p-ey8.github.io/the-orb-cv`.
- [src/components/PrintableCv.tsx](file:///c:/dev/CV/src/components/PrintableCv.tsx) : délégation de `variant === 'classic'` vers `<PrintableCvClassic locale={locale} />`.
- [src/styles/print-cv.css](file:///c:/dev/CV/src/styles/print-cv.css) : règles scopées `.print-cv-shell[data-pdf-variant='classic']`, `@page { size: A4 portrait; margin: 10mm 0 12mm 0; }` avec `@page :first { margin-top: 0; }` (en-tête plein cadre en page 1 et marges propres sur pages 2+), fond bicolore continu `66mm / 1fr`, typographie 100 % locale sans Google Fonts externe (conformité CSP & RGPD), disposition verticale titre + date sur les cartes Projets, et protections `break-inside: avoid`.
- [scripts/generate-pdf.mjs](file:///c:/dev/CV/scripts/generate-pdf.mjs) : injection du pied de page natif Playwright (`displayHeaderFooter: true`, `footerTemplate` bilingue FR/EN avec numérotation `pageNumber / totalPages`) tout en bas de **chaque page** du PDF classique.
- [src/components/PrintableCvClassic.tsx](file:///c:/dev/CV/src/components/PrintableCvClassic.tsx) : parseur équilibré de parenthèses, normalisation & capitalisation systématique des tags de compétences, et alternance régulière 1 tag sur 2 en couleur solaire.
- [src/data/i18n.ts](file:///c:/dev/CV/src/data/i18n.ts) : ajout des libellés bilingues du pied de page et de la section _Centres d'intérêt_ / _Interests_.

## 3. Choix techniques

- **Zéro texte codé en dur** : toute modification ultérieure dans `src/data/cvData.json` (FR ou EN, scores, expériences, `showInPdf`) met immédiatement à jour le rendu PDF classique via GitHub Actions.
- **Zéro police externe** : la pile locale `'Plus Jakarta Sans', 'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif` garantit zéro requête externe et zéro violation CSP.

## 4. Vérification & Mise en ligne

1. Pousser les changements sur `main` :
   ```powershell
   git add .
   git commit -m "feat: apply Solar/Sand A4 design to classic PDF resume (Phase 12.1)"
   git push origin main
   ```
2. Vérifier le passage au vert de **Deploy THE ORB to GitHub Pages** dans l'onglet **Actions**.
3. Sur `https://p-ey8.github.io/the-orb-cv/`, ouvrir **Profil** en **FR** puis en **EN** (thème Solaire) et télécharger `CV_Pierre_EYSSERIC_FR.pdf` et `CV_Pierre_EYSSERIC_EN.pdf` pour contrôler le rendu A4.
