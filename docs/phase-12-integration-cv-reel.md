# Phase 12 — Intégration du CV réel de Pierre Eysseric (FR & EN)

## 1. Objectif et besoin

Remplacer intégralement les données placeholders par le parcours réel, exhaustif et dédoublonné de **Pierre Eysseric** issu de [cv_complet_pierre_eysseric.md](file:///c:/dev/CV/docs/cv_complet_pierre_eysseric.md) en français et en anglais, tout en préservant la traçabilité des sources d'acquisition de chaque compétence et l'édition simplifiée directement sur GitHub.

## 2. Fichiers modifiés

- [src/data/cvData.json](file:///c:/dev/CV/src/data/cvData.json) :
  - **Identité & liens réels** : `Pierre EYSSERIC`, _Technicien Réseaux, Systèmes & Support IT_, Avignon (84), `p.eysseric@gmail.com`, LinkedIn, GitHub (`https://github.com/P-ey8`) et TryHackMe (`https://tryhackme.com/p/GoGiRe`).
  - **Schéma Stand Stats (6 axes, FR & EN)** :
    - _Réseaux & Infra_ : **A** (`0.92`)
    - _Analyse & Triage_ : **A** (`0.88`)
    - _Pilotage & Pédagogie_ : **A** (`0.86`)
    - _Systèmes & Ops_ : **B** (`0.80`)
    - _Défense & Cyber_ : **B** (`0.80`)
    - _Scripting & Dev_ : **B** (`0.74`)
  - **7 sections complètes & filtrage `showInPdf`** :
    - _Profil_ (Synthèse, TryHackMe SOC Level 1, Centres d'intérêt) — tous inclus dans le PDF.
    - _Expériences_ : Smef Azur (CDI, depuis nov. 2026) et CTI Sophia-Antipolis / Assurance Maladie (Alternance 2 ans, sept. 2024 – août 2026) inclus dans le PDF ; Pré-BUT/Stage Mairie et Stage Arthropologia visibles sur le site (`showInPdf: false`).
    - _Formations_ : BUT R&T Parcours Cybersécurité (2023–2026) et Licence SVT (2022).
    - _Projets_ : 7 projets complets sur le site, dont 5 inclus dans le PDF (TryHackMe SOC, Simulation CHSF, Infra multi-sites, Pentest & Audit web, Projet Checklist Thales Alenia Space).
    - _Compétences_ : 6 onglets (5 Hard Skills + Soft Skills) avec champ `sources` conservant l'origine exacte de chaque compétence.
    - _Certifications_ : Stormshield CSNA (2026), Cisco CCNA 1–3 v7 (2024–2025), TOEIC (2026) & Projet Voltaire (2024) avec emplacements `[à compléter]` / `[to be completed]` prêts pour les scores.
    - _Contact_ : liens directs fonctionnels (`mailto:`, LinkedIn, GitHub, TryHackMe), téléchargement des 4 PDF et modale légale.
- [src/types/orb.ts](file:///c:/dev/CV/src/types/orb.ts), [src/components/SectionTemplates.tsx](file:///c:/dev/CV/src/components/SectionTemplates.tsx), [src/components/PrintableCv.tsx](file:///c:/dev/CV/src/components/PrintableCv.tsx), [src/styles/global.css](file:///c:/dev/CV/src/styles/global.css) & [src/styles/print-cv.css](file:///c:/dev/CV/src/styles/print-cv.css) :
  - prise en charge typée et affichage des micro-badges `sources` sur les cartes de compétences (thèmes Solaire, Aura Stand et gabarit Print A4).

## 3. Comment modifier ton CV plus tard en 1 minute

1. Ouvre [src/data/cvData.json](file:///c:/dev/CV/src/data/cvData.json) sur GitHub (ou en local) et clique sur l'icône **Modifier (✏️)**.
2. Mets à jour les textes dans `"fr"` et `"en"` :
   - **Scores TOEIC / Voltaire** : recherche `[à compléter]` (FR) et `[to be completed]` (EN).
   - **Filtrage PDF papier** : passe `"showInPdf": true` ou `false` sur n'importe quelle entrée.
   - **Schéma Stand Stats** : ajuste `"rank"` (`"E"` → `"A"`) et `"value"` (`0.2` → `1.0`).
3. Valide le commit sur `main` : GitHub Actions vérifie le projet, publie le site à jour **et régénère automatiquement les 4 CV PDF A4**.
