import type { Locale, NavCategoryId } from '../types/orb';

const LOCALE_STORAGE_KEY = 'the-orb-locale';

export interface LegalSectionCopy {
  heading: string;
  paragraphs: readonly string[];
}

export interface UiCopy {
  languageSwitcher: {
    groupLabel: string;
    switchToFr: string;
    switchToEn: string;
  };
  skipLinks: {
    toSection: string;
    toNav: string;
  };
  announcements: {
    puzzleSolved: string;
    directUnlocked: string;
    standEnabled: string;
    solarEnabled: string;
    returnedDark: string;
    localeSwitched: string;
  };
  hud: {
    regionLabel: string;
    doubleClick: string;
    doubleTap: string;
    directAccessLabel: string;
    replayGuideLabel: string;
    replayGuideTooltip: string;
    symbolNames: Record<string, string>;
  };
  tutorial: {
    stepAria: (current: number, total: number) => string;
    skip: string;
    back: string;
    step0Eyebrow: string;
    step0Title: string;
    step0Text: string;
    step0Cta: string;
    step1Eyebrow: string;
    step1Title: string;
    step1TextBeforeHighlight: string;
    step1Highlight: string;
    step1TextMiddle: string;
    step1KeyEnter: string;
    step1TextAfter: string;
    step1Cta: string;
    step2Eyebrow: string;
    step2Title: string;
    step2VerbMouse: string;
    step2VerbTouch: string;
    step2TextBeforeHighlight: string;
    step2Highlight: string;
    step2TextAfter: string;
    step2Cta: string;
  };
  nav: {
    mainAriaLabel: string;
    standRegionLabel: string;
    standBadge: string;
    switchToSolar: string;
    switchToStand: string;
    returnDarkLabel: string;
    categories: Record<NavCategoryId, string>;
  };
  section: {
    regionPrefix: string;
    eyebrow: string;
    entrySingular: string;
    entryPlural: string;
    scrollablePrefix: string;
    tabsPrefix: string;
    emptyPrefix: string;
    emptySuffix: string;
    recenterOrb: string;
    tbcAriaLabel: string;
    prevLabel: string;
    nextLabel: string;
    prevAriaPrefix: string;
    nextAriaPrefix: string;
    highlightsProfile: string;
    highlightsExperience: string;
    highlightsEducation: string;
    highlightsProject: string;
    downloadPdfClassic: string;
    downloadPdfStand: string;
    openLegalNotice: string;
  };
  standRadar: {
    eyebrow: string;
    badge: string;
    ariaLabel: string;
  };
  legalModal: {
    eyebrow: string;
    title: string;
    close: string;
    closeAria: string;
    sections: readonly LegalSectionCopy[];
  };
  printCv: {
    standKicker: string;
    standTypeBadge: string;
    standArsenalHeading: string;
    titleSuffixClassic: string;
    titleSuffixStand: string;
    footerGenerated: string;
    footerPortfolio: string;
    headings: {
      profile: string;
      experiences: string;
      education: string;
      projects: string;
      skills: string;
      certifications: string;
      interests: string;
    };
  };
}

export const UI_COPY: Record<Locale, UiCopy> = {
  fr: {
    languageSwitcher: {
      groupLabel: 'Choix de la langue',
      switchToFr: 'Passer en français',
      switchToEn: 'Switch to English',
    },
    skipLinks: {
      toSection: 'Aller au contenu de la section active',
      toNav: 'Aller à la navigation principale du CV',
    },
    announcements: {
      puzzleSolved:
        'Énigme résolue. Mode Stand débloqué. Navigation principale du CV disponible.',
      directUnlocked:
        'Univers lumineux ouvert. Navigation principale du CV disponible.',
      standEnabled: 'Thème Aura Stand activé.',
      solarEnabled: 'Thème Solaire activé.',
      returnedDark: "Retour à l'univers sombre.",
      localeSwitched: 'Langue basculée en français.',
    },
    hud: {
      regionLabel: "Navigation d'accueil",
      doubleClick: 'Double-cliquez sur la sphère',
      doubleTap: 'Double-tapez sur la sphère',
      directAccessLabel: 'Accéder directement au CV',
      replayGuideLabel: 'Afficher le guide de bienvenue',
      replayGuideTooltip: 'Afficher le guide',
      symbolNames: {
        'stone-mask': 'Masque de pierre',
        'red-aja': 'Pierre rouge',
        'tarot-star': 'Carte de tarot',
        'stand-arrow': 'Flèche',
        ladybug: 'Coccinelle',
        butterfly: 'Papillon',
        horse: 'Cheval',
        anchor: 'Ancre',
        volcano: 'Volcan',
      },
    },
    tutorial: {
      stepAria: (current, total) =>
        `Étape ${String(current)} sur ${String(total)}`,
      skip: 'Passer',
      back: '← Retour',
      step0Eyebrow: 'Bienvenue · THE ORB',
      step0Title:
        "Bonjour, je m'appelle Pierre Eysseric, et bienvenue sur mon CV.",
      step0Text:
        "Deux chemins s'offrent à vous pour découvrir mon parcours : un accès immédiat, ou un passage plus mystérieux.",
      step0Cta: 'Découvrir →',
      step1Eyebrow: '01 · Le chemin direct',
      step1Title: 'Accéder rapidement au CV',
      step1TextBeforeHighlight: 'À tout moment, cliquez sur la ',
      step1Highlight: 'sphère lumineuse en bas à droite',
      step1TextMiddle: ' — ou appuyez sur ',
      step1KeyEnter: 'Entrée',
      step1TextAfter: " au clavier — pour ouvrir directement l'ensemble du CV.",
      step1Cta: 'Suivant →',
      step2Eyebrow: '02 · Le chemin caché',
      step2Title: 'Une énigme pour les connaisseurs',
      step2VerbMouse: 'Un double-clic',
      step2VerbTouch: 'Un double-tap',
      step2TextBeforeHighlight: ' sur la sphère centrale révèle ',
      step2Highlight: '9 symboles gravés',
      step2TextAfter:
        '. Si vous reconnaissez leur origine, reliez-les dans le bon ordre pour éveiller un accès secret…',
      step2Cta: 'Explorer la sphère',
    },
    nav: {
      mainAriaLabel: 'Navigation principale du CV',
      standRegionLabel: 'Mode Stand débloqué et sélecteur de thème',
      standBadge: 'Lignée Joestar · Mode Stand',
      switchToSolar: 'Thème Solaire',
      switchToStand: 'Thème Aura Stand',
      returnDarkLabel: "Revenir à l'écran sombre",
      categories: {
        profil: 'Profil',
        experiences: 'Expériences',
        formations: 'Formations',
        projets: 'Projets',
        competences: 'Compétences',
        certifications: 'Certifications',
        contact: 'Contact',
      },
    },
    section: {
      regionPrefix: 'Section',
      eyebrow: 'Section active',
      entrySingular: 'entrée',
      entryPlural: 'entrées',
      scrollablePrefix: 'Contenu défilable de la section',
      tabsPrefix: 'Sous-catégories de',
      emptyPrefix: 'Aucune sous-catégorie définie dans',
      emptySuffix: 'pour cette section.',
      recenterOrb: 'Recentrer la sphère',
      tbcAriaLabel: 'To Be Continued — Recentrer la sphère',
      prevLabel: '← Précédent',
      nextLabel: 'Suivant →',
      prevAriaPrefix: 'Entrée précédente :',
      nextAriaPrefix: 'Entrée suivante :',
      highlightsProfile: 'Points clés',
      highlightsExperience: 'Missions & réalisations',
      highlightsEducation: 'Axes de formation',
      highlightsProject: 'Livrables',
      downloadPdfClassic: 'Télécharger le CV (PDF)',
      downloadPdfStand: 'Télécharger le CV (PDF · Édition Stand)',
      openLegalNotice: 'Consulter les mentions légales',
    },
    standRadar: {
      eyebrow: 'Stand Stats · Profil Technique',
      badge: 'Mode Stand',
      ariaLabel:
        'Diagramme radar hexagonal des compétences clés (style Stand Stats)',
    },
    legalModal: {
      eyebrow: 'Informations réglementaires',
      title: 'Mentions légales',
      close: 'Fermer ✕',
      closeAria: 'Fermer les mentions légales',
      sections: [
        {
          heading: '1. Éditeur du site',
          paragraphs: [
            'Ce site web (THE ORB) est un curriculum vitae interactif personnel et non commercial édité par Pierre Eysseric. Pour toute demande, vous pouvez utiliser les moyens de contact indiqués dans la rubrique Contact.',
          ],
        },
        {
          heading: '2. Hébergement',
          paragraphs: [
            'Ce site statique est hébergé gratuitement par GitHub Pages, un service fourni par GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis (pages.github.com).',
          ],
        },
        {
          heading: '3. Données personnelles & cookies (RGPD)',
          paragraphs: [
            "Ce site est entièrement statique : il ne dispose d'aucune base de données, n'utilise aucun formulaire serveur, ne dépose aucun cookie publicitaire ni traceur analytique et ne collecte aucune donnée personnelle.",
            "Seules des préférences techniques locales (localStorage : affichage du guide d'accueil et choix de langue) sont enregistrées dans votre navigateur. Ces informations restent strictement sur votre appareil et peuvent être supprimées à tout moment.",
          ],
        },
        {
          heading: '4. Propriété intellectuelle',
          paragraphs: [
            "Le code source, la mise en scène 3D, les shaders et les textes de présentation de ce CV sont la propriété de Pierre Eysseric, sauf mention contraire. Les clins d'œil culturels intégrés à l'énigme d'entrée constituent un hommage strictement non commercial ; les œuvres et marques associées demeurent la propriété exclusive de leurs ayants droit respectifs.",
          ],
        },
        {
          heading: '5. Liens externes',
          paragraphs: [
            "Les liens hypertextes présents dans le CV redirigent vers des plateformes tierces (GitHub, LinkedIn, etc.). L'éditeur n'exerce aucun contrôle sur ces sites externes et décline toute responsabilité quant à leur contenu.",
          ],
        },
      ],
    },
    printCv: {
      standKicker: 'Lignée Joestar · Édition Stand',
      standTypeBadge: 'Cyber · Infra',
      standArsenalHeading: 'Arsenal Technique',
      titleSuffixClassic: 'CV',
      titleSuffixStand: 'CV (Édition Stand)',
      footerGenerated: 'CV généré automatiquement depuis',
      footerPortfolio: 'Portfolio interactif :',
      headings: {
        profile: 'Profil',
        experiences: 'Expériences professionnelles',
        education: 'Formations',
        projects: 'Réalisations & Projets techniques',
        skills: 'Compétences',
        certifications: 'Certifications',
        interests: "Centres d'intérêt",
      },
    },
  },
  en: {
    languageSwitcher: {
      groupLabel: 'Language selector',
      switchToFr: 'Switch to French',
      switchToEn: 'Switch to English',
    },
    skipLinks: {
      toSection: 'Skip to active section content',
      toNav: 'Skip to main resume navigation',
    },
    announcements: {
      puzzleSolved:
        'Puzzle solved. Stand Mode unlocked. Main resume navigation is now available.',
      directUnlocked:
        'Luminous universe opened. Main resume navigation is now available.',
      standEnabled: 'Aura Stand theme enabled.',
      solarEnabled: 'Solar theme enabled.',
      returnedDark: 'Returned to the dark universe.',
      localeSwitched: 'Language switched to English.',
    },
    hud: {
      regionLabel: 'Landing navigation',
      doubleClick: 'Double-click the sphere',
      doubleTap: 'Double-tap the sphere',
      directAccessLabel: 'Go directly to the resume',
      replayGuideLabel: 'Show welcome guide',
      replayGuideTooltip: 'Show guide',
      symbolNames: {
        'stone-mask': 'Stone Mask',
        'red-aja': 'Crimson Stone',
        'tarot-star': 'Tarot Card',
        'stand-arrow': 'Arrow',
        ladybug: 'Ladybug',
        butterfly: 'Butterfly',
        horse: 'Horse',
        anchor: 'Anchor',
        volcano: 'Volcano',
      },
    },
    tutorial: {
      stepAria: (current, total) =>
        `Step ${String(current)} of ${String(total)}`,
      skip: 'Skip',
      back: '← Back',
      step0Eyebrow: 'Welcome · THE ORB',
      step0Title:
        'Hello, my name is Pierre Eysseric, and welcome to my interactive resume.',
      step0Text:
        'Two paths are open to explore my background: immediate direct access, or a more mysterious passage.',
      step0Cta: 'Explore →',
      step1Eyebrow: '01 · The direct path',
      step1Title: 'Quick access to the resume',
      step1TextBeforeHighlight: 'At any time, click the ',
      step1Highlight: 'luminous sphere at the bottom right',
      step1TextMiddle: ' — or press ',
      step1KeyEnter: 'Enter',
      step1TextAfter: ' on your keyboard — to open the full resume right away.',
      step1Cta: 'Next →',
      step2Eyebrow: '02 · The hidden path',
      step2Title: 'A riddle for connoisseurs',
      step2VerbMouse: 'Double-clicking',
      step2VerbTouch: 'Double-tapping',
      step2TextBeforeHighlight: ' the central sphere reveals ',
      step2Highlight: '9 engraved symbols',
      step2TextAfter:
        '. If you recognize their origin, connect them in the right order to awaken a secret access…',
      step2Cta: 'Explore the sphere',
    },
    nav: {
      mainAriaLabel: 'Main resume navigation',
      standRegionLabel: 'Stand Mode unlocked and theme switcher',
      standBadge: 'Joestar Lineage · Stand Mode',
      switchToSolar: 'Solar Theme',
      switchToStand: 'Aura Stand Theme',
      returnDarkLabel: 'Return to the dark screen',
      categories: {
        profil: 'Profile',
        experiences: 'Experience',
        formations: 'Education',
        projets: 'Projects',
        competences: 'Skills',
        certifications: 'Certifications',
        contact: 'Contact',
      },
    },
    section: {
      regionPrefix: 'Section',
      eyebrow: 'Active section',
      entrySingular: 'entry',
      entryPlural: 'entries',
      scrollablePrefix: 'Scrollable content for section',
      tabsPrefix: 'Subcategories for',
      emptyPrefix: 'No subcategory defined in',
      emptySuffix: 'for this section.',
      recenterOrb: 'Recenter sphere',
      tbcAriaLabel: 'To Be Continued — Recenter sphere',
      prevLabel: '← Previous',
      nextLabel: 'Next →',
      prevAriaPrefix: 'Previous entry:',
      nextAriaPrefix: 'Next entry:',
      highlightsProfile: 'Key highlights',
      highlightsExperience: 'Responsibilities & achievements',
      highlightsEducation: 'Core coursework',
      highlightsProject: 'Deliverables',
      downloadPdfClassic: 'Download Resume (PDF)',
      downloadPdfStand: 'Download Resume (PDF · Stand Edition)',
      openLegalNotice: 'View legal notice',
    },
    standRadar: {
      eyebrow: 'Stand Stats · Technical Profile',
      badge: 'Stand Mode',
      ariaLabel: 'Hexagonal radar chart of key skills (Stand Stats style)',
    },
    legalModal: {
      eyebrow: 'Regulatory information',
      title: 'Legal Notice',
      close: 'Close ✕',
      closeAria: 'Close legal notice',
      sections: [
        {
          heading: '1. Publisher',
          paragraphs: [
            'This website (THE ORB) is a personal, non-commercial interactive resume published by Pierre Eysseric. For any inquiry, please use the channels listed in the Contact section.',
          ],
        },
        {
          heading: '2. Hosting',
          paragraphs: [
            'This static website is hosted free of charge by GitHub Pages, a service provided by GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA (pages.github.com).',
          ],
        },
        {
          heading: '3. Personal Data & Cookies (GDPR)',
          paragraphs: [
            'This site is 100% static: it uses no database, no server-side forms, no advertising cookies, no analytics trackers, and collects no personal data.',
            'Only local technical preferences (localStorage: welcome guide status and selected language) are stored in your browser. They never leave your device and can be cleared at any time.',
          ],
        },
        {
          heading: '4. Intellectual Property',
          paragraphs: [
            'The source code, 3D direction, shaders, and resume content are the property of Pierre Eysseric unless stated otherwise. Cultural nods within the entry puzzle are strictly non-commercial tributes; referenced works and trademarks remain the exclusive property of their respective rights holders.',
          ],
        },
        {
          heading: '5. External Links',
          paragraphs: [
            'External links in this resume redirect to third-party platforms (GitHub, LinkedIn, etc.). The publisher has no control over these external sites and assumes no responsibility for their content.',
          ],
        },
      ],
    },
    printCv: {
      standKicker: 'Joestar Lineage · Stand Edition',
      standTypeBadge: 'Cyber · Infra',
      standArsenalHeading: 'Technical Arsenal',
      titleSuffixClassic: 'Resume',
      titleSuffixStand: 'Resume (Stand Edition)',
      footerGenerated: 'Resume automatically generated from',
      footerPortfolio: 'Interactive portfolio:',
      headings: {
        profile: 'Profile',
        experiences: 'Work Experience',
        education: 'Education',
        projects: 'Key Projects & Achievements',
        skills: 'Skills',
        certifications: 'Certifications',
        interests: 'Interests',
      },
    },
  },
};

export function detectInitialLocale(): Locale {
  if (typeof window === 'undefined') {
    return 'fr';
  }
  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved === 'fr' || saved === 'en') {
      return saved;
    }
  } catch {
    // localStorage indisponible
  }

  const browserLang =
    typeof navigator !== 'undefined' ? navigator.language.toLowerCase() : '';
  return browserLang.startsWith('en') ? 'en' : 'fr';
}

export function persistLocale(locale: Locale): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // localStorage indisponible
  }
}
