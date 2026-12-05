import { getCvDocument } from '../data/cvData';
import { UI_COPY } from '../data/i18n';
import type {
  CvActionLink,
  CvSkillItem,
  CvSubcategoryEntry,
  Locale,
} from '../types/orb';

export interface PrintableCvClassicProps {
  locale: Locale;
}

interface ExtractedSkillTag {
  label: string;
  highlight: boolean;
}

function filterForPdf(
  items: readonly CvSubcategoryEntry[],
): CvSubcategoryEntry[] {
  return items.filter((item) => item.showInPdf !== false);
}

/**
 * Découpe un libellé de puce « Préfixe : contenu » pour mettre en gras le préfixe.
 */
function splitColonLead(text: string): { lead: string | null; rest: string } {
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
 * avec une alternance régulière 1 tag sur 2 en couleur solaire.
 */
function extractSkillTags(skills: readonly CvSkillItem[]): ExtractedSkillTag[] {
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

function formatLinkDisplay(href: string, fallback: string): string {
  try {
    const parsed = new URL(href);
    const host = parsed.hostname.replace(/^www\./, '');
    const cleanPath = parsed.pathname.replace(/\/$/, '');
    return `${host}${cleanPath}`;
  } catch {
    return fallback;
  }
}

function LinkIcon({ link }: { link: CvActionLink }) {
  const lower = `${link.label} ${link.href}`.toLowerCase();
  if (lower.includes('linkedin')) {
    return (
      <svg
        className="classic-meta-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    );
  }
  if (lower.includes('github')) {
    return (
      <svg
        className="classic-meta-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
      </svg>
    );
  }
  return (
    <svg
      className="classic-meta-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

/**
 * Variante Classique (Thème Solaire / Sable) du CV PDF A4 :
 * reprend fidèlement la direction artistique éditoriale de THE ORB
 * en étant 100 % alimentée par `src/data/cvData.json` (FR & EN).
 */
export function PrintableCvClassic({ locale }: PrintableCvClassicProps) {
  const doc = getCvDocument(locale);
  const copy = UI_COPY[locale].printCv;

  const profileItems = filterForPdf(doc.sections.profil.items);
  const summaryItem =
    profileItems.find((item) => item.id === 'profil-synthese') ??
    profileItems[0] ??
    null;
  const interestItem =
    profileItems.find((item) => item.id === 'profil-interets') ?? null;

  const experienceItems = filterForPdf(doc.sections.experiences.items);
  const educationItems = filterForPdf(doc.sections.formations.items);
  const projectItems = filterForPdf(doc.sections.projets.items);
  const skillItems = filterForPdf(doc.sections.competences.items);
  const certItems = filterForPdf(doc.sections.certifications.items);

  return (
    <div className="print-cv-shell" data-pdf-variant="classic">
      <main className="print-cv-page classic-a4-sheet">
        {/* 1. EN-TÊTE ARCHITECTURAL & SIGNATURE THE ORB */}
        <header className="classic-header">
          <div className="classic-orb-halo" aria-hidden="true" />
          <div className="classic-orb-ring" aria-hidden="true">
            <div className="classic-orb-core" />
          </div>

          <div className="classic-header-identity">
            {doc.identity.availability ? (
              <div className="classic-status-pill">
                <span className="classic-status-dot" aria-hidden="true" />
                <span>{doc.identity.availability}</span>
              </div>
            ) : null}

            <h1 className="classic-name">{doc.identity.fullName}</h1>
            <div className="classic-headline">{doc.identity.headline}</div>

            <div className="classic-meta-row">
              {doc.identity.location ? (
                <span className="classic-meta-item">
                  <svg
                    className="classic-meta-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  {doc.identity.location}
                </span>
              ) : null}

              {doc.identity.email ? (
                <span className="classic-meta-item">
                  <svg
                    className="classic-meta-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                  <a href={`mailto:${doc.identity.email}`}>
                    {doc.identity.email}
                  </a>
                </span>
              ) : null}

              {doc.identity.links.map((link) => (
                <span key={link.href} className="classic-meta-item">
                  <LinkIcon link={link} />
                  <a href={link.href} target="_blank" rel="noopener noreferrer">
                    {formatLinkDisplay(link.href, link.label)}
                  </a>
                </span>
              ))}
            </div>
          </div>
        </header>

        {/* 2. BANDEAU PROFIL / SYNTHÈSE */}
        {summaryItem ? (
          <section className="classic-profile-banner">
            <div className="classic-profile-bar" aria-hidden="true" />
            <p className="classic-profile-text">{summaryItem.summary}</p>
          </section>
        ) : null}

        {/* 3. CORPS ASYMÉTRIQUE 2 COLONNES (thead répété sur pages 2+ pour marge haute stylisée + trait vertical continu) */}
        <table className="classic-body-table">
          <thead aria-hidden="true">
            <tr className="classic-page-spacer-row">
              <th className="classic-page-spacer-left" />
              <th className="classic-page-spacer-right" />
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={2} className="classic-body-cell">
                <div className="classic-body">
                  {/* COLONNE GAUCHE : COMPÉTENCES, CERTIFICATIONS, INTÉRÊTS */}
                  <aside className="classic-sidebar">
                    {skillItems.length > 0 ? (
                      <section className="classic-sidebar-section">
                        <h2 className="classic-section-title">
                          {copy.headings.skills}
                        </h2>
                        {skillItems.map((group) => {
                          const tags = group.skills
                            ? extractSkillTags(group.skills)
                            : [];
                          return (
                            <div key={group.id} className="classic-skill-group">
                              <div className="classic-skill-group-title">
                                {group.title}
                              </div>
                              <div className="classic-skill-tags">
                                {tags.map((tag) => (
                                  <span
                                    key={`${group.id}-${tag.label}`}
                                    className={`classic-tag${
                                      tag.highlight
                                        ? ' classic-tag--highlight'
                                        : ''
                                    }`}
                                  >
                                    {tag.label}
                                  </span>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </section>
                    ) : null}

                    {certItems.length > 0 ? (
                      <section className="classic-sidebar-section">
                        <h2 className="classic-section-title">
                          {copy.headings.certifications}
                        </h2>
                        {certItems.map((cert) => (
                          <div key={cert.id} className="classic-cert-item">
                            <div className="classic-cert-header">
                              <span className="classic-cert-title">
                                {cert.title}
                              </span>
                              {cert.period ? (
                                <span className="classic-cert-year">
                                  {cert.period}
                                </span>
                              ) : null}
                            </div>
                            <div className="classic-cert-sub">
                              {cert.badge ? `${cert.badge} · ` : ''}
                              {cert.summary}
                            </div>
                          </div>
                        ))}
                      </section>
                    ) : null}

                    {interestItem &&
                    interestItem.highlights &&
                    interestItem.highlights.length > 0 ? (
                      <section className="classic-sidebar-section">
                        <h2 className="classic-section-title">
                          {copy.headings.interests}
                        </h2>
                        <ul className="classic-interest-list">
                          {interestItem.highlights.map((entry) => {
                            const { lead, rest } = splitColonLead(entry);
                            return (
                              <li key={entry}>
                                {lead ? <strong>{lead} </strong> : null}
                                {rest}
                              </li>
                            );
                          })}
                        </ul>
                      </section>
                    ) : null}
                  </aside>

                  {/* COLONNE DROITE : EXPÉRIENCES, FORMATIONS, PROJETS */}
                  <div className="classic-main">
                    {experienceItems.length > 0 ? (
                      <section>
                        <h2 className="classic-section-title">
                          {copy.headings.experiences}
                        </h2>
                        <div className="classic-timeline">
                          {experienceItems.map((exp, index) => (
                            <article
                              key={exp.id}
                              className={`classic-timeline-item${
                                index === 0 ? ' is-current' : ''
                              }`}
                            >
                              <div className="classic-item-header">
                                <div>
                                  <div className="classic-item-title">
                                    {exp.title}
                                  </div>
                                  <div className="classic-item-subtitle">
                                    {[exp.subtitle, exp.badge, exp.location]
                                      .filter(Boolean)
                                      .join(' · ')}
                                  </div>
                                </div>
                                {exp.period ? (
                                  <span className="classic-item-period">
                                    {exp.period}
                                  </span>
                                ) : null}
                              </div>

                              {exp.highlights && exp.highlights.length > 0 ? (
                                <ul className="classic-item-bullets">
                                  {exp.highlights.map((bullet) => {
                                    const { lead, rest } =
                                      splitColonLead(bullet);
                                    return (
                                      <li key={bullet}>
                                        {lead ? <strong>{lead} </strong> : null}
                                        {rest}
                                      </li>
                                    );
                                  })}
                                </ul>
                              ) : (
                                <p className="classic-item-summary">
                                  {exp.summary}
                                </p>
                              )}
                            </article>
                          ))}
                        </div>
                      </section>
                    ) : null}

                    {educationItems.length > 0 ? (
                      <section>
                        <h2 className="classic-section-title">
                          {copy.headings.education}
                        </h2>
                        <div className="classic-timeline">
                          {educationItems.map((edu, index) => (
                            <article
                              key={edu.id}
                              className={`classic-timeline-item${
                                index === 0 ? ' is-current' : ''
                              }`}
                            >
                              <div className="classic-item-header">
                                <div>
                                  <div className="classic-item-title">
                                    {edu.title}
                                  </div>
                                  <div className="classic-item-subtitle">
                                    {[edu.subtitle, edu.badge, edu.location]
                                      .filter(Boolean)
                                      .join(' · ')}
                                  </div>
                                </div>
                                {edu.period ? (
                                  <span className="classic-item-period">
                                    {edu.period}
                                  </span>
                                ) : null}
                              </div>
                              <p className="classic-item-summary">
                                {edu.summary}
                              </p>
                            </article>
                          ))}
                        </div>
                      </section>
                    ) : null}

                    {projectItems.length > 0 ? (
                      <section>
                        <h2 className="classic-section-title">
                          {copy.headings.projects}
                        </h2>
                        <div className="classic-projects-grid">
                          {projectItems.map((project) => (
                            <article
                              key={project.id}
                              className="classic-project-card"
                            >
                              <div>
                                <div className="classic-project-top">
                                  <h3 className="classic-project-title">
                                    {project.title}
                                  </h3>
                                  {project.period ? (
                                    <span className="classic-project-badge">
                                      {project.period}
                                    </span>
                                  ) : null}
                                </div>
                                <p className="classic-project-desc">
                                  {project.summary}
                                </p>
                              </div>
                              {project.tags && project.tags.length > 0 ? (
                                <div className="classic-project-tags">
                                  {project.tags.map((tag) => (
                                    <span
                                      key={tag}
                                      className="classic-project-tag"
                                    >
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                              ) : null}
                            </article>
                          ))}
                        </div>
                      </section>
                    ) : null}
                  </div>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        {/* 4. PIED DE PAGE DISCRET */}
        <footer className="classic-footer">
          <span>
            {copy.footerGenerated} <strong>THE ORB</strong> —{' '}
            {doc.identity.fullName}
          </span>
          <span>
            {copy.footerPortfolio}{' '}
            <a
              href="https://p-ey8.github.io/the-orb-cv/"
              target="_blank"
              rel="noopener noreferrer"
            >
              p-ey8.github.io/the-orb-cv
            </a>
          </span>
        </footer>
      </main>
    </div>
  );
}
