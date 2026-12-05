import { useEffect } from 'react';
import { getCvDocument } from '../data/cvData';
import { UI_COPY } from '../data/i18n';
import type { CvSubcategoryEntry, Locale, PdfVariant } from '../types/orb';
import '../styles/print-cv.css';
import { PrintableCvClassic } from './PrintableCvClassic';
import { StandStatsRadar } from './StandStatsRadar';

export interface PrintableCvProps {
  variant: PdfVariant;
  locale: Locale;
}

function filterForPdf(
  items: readonly CvSubcategoryEntry[],
): CvSubcategoryEntry[] {
  return items.filter((item) => item.showInPdf !== false);
}

/**
 * Gabarit HTML/CSS A4 bilingue et modulaire (ATS-friendly) utilisé par Playwright
 * pour générer automatiquement les 4 CV PDF (`FR`/`EN` × `classic`/`jojo`).
 */
export function PrintableCv({ variant, locale }: PrintableCvProps) {
  const doc = getCvDocument(locale);
  const copy = UI_COPY[locale].printCv;

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.classList.add('is-print-cv');
    document.documentElement.dataset.printVariant = variant;
    document.title =
      variant === 'jojo'
        ? `${doc.identity.fullName} — ${copy.titleSuffixStand}`
        : `${doc.identity.fullName} — ${copy.titleSuffixClassic}`;

    return () => {
      document.documentElement.classList.remove('is-print-cv');
      delete document.documentElement.dataset.printVariant;
    };
  }, [variant, locale, doc.identity.fullName, copy]);

  if (variant === 'classic') {
    return <PrintableCvClassic locale={locale} />;
  }

  const profileItems = filterForPdf(doc.sections.profil.items);
  const experienceItems = filterForPdf(doc.sections.experiences.items);
  const educationItems = filterForPdf(doc.sections.formations.items);
  const projectItems = filterForPdf(doc.sections.projets.items);
  const skillItems = filterForPdf(doc.sections.competences.items);
  const certItems = filterForPdf(doc.sections.certifications.items);

  return (
    <div className="print-cv-shell" data-pdf-variant={variant}>
      <article className="print-cv-page">
        <header className="print-cv-header">
          <div className="print-cv-header__main">
            <p className="print-cv-header__kicker">{copy.standKicker}</p>
            <h1 className="print-cv-header__name">{doc.identity.fullName}</h1>
            <p className="print-cv-header__headline">{doc.identity.headline}</p>
          </div>
          <div className="print-cv-header__meta">
            <span>{doc.identity.availability}</span>
            <span>{doc.identity.location}</span>
            <span>{doc.identity.email}</span>
            {doc.identity.links.length > 0 ? (
              <span className="print-cv-header__links">
                {doc.identity.links.map((link) => link.label).join(' · ')}
              </span>
            ) : null}
          </div>
        </header>

        {profileItems.length > 0 ? (
          <section className="print-cv-section">
            <h2 className="print-cv-section__title">{copy.headings.profile}</h2>
            <div className="print-cv-stack">
              {profileItems.map((item) => (
                <div key={item.id} className="print-cv-entry">
                  <p className="print-cv-entry__summary">{item.summary}</p>
                  {item.highlights && item.highlights.length > 0 ? (
                    <ul className="print-cv-list">
                      {item.highlights.map((hl) => (
                        <li key={hl}>{hl}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <div className="print-cv-columns">
          <div className="print-cv-col-main">
            {experienceItems.length > 0 ? (
              <section className="print-cv-section">
                <h2 className="print-cv-section__title">
                  {copy.headings.experiences}
                </h2>
                <div className="print-cv-stack">
                  {experienceItems.map((item) => (
                    <div key={item.id} className="print-cv-entry">
                      <div className="print-cv-entry__head">
                        <h3>{item.title}</h3>
                        {item.period ? (
                          <span className="print-cv-entry__period">
                            {item.period}
                          </span>
                        ) : null}
                      </div>
                      {item.subtitle || item.location ? (
                        <p className="print-cv-entry__sub">
                          {[item.subtitle, item.location, item.badge]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      ) : null}
                      <p className="print-cv-entry__summary">{item.summary}</p>
                      {item.highlights && item.highlights.length > 0 ? (
                        <ul className="print-cv-list">
                          {item.highlights.map((hl) => (
                            <li key={hl}>{hl}</li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {educationItems.length > 0 ? (
              <section className="print-cv-section">
                <h2 className="print-cv-section__title">
                  {copy.headings.education}
                </h2>
                <div className="print-cv-stack">
                  {educationItems.map((item) => (
                    <div key={item.id} className="print-cv-entry">
                      <div className="print-cv-entry__head">
                        <h3>{item.title}</h3>
                        {item.period ? (
                          <span className="print-cv-entry__period">
                            {item.period}
                          </span>
                        ) : null}
                      </div>
                      {item.subtitle || item.location ? (
                        <p className="print-cv-entry__sub">
                          {[item.subtitle, item.location, item.badge]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      ) : null}
                      <p className="print-cv-entry__summary">{item.summary}</p>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {projectItems.length > 0 ? (
              <section className="print-cv-section">
                <h2 className="print-cv-section__title">
                  {copy.headings.projects}
                </h2>
                <div className="print-cv-stack">
                  {projectItems.map((item) => (
                    <div key={item.id} className="print-cv-entry">
                      <div className="print-cv-entry__head">
                        <h3>{item.title}</h3>
                        {item.period ? (
                          <span className="print-cv-entry__period">
                            {item.period}
                          </span>
                        ) : null}
                      </div>
                      <p className="print-cv-entry__summary">{item.summary}</p>
                      {item.tags && item.tags.length > 0 ? (
                        <p className="print-cv-tags">{item.tags.join(' · ')}</p>
                      ) : null}
                    </div>
                  ))}
                </div>
              </section>
            ) : null}
          </div>

          <aside className="print-cv-col-side">
            {skillItems.length > 0 ? (
              <section className="print-cv-section">
                <h2 className="print-cv-section__title">
                  {copy.headings.skills}
                </h2>
                <div className="print-cv-stack">
                  {skillItems.map((item) => (
                    <div key={item.id} className="print-cv-skill-group">
                      <h3>{item.title}</h3>
                      {item.skills && item.skills.length > 0 ? (
                        <ul className="print-cv-skill-list">
                          {item.skills.map((skill) => (
                            <li key={skill.name}>
                              <div className="print-cv-skill-row">
                                <span>{skill.name}</span>
                                <em>{skill.level}</em>
                              </div>
                              {skill.sources && skill.sources.length > 0 ? (
                                <span className="print-cv-skill-sources">
                                  {skill.sources.join(' · ')}
                                </span>
                              ) : null}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {certItems.length > 0 ? (
              <section className="print-cv-section">
                <h2 className="print-cv-section__title">
                  {copy.headings.certifications}
                </h2>
                <div className="print-cv-stack">
                  {certItems.map((item) => (
                    <div key={item.id} className="print-cv-entry">
                      <h3>{item.title}</h3>
                      {item.subtitle || item.period ? (
                        <p className="print-cv-entry__sub">
                          {[item.subtitle, item.period]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            <section className="print-cv-section print-cv-radar-wrap">
              <StandStatsRadar axes={doc.standStats} locale={locale} />
            </section>
          </aside>
        </div>
      </article>
    </div>
  );
}
