import { getCvDocument } from '../data/cvData';
import { UI_COPY } from '../data/i18n';
import type { CvActionLink, Locale, StandStatAxis } from '../types/orb';
import {
  extractSkillTags,
  filterForPdf,
  formatLinkDisplay,
  splitColonLead,
} from '../utils/printCvHelpers';

export interface PrintableCvJojoProps {
  locale: Locale;
}

const RADAR_CX = 115;
const RADAR_CY = 92;
const RADAR_MAX_R = 57;
const RADAR_RINGS = [1, 0.75, 0.5, 0.25] as const;

function getRadarPoint(index: number, total: number, radius: number) {
  const angle = -Math.PI / 2 + (index * Math.PI * 2) / total;
  return {
    x: RADAR_CX + Math.cos(angle) * radius,
    y: RADAR_CY + Math.sin(angle) * radius,
  };
}

function buildHexPoints(total: number, radius: number): string {
  return Array.from({ length: total }, (_, index) => {
    const pt = getRadarPoint(index, total, radius);
    return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
  }).join(' ');
}

function shortenAxisLabel(label: string): string {
  const firstPart = label.split('&')[0]?.trim() ?? label;
  return firstPart.length > 13 ? `${firstPart.slice(0, 12)}.` : firstPart;
}

function StandRadarPrintSvg({ axes }: { axes: readonly StandStatAxis[] }) {
  const total = axes.length;
  if (total < 3) {
    return null;
  }

  const statPolygon = axes
    .map((axis, index) => {
      const clamped = Math.min(Math.max(axis.value, 0.15), 1);
      const pt = getRadarPoint(index, total, RADAR_MAX_R * clamped);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg
      className="jojo-radar-svg"
      viewBox="0 0 230 190"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Stand Parameters"
    >
      {RADAR_RINGS.map((ratio, idx) => (
        <polygon
          key={ratio}
          points={buildHexPoints(total, RADAR_MAX_R * ratio)}
          fill={idx === 0 ? 'rgba(13,11,30,0.68)' : 'none'}
          stroke={
            idx === 0 ? 'rgba(245,184,65,0.45)' : 'rgba(199,125,255,0.24)'
          }
          strokeWidth={idx === 0 ? '1' : '0.7'}
          strokeDasharray={idx === 1 || idx === 2 ? '2,2' : undefined}
        />
      ))}

      {axes.map((axis, index) => {
        const edge = getRadarPoint(index, total, RADAR_MAX_R);
        return (
          <line
            key={`axis-${axis.id}`}
            x1={RADAR_CX}
            y1={RADAR_CY}
            x2={edge.x.toFixed(1)}
            y2={edge.y.toFixed(1)}
            stroke="rgba(245,184,65,0.25)"
            strokeWidth="0.7"
          />
        );
      })}

      <polygon
        points={statPolygon}
        fill="rgba(245, 184, 65, 0.28)"
        stroke="#F5B841"
        strokeWidth="1.6"
      />

      {axes.map((axis, index) => {
        const clamped = Math.min(Math.max(axis.value, 0.15), 1);
        const pt = getRadarPoint(index, total, RADAR_MAX_R * clamped);
        const labelPt = getRadarPoint(index, total, RADAR_MAX_R + 12);
        const cos = Math.cos(-Math.PI / 2 + (index * Math.PI * 2) / total);
        const anchor =
          Math.abs(cos) < 0.2 ? 'middle' : cos > 0 ? 'start' : 'end';
        const dy = index === 0 ? -2 : index === 3 ? 6 : 2;
        const isHigh = axis.rank === 'A';

        return (
          <g key={axis.id}>
            <circle
              cx={pt.x.toFixed(1)}
              cy={pt.y.toFixed(1)}
              r="2.6"
              fill={isHigh ? '#FFE08A' : '#C77DFF'}
            />
            <text
              x={labelPt.x.toFixed(1)}
              y={(labelPt.y + dy).toFixed(1)}
              textAnchor={anchor}
              fill={isHigh ? '#F8F6F0' : '#E0AAFF'}
              fontSize="7.3"
              fontWeight="700"
            >
              {`${shortenAxisLabel(axis.label)} [${axis.rank}]`}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function JojoLinkIcon({ link }: { link: CvActionLink }) {
  const lower = `${link.label} ${link.href}`.toLowerCase();
  if (lower.includes('linkedin')) {
    return (
      <svg
        className="jojo-meta-icon"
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
        className="jojo-meta-icon"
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
      className="jojo-meta-icon"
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
 * Variante Édition Stand / JoJo (Royal Indigo & Or Impérial) du CV PDF A4 :
 * 100 % alimentée dynamiquement par `src/data/cvData.json` (FR & EN),
 * incluant le diagramme radar hexagonal Stand Stats et la pagination sans couture.
 */
export function PrintableCvJojo({ locale }: PrintableCvJojoProps) {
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
    <div className="print-cv-shell" data-pdf-variant="jojo">
      <main className="print-cv-page jojo-a4-sheet">
        <div className="jojo-menacing-bg jojo-menacing-top" aria-hidden="true">
          ゴゴゴゴ
        </div>
        <div className="jojo-menacing-bg jojo-menacing-mid" aria-hidden="true">
          ゴゴゴゴ
        </div>

        {/* 1. EN-TÊTE ROYAL & ORBE ÉVEILLÉ */}
        <header className="jojo-header">
          <div className="jojo-header-identity">
            <div className="jojo-crest-pill">
              <span className="jojo-crest-star" aria-hidden="true">
                ★
              </span>
              <span>
                {copy.standKicker}
                {doc.identity.availability
                  ? ` · ${doc.identity.availability}`
                  : ''}
              </span>
            </div>

            <h1 className="jojo-name">{doc.identity.fullName}</h1>
            <div className="jojo-headline">{doc.identity.headline}</div>

            <div className="jojo-meta-row">
              {doc.identity.location ? (
                <span className="jojo-meta-item">
                  <svg
                    className="jojo-meta-icon"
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
                <span className="jojo-meta-item">
                  <svg
                    className="jojo-meta-icon"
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
                <span key={link.href} className="jojo-meta-item">
                  <JojoLinkIcon link={link} />
                  <a href={link.href} target="_blank" rel="noopener noreferrer">
                    {formatLinkDisplay(link.href, link.label)}
                  </a>
                </span>
              ))}
            </div>
          </div>

          <div className="jojo-emblem-box" aria-hidden="true">
            <div className="jojo-outer-ring" />
            <div className="jojo-inner-ring" />
            <div className="jojo-core-orb">★</div>
          </div>
        </header>

        {/* 2. BANDEAU PROFIL VELOURS */}
        {summaryItem ? (
          <section className="jojo-profile-banner">
            <div className="jojo-profile-bar" aria-hidden="true" />
            <p className="jojo-profile-text">{summaryItem.summary}</p>
          </section>
        ) : null}

        {/* 3. CORPS 2 COLONNES (thead 8mm répété sur pages 2+ avec filet vertical vectoriel aligné) */}
        <table className="jojo-body-table">
          <thead aria-hidden="true">
            <tr className="jojo-page-spacer-row">
              <th className="jojo-page-spacer-left" />
              <th className="jojo-page-spacer-right" />
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={2} className="jojo-body-cell">
                <div className="jojo-body">
                  {/* COLONNE GAUCHE : RADAR STAND, ARSENAL, CERTIFICATIONS, INTÉRÊTS */}
                  <aside className="jojo-sidebar">
                    <section className="jojo-stand-card">
                      <div className="jojo-stand-card-header">
                        <span className="jojo-stand-name">STAND: THE ORB</span>
                        <span className="jojo-stand-type">
                          {copy.standTypeBadge}
                        </span>
                      </div>
                      <div className="jojo-radar-wrapper">
                        <StandRadarPrintSvg axes={doc.standStats} />
                      </div>
                    </section>

                    {skillItems.length > 0 ? (
                      <section>
                        <h2 className="jojo-section-title">
                          {copy.standArsenalHeading}
                        </h2>
                        {skillItems.map((group) => {
                          const tags = group.skills
                            ? extractSkillTags(group.skills)
                            : [];
                          return (
                            <div key={group.id} className="jojo-skill-group">
                              <div className="jojo-skill-group-title">
                                {group.title}
                              </div>
                              <div className="jojo-skill-tags">
                                {tags.map((tag) => (
                                  <span
                                    key={`${group.id}-${tag.label}`}
                                    className={`jojo-tag${
                                      tag.highlight ? ' jojo-tag--gold' : ''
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
                      <section>
                        <h2 className="jojo-section-title">
                          {copy.headings.certifications}
                        </h2>
                        {certItems.map((cert) => (
                          <div key={cert.id} className="jojo-cert-item">
                            <div className="jojo-cert-header">
                              <span className="jojo-cert-title">
                                {cert.title}
                              </span>
                              {cert.period ? (
                                <span className="jojo-cert-year">
                                  {cert.period}
                                </span>
                              ) : null}
                            </div>
                            <div className="jojo-cert-sub">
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
                      <section>
                        <h2 className="jojo-section-title">
                          {copy.headings.interests}
                        </h2>
                        <ul className="jojo-interest-list">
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
                  <div className="jojo-main">
                    {experienceItems.length > 0 ? (
                      <section>
                        <h2 className="jojo-section-title">
                          {copy.headings.experiences}
                        </h2>
                        <div className="jojo-timeline">
                          {experienceItems.map((exp, index) => (
                            <article
                              key={exp.id}
                              className={`jojo-timeline-item${
                                index === 0 ? ' is-current' : ''
                              }`}
                            >
                              <div className="jojo-item-header">
                                <div>
                                  <div className="jojo-item-title">
                                    {exp.title}
                                  </div>
                                  <div className="jojo-item-subtitle">
                                    {[exp.subtitle, exp.badge, exp.location]
                                      .filter(Boolean)
                                      .join(' · ')}
                                  </div>
                                </div>
                                {exp.period ? (
                                  <span className="jojo-item-period">
                                    {exp.period}
                                  </span>
                                ) : null}
                              </div>

                              {exp.highlights && exp.highlights.length > 0 ? (
                                <ul className="jojo-item-bullets">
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
                                <p className="jojo-item-summary">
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
                        <h2 className="jojo-section-title">
                          {copy.headings.education}
                        </h2>
                        <div className="jojo-timeline">
                          {educationItems.map((edu, index) => (
                            <article
                              key={edu.id}
                              className={`jojo-timeline-item${
                                index === 0 ? ' is-current' : ''
                              }`}
                            >
                              <div className="jojo-item-header">
                                <div>
                                  <div className="jojo-item-title">
                                    {edu.title}
                                  </div>
                                  <div className="jojo-item-subtitle">
                                    {[edu.subtitle, edu.badge, edu.location]
                                      .filter(Boolean)
                                      .join(' · ')}
                                  </div>
                                </div>
                                {edu.period ? (
                                  <span className="jojo-item-period">
                                    {edu.period}
                                  </span>
                                ) : null}
                              </div>
                              <p className="jojo-item-summary">{edu.summary}</p>
                            </article>
                          ))}
                        </div>
                      </section>
                    ) : null}

                    {projectItems.length > 0 ? (
                      <section>
                        <h2 className="jojo-section-title">
                          {copy.headings.projects}
                        </h2>
                        <div className="jojo-projects-grid">
                          {projectItems.map((project) => (
                            <article
                              key={project.id}
                              className="jojo-project-card"
                            >
                              <div>
                                <div className="jojo-project-top">
                                  <h3 className="jojo-project-title">
                                    {project.title}
                                  </h3>
                                  {project.period ? (
                                    <span className="jojo-project-badge">
                                      {project.period}
                                    </span>
                                  ) : null}
                                </div>
                                <p className="jojo-project-desc">
                                  {project.summary}
                                </p>
                              </div>
                              {project.tags && project.tags.length > 0 ? (
                                <div className="jojo-project-tags">
                                  {project.tags.map((tag) => (
                                    <span
                                      key={tag}
                                      className="jojo-project-tag"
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

        {/* 4. PIED DE PAGE APERÇU ÉCRAN (masqué à l'impression, remplacé par le footer natif Playwright) */}
        <footer className="jojo-footer">
          <span>
            ★ {copy.standKicker} — <strong>{doc.identity.fullName}</strong>
          </span>
          <span className="jojo-tbc-badge">TO BE CONTINUED ➔</span>
        </footer>
      </main>
    </div>
  );
}
