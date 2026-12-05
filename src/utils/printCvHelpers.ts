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
  const upper = first.toLocaleUpperCase('fr-FR');
  return `${upper}${value.slice(1)}`;
}

function normalizeSkillTag(rawPart: string): string {
  const cleaned = rawPart
    .replace(/^notions\s+/i, '')
    .replace(/\s+en mode agentique.*$/i, ' · IA agentique')
    .replace(/\s+in agentic mode.*$/i, ' · Agentic AI')
    .replace(/\s+sur site et télétravail$/i, '')
    .replace(/\s+on-site and remote$/i, '')
    .replace(/^configuration\s+/i, '')
    .replace(/^déploiement\s+~?\d+\s+/i, 'Déploiement ')
    .replace(/^~?\d+\s+iPhone\s+rollout$/i, 'iOS Rollout')
    .replace(/^installation\/migration\s+/i, 'Migration ')
    .replace(/^Microsoft 365\s*:\s*/i, 'M365 ')
    .replace(/[()]/g, '')
    .trim();

  return capitalizeFirst(cleaned);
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
 * Extrait des tags courts, uniformes et capitalisés pour la colonne latérale,
 * avec une alternance régulière 1 tag sur 2 en couleur d'accent.
 */
export function extractSkillTags(
  skills: readonly CvSkillItem[],
): ExtractedSkillTag[] {
  const labels: string[] = [];
  const seen = new Set<string>();

  for (const skill of skills) {
    const raw = skill.name.trim();
    const inner = extractTrailingParenthetical(raw);

    if (inner !== null) {
      const parts = inner
        .split(/[,;]/)
        .map((part) => normalizeSkillTag(part))
        .filter((part) => part.length > 0);

      for (const label of parts) {
        const key = label.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          labels.push(label);
        }
      }
    } else {
      const label = normalizeSkillTag(raw);
      const key = label.toLowerCase();
      if (label.length > 0 && !seen.has(key)) {
        seen.add(key);
        labels.push(label);
      }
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
