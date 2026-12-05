# Phase 12.2 — Design du CV PDF A4 Édition Stand / JoJo (Royal Indigo & Or Impérial)

## 1. Besoin

Après la validation du thème Classique (Solaire / Sable) en Phase 12.1, appliquer le design sur-mesure **Royal Indigo & Or Impérial (Mode Stand)** à la variante PDF secrète **Édition Stand / JoJo** (`CV_Pierre_EYSSERIC_JOJO_FR.pdf` et `CV_Pierre_EYSSERIC_JOJO_EN.pdf`) :

- Extraire **uniquement le style visuel** (palette indigo profond `#0D0B1E` / `#131029`, accents or impérial `#F5B841` & violet Stand `#B565F2`, orbe éveillé `★`, filigranes `ゴゴゴゴ`, timelines à losanges dorés, badges `TO BE CONTINUED ➔`) tout en conservant une alimentation **100 % dynamique depuis `src/data/cvData.json`** (FR & EN, y compris le radar hexagonal `standStats` à 6 axes, zéro texte codé en dur).
- Utiliser exclusivement des **polices système locales** (zéro requête Google Fonts) afin de respecter la CSP de production et la conformité RGPD.
- Appliquer dès le départ l'ensemble des correctifs multi-pages validés sur le thème Classique :
  - en-tête plein cadre sur la page 1 (`0mm` de marge haute),
  - marge haute bicolore répétée (`8mm`) sur les pages 2+ avec filet vertical vectoriel aligné au pixel près (`68mm`),
  - prolongement continu des deux colonnes et du filet vertical jusqu'en bas de la dernière page,
  - pied de page natif Playwright collé tout en bas de chaque page (`TO BE CONTINUED ➔` + pagination `pageNumber / totalPages`) sans bande blanche en dessous,
  - tags de compétences unifiés avec alternance 1 sur 2 en doré, et cartes projets empilées verticalement (titre pleine largeur + badge date en dessous).

---

## 2. Approche technique

- **Mutualisation des helpers PDF** : extraction des utilitaires communs (`filterForPdf`, `splitColonLead`, `extractSkillTags`, `formatLinkDisplay`) dans `src/utils/printCvHelpers.ts`, partagés entre `PrintableCvClassic.tsx` et `PrintableCvJojo.tsx`.
- **Composant dédié `PrintableCvJojo.tsx`** :
  - Routage propre dans `PrintableCv.tsx` (`variant === 'jojo'` → `<PrintableCvJojo />`, `variant === 'classic'` → `<PrintableCvClassic />`) avec synchronisation de `document.documentElement.dataset.printVariant`.
  - Diagramme radar hexagonal SVG dynamique (`StandRadarPrintSvg`) calculant les 4 anneaux concentriques, le polygone doré et les 6 sommets/rangs (`[A]`, `[B]`, `[C]`) directement depuis `doc.standStats` (FR & EN).
  - Table d'enveloppe `.jojo-body-table` (`border-collapse: separate; border-spacing: 0`) avec `<thead>` bicolore de `8mm` répété automatiquement par Chromium sur les pages 2+.
- **Styles cloisonnés & alignement vectoriel** (`src/styles/print-cv.css`) :
  - Tous les styles JoJo sont scopés sous `.print-cv-shell[data-pdf-variant='jojo']` afin de garantir zéro régression sur la variante Classique.
  - Utilisation d'une couleur pleine unifiée (`#332551`, équivalent exact de `rgba(199, 125, 255, 0.2)` sur `#131029`) pour la bordure droite (`border-right: 1px solid #332551`, `box-sizing: border-box` sur `68mm`) ET le dégradé `@media print` de prolongement (`calc(68mm - 1px)` → `68mm`), garantissant un alignement exact à `0px` sur toutes les pages.
  - Suppression des règles héritées inutilisées de l'ancien squelette générique.
- **Pied de page Playwright dédié (`scripts/generate-pdf.mjs`)** :
  - Ajout de `buildJojoFooterTemplate(lang)` avec `<style>#header, #footer { padding: 0 !important; margin: 0 !important; }</style>`, barre indigo foncé (`#131029`), filet supérieur doré subtil, pagination native et flèche dorée `TO BE CONTINUED ➔`.

---

## 3. Développement

Fichiers créés ou modifiés :

- `src/utils/printCvHelpers.ts` (création) : helpers partagés de filtrage PDF, séparation `libellé : détail`, découpage propre des tags de compétences (parenthèses imbriquées équilibrées + capitalisation + alternance 1/2) et formatage des liens.
- `src/components/PrintableCvJojo.tsx` (création) : gabarit A4 complet Royal Indigo & Or Impérial + `StandRadarPrintSvg` 100 % piloté par `cvData.json`.
- `src/components/PrintableCvClassic.tsx` (mise à jour) : import des helpers mutualisés depuis `src/utils/printCvHelpers.ts`.
- `src/components/PrintableCv.tsx` (mise à jour) : routage propre vers `PrintableCvClassic` et `PrintableCvJojo`.
- `src/data/i18n.ts` (mise à jour) : ajout des libellés `standTypeBadge` et `standArsenalHeading` (`Arsenal Technique` / `Technical Arsenal`).
- `src/styles/print-cv.css` (mise à jour) : feuille de style complète `[data-pdf-variant='jojo']`, prolongement bicolore `@media print` à `68mm` et nettoyage des anciennes règles génériques.
- `scripts/generate-pdf.mjs` (mise à jour) : ajout de `buildJojoFooterTemplate(lang)` et support de `PLAYWRIGHT_CHROME_PATH` pour la génération et vérification locale.

---

## 4. Test

1. **Qualité de code & Build** :
   - `npm run format:check` : 100 % conforme Prettier.
   - `node --check scripts/generate-pdf.mjs` : syntaxe valide.
   - `npm run lint` (`eslint .`) : 0 erreur, 0 avertissement.
   - `npm run build` (`tsc -b && vite build`) : compilation TypeScript strict et bundle Vite réussis sans avertissement.
2. **Génération & Inspection visuelle réelle des PDF** :
   - Génération locale des 4 PDF (`CV_Pierre_EYSSERIC_FR.pdf`, `CV_Pierre_EYSSERIC_JOJO_FR.pdf`, `CV_Pierre_EYSSERIC_EN.pdf`, `CV_Pierre_EYSSERIC_JOJO_EN.pdf`) via Playwright + Chrome.
   - Inspection page par page des PDF générés :
     - **JoJo FR & EN (3 pages chacun)** : en-tête royal plein cadre sur la page 1, carte `STAND: THE ORB` sur une ligne avec radar hexagonal net et lisible (tous les 6 axes complets sans troncature ni débordement), marges hautes sombres bicolores sur les pages 2 et 3, filet vertical aligné au pixel de haut en bas (y compris sous _Centres d'intérêt_ / _Interests_ sur la page 3), pied de page `TO BE CONTINUED ➔` collé tout en bas de chaque page sans marge blanche.
     - **Classique FR (3 pages)** : vérification de non-régression complète validée.

---

## 5. Documentation

- Création de cette fiche de suivi : `docs/phase-12-2-design-pdf-jojo.md`.
