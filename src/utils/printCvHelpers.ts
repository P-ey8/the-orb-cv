import type { CvSkillItem, CvSubcategoryEntry } from '../types/orb';

export interface ExtractedSkillTag {
  label: string;
  highlight: boolean;
}

export function filterForPdf(
  items: readonly CvSubcategoryEntry[],
): CvSubcategoryEntry[] {
  return items.filter((item) => item.showInPdf !== false);
}

/**
 * Découpe un libellé de puce « Préfixe : contenu » pour mettre en gras le préfixe.
 */
export function splitColonLead(text: string): {
  lead: string | null;
  rest: string;
} {
  const idx = text.indexOf(':');
  if (idx <= 0 || idx > 46) {
    return { lead: null, rest: text };
  }
  return {
    lead: text.slice(0, idx + 1).trim(),
    rest: text.slice(idx + 1).trim(),
  };
}

function capitalizeFirst(value: string): string {
  if (value.length === 0) {
    return value;
  }
  const first = value.charAt(0);
  const second = value.charAt(1);
  // Préserve la casse des marques/sigles en camelCase (ex. « iPhone », « iDRAC », « iOS »)
  if (
    second &&
    first === first.toLocaleLowerCase('fr-FR') &&
    second !== second.toLocaleLowerCase('fr-FR')
  ) {
    return value;
  }
  const upper = first.toLocaleUpperCase('fr-FR');
  return `${upper}${value.slice(1)}`;
}

function normalizeSkillTag(rawPart: string): string {
  return capitalizeFirst(rawPart.trim());
}

/**
 * Extrait la dernière parenthèse équilibrée d'un libellé de compétence
 * (évite les coupures erronées quand le titre contient déjà une parenthèse comme « (ITAM) »).
 */
function extractTrailingParenthetical(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed.endsWith(')')) {
    return null;
  }

  let depth = 0;
  for (let i = trimmed.length - 1; i >= 0; i -= 1) {
    const ch = trimmed[i];
    if (ch === ')') {
      depth += 1;
    } else if (ch === '(') {
      depth -= 1;
      if (depth === 0) {
        return trimmed.slice(i + 1, trimmed.length - 1);
      }
    }
  }
  return null;
}

/**
 * Extrait des tags uniformes et capitalisés pour la colonne latérale du CV PDF,
 * avec une alternance régulière 1 tag sur 2 en couleur d'accent.
 *
 * Règle unique & transparente (aucune réécriture cachée) :
 * 1. Si `skill.pdfTags` est renseigné, on utilise exactement cette liste.
 * 2. Sinon, on extrait le contenu entre les dernières parenthèses `(...)`, découpé par `,` ou `;`.
 * 3. S'il n'y a pas de parenthèses finales, on conserve `skill.name` tel quel.
 */
export function extractSkillTags(
  skills: readonly CvSkillItem[],
): ExtractedSkillTag[] {
  const labels: string[] = [];
  const seen = new Set<string>();

  const pushUnique = (rawPart: string) => {
    const label = normalizeSkillTag(rawPart);
    const key = label.toLowerCase();
    if (label.length > 0 && !seen.has(key)) {
      seen.add(key);
      labels.push(label);
    }
  };

  for (const skill of skills) {
    if (skill.pdfTags && skill.pdfTags.length > 0) {
      for (const explicitTag of skill.pdfTags) {
        pushUnique(explicitTag);
      }
      continue;
    }

    const raw = skill.name.trim();
    const inner = extractTrailingParenthetical(raw);

    if (inner !== null) {
      const parts = inner.split(/[,;]/);
      for (const part of parts) {
        pushUnique(part);
      }
    } else {
      pushUnique(raw);
    }
  }

  return labels.map((label, index) => ({
    label,
    highlight: index % 2 === 0,
  }));
}

export function formatLinkDisplay(href: string, fallback: string): string {
  try {
    const parsed = new URL(href);
    const host = parsed.hostname.replace(/^www\./, '');
    const cleanPath = parsed.pathname.replace(/\/$/, '');
    return `${host}${cleanPath}`;
  } catch {
    return fallback;
  }
}
