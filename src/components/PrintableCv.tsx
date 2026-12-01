import { useEffect } from 'react';
import { CV_DATA, CV_IDENTITY, STAND_STATS_DATA } from '../data/cvData';
import type { CvSubcategoryEntry, PdfVariant } from '../types/orb';
import '../styles/print-cv.css';
import { StandStatsRadar } from './StandStatsRadar';

export interface PrintableCvProps {
  variant: PdfVariant;
}

function filterForPdf(
  items: readonly CvSubcategoryEntry[],
): CvSubcategoryEntry[] {
  return items.filter((item) => item.showInPdf !== false);
}

/**
 * Gabarit HTML/CSS A4 modulaire (ATS-friendly) utilisé par Playwright pour
 * générer automatiquement les CV PDF à partir de `src/data/cvData.json`.
 * Conçu avec un paramètre `variant` ('classic' | 'jojo') prêt pour deux
 * designs sur-mesure distincts.
 */
export function PrintableCv({ variant }: PrintableCvProps) {
  useEffect(() => {
    document.documentElement.classList.add('is-print-cv');
    document.title =
      variant === 'jojo'
        ? `${CV_IDENTITY.fullName} — CV (Édition Stand)`
        : `${CV_IDENTITY.fullName} — CV`;

    return () => {
      document.documentElement.classList.remove('is-print-cv');
    };
  }, [variant]);

  const profileItems = filterForPdf(CV_DATA.profil.items);
  const experienceItems = filterForPdf(CV_DATA.experiences.items);
  const educationItems = filterForPdf(CV_DATA.formations.items);
  const projectItems = filterForPdf(CV_DATA.projets.items);
  const skillItems = filterForPdf(CV_DATA.competences.items);
  const certItems = filterForPdf(CV_DATA.certifications.items);

  return (
    <div className="print-cv-shell" data-pdf-variant={variant}>
      <article className="print-cv-page">
        <header className="print-cv-header">
          <div className="print-cv-header__main">
            {variant === 'jojo' ? (
              <p className="print-cv-header__kicker">
                ★ Lignée Joestar · Édition Stand
              </p>
            ) : null}
            <h1 className="print-cv-header__name">{CV_IDENTITY.fullName}</h1>
            <p className="print-cv-header__headline">{CV_IDENTITY.headline}</p>
          </div>
          <div className="print-cv-header__meta">
            <span>{CV_IDENTITY.availability}</span>
            <span>{CV_IDENTITY.location}</span>
            <span>{CV_IDENTITY.email}</span>
            {CV_IDENTITY.links.length > 0 ? (
              <span className="print-cv-header__links">
                {CV_IDENTITY.links.map((link) => link.label).join(' · ')}
              </span>
            ) : null}
          </div>
        </header>

        {profileItems.length > 0 ? (
          <section className="print-cv-section">
            <h2 className="print-cv-section__title">Profil</h2>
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
                  Expériences professionnelles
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
                <h2 className="print-cv-section__title">Formations</h2>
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
                <h2 className="print-cv-section__title">Projets techniques</h2>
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
                <h2 className="print-cv-section__title">Compétences</h2>
                <div className="print-cv-stack">
                  {skillItems.map((item) => (
                    <div key={item.id} className="print-cv-skill-group">
                      <h3>{item.title}</h3>
                      {item.skills && item.skills.length > 0 ? (
                        <ul className="print-cv-skill-list">
                          {item.skills.map((skill) => (
                            <li key={skill.name}>
                              <span>{skill.name}</span>
                              <em>{skill.level}</em>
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
                <h2 className="print-cv-section__title">Certifications</h2>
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

            {variant === 'jojo' ? (
              <section className="print-cv-section print-cv-radar-wrap">
                <StandStatsRadar axes={STAND_STATS_DATA} />
              </section>
            ) : null}
          </aside>
        </div>
      </article>
    </div>
  );
}
