# Phase 11 — CI/CD GitHub Actions, Déploiement GitHub Pages & Mentions légales

## 1. Objectif et besoin

Automatiser la vérification qualité (`format:check`, `lint`, `tsc -b`, `vite build`) et le déploiement continu du site statique **THE ORB** sur **GitHub Pages** à chaque `push` sur la branche `main`, tout en ajoutant une politique **Content-Security-Policy (CSP)** statique et une vue complète de **Mentions légales** conforme LCEN / RGPD.

## 2. Architecture et fichiers créés / modifiés

- [.github/workflows/deploy.yml](file:///c:/dev/CV/.github/workflows/deploy.yml) :
  - pipeline GitHub Actions déclenché sur `push` vers `main` et manuellement via `workflow_dispatch` ;
  - permissions minimales (`contents: read`, `pages: write`, `id-token: write`) et groupe de concurrence `pages` ;
  - job `build` : Node.js 22 avec cache npm → `npm ci` → `npm run format:check` → `npm run lint` → `npm run build` avec `VITE_BASE_PATH=/${{ github.event.repository.name }}/` → `actions/configure-pages@v5` + `actions/upload-pages-artifact@v3` (`./dist`) ;
  - job `deploy` : publication officielle sur l'environnement `github-pages` via `actions/deploy-pages@v4`.
- [vite.config.ts](file:///c:/dev/CV/vite.config.ts) :
  - configuration dynamique `base: process.env.VITE_BASE_PATH ?? './'` (compatible local, GitHub Pages `/the-orb-cv/` et domaine personnalisé) ;
  - plugin Vite `injectProductionCspPlugin` (`apply: 'build'`) injectant la balise `<meta http-equiv="Content-Security-Policy">` stricte uniquement dans `dist/index.html` afin de préserver le HMR de Vite en développement local.
- [index.html](file:///c:/dev/CV/index.html) :
  - chemin relatif `./favicon.svg` compatible sous-répertoire GitHub Pages ;
  - métadonnées de sécurité et de présentation (`referrer: no-referrer`, `theme-color`, `description`).
- [src/components/LegalNoticeModal.tsx](file:///c:/dev/CV/src/components/LegalNoticeModal.tsx), [src/components/SectionTemplates.tsx](file:///c:/dev/CV/src/components/SectionTemplates.tsx) & [src/styles/global.css](file:///c:/dev/CV/src/styles/global.css) :
  - modale complète et accessible (`role="dialog"`, `aria-modal="true"`, fermeture `Échap` ou clic extérieur, restauration du focus sur le bouton déclencheur) couvrant l'éditeur, l'hébergeur GitHub Pages, l'absence de traceurs/cookies (RGPD + usage strictement local de `localStorage`), la propriété intellectuelle et les liens externes.

## 3. Choix techniques

- **CSP compatible WebGL & SVG canvas** : `img-src 'self' data: blob:` autorise le chargement des 9 symboles SVG rasterisés via `URL.createObjectURL(blob)` dans Three.js, tandis que `script-src 'self'` et `object-src 'none'` bloquent tout script tiers ou inline en production.
- **Zéro secret requis** : le déploiement repose sur le jeton OIDC natif (`id-token: write`) de GitHub Actions.

## 4. Checklist de tests pré-déploiement

- [x] `npm run format:check` passe sans écart.
- [x] `npm run lint` (ESLint strict TypeScript, zéro `any`) passe avec 0 erreur et 0 avertissement.
- [x] `VITE_BASE_PATH='/the-orb-cv/' npm run build` génère `dist/index.html` avec la CSP statique et les chemins `/the-orb-cv/assets/...`.
- [ ] Vérifier en local (`npm run preview`) :
  - affichage du guide d'accueil en 3 étapes puis mémorisation au rechargement ;
  - accès direct par clic sur la sphère solaire ou `Tab` + `Entrée` ;
  - déploiement et résolution des 9 symboles → transition spectaculaire → Mode Aura Stand + radar ;
  - ouverture et fermeture (`Échap`) de la modale **Mentions légales** depuis la section **Contact** ;
  - absence totale d'erreur ou de violation CSP dans la console navigateur.

## 5. Guide pas-à-pas pour activer GitHub Pages

1. **Valider et pousser les changements sur `main`** depuis `C:\dev\CV` :
   ```powershell
   git status
   git add .
   git commit -m "feat: add Phase 11 GitHub Actions deployment, CSP and legal notices"
   git push origin main
   ```
2. **Ouvrir le dépôt sur GitHub** : `https://github.com/P-ey8/the-orb-cv`.
3. **Activer GitHub Pages via GitHub Actions** :
   - Aller dans **Settings** (onglet _Paramètres_ en haut du dépôt).
   - Dans le menu latéral gauche, cliquer sur **Pages** (section _Code and automation_).
   - Sous **Build and deployment → Source**, sélectionner **GitHub Actions** (et non _Deploy from a branch_).
4. **Suivre l'exécution du workflow** :
   - Ouvrir l'onglet **Actions** en haut du dépôt.
   - Cliquer sur le workflow **Deploy THE ORB to GitHub Pages** (s'il ne s'est pas lancé automatiquement avant l'activation de Pages, cliquer sur **Run workflow → Run workflow** sur la branche `main`).
   - Attendre que les deux jobs **build** et **deploy** passent au vert (`✓`).
5. **Vérifier le site en ligne** :
   - Ouvrir l'URL publiée par GitHub Pages : `https://p-ey8.github.io/the-orb-cv/`.
   - Ouvrir la console développeur (`F12`) pour confirmer qu'aucun asset (JS, CSS, favicon, textures SVG) ne retourne de `404` ni d'avertissement CSP.
