import { useRef, useState } from 'react';
import { getCvDocument, getPdfDownloadDescriptor } from '../data/cvData';
import { UI_COPY } from '../data/i18n';
import type {
  CvActionLink,
  CvSectionKind,
  CvSubcategoryEntry,
  Locale,
  UnlockedTheme,
} from '../types/orb';
import { LegalNoticeModal } from './LegalNoticeModal';
import { StandStatsRadar } from './StandStatsRadar';

export interface SectionTemplateProps {
  locale: Locale;
  sectionKind: CvSectionKind;
  entry: CvSubcategoryEntry;
  isJojoUnlocked: boolean;
  activeTheme: UnlockedTheme;
}

function TemplateHeader({ entry }: { entry: CvSubcategoryEntry }) {
  const meta = [entry.subtitle, entry.period, entry.location]
    .filter(Boolean)
    .join(' · ');

  return (
    <header className="tpl-header">
      <div className="tpl-header__row">
        <h3 className="subcategory-panel__title">{entry.title}</h3>
        {entry.badge ? <span className="tpl-badge">{entry.badge}</span> : null}
      </div>
      {meta ? <p className="subcategory-panel__meta">{meta}</p> : null}
    </header>
  );
}

function HighlightList({
  title,
  highlights,
}: {
  title: string;
  highlights?: readonly string[];
}) {
  if (!highlights || highlights.length === 0) {
    return null;
  }

  return (
    <div className="tpl-block">
      <p className="tpl-block__label">{title}</p>
      <ul className="subcategory-panel__highlights">
        {highlights.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
    </div>
  );
}

function TagList({ tags }: { tags?: readonly string[] }) {
  if (!tags || tags.length === 0) {
    return null;
  }

  return (
    <div className="subcategory-panel__tags">
      {tags.map((tag) => (
        <span key={tag} className="subcategory-panel__tag">
          {tag}
        </span>
      ))}
    </div>
  );
}

function ActionLinkList({ links }: { links?: readonly CvActionLink[] }) {
  if (!links || links.length === 0) {
    return null;
  }

  return (
    <div className="tpl-links">
      {links.map((link) => {
        const isPlaceholderAnchor = link.href.startsWith('#');
        return (
          <a
            key={link.label}
            href={link.href}
            className={`tpl-link${link.isDownload ? ' tpl-link--primary' : ''}`}
            download={link.isDownload ? '' : undefined}
            target={isPlaceholderAnchor ? undefined : '_blank'}
            rel={isPlaceholderAnchor ? undefined : 'noopener noreferrer'}
            onClick={
              isPlaceholderAnchor
                ? (event) => {
                    event.preventDefault();
                  }
                : undefined
            }
          >
            {link.label}
          </a>
        );
      })}
    </div>
  );
}

function splitSkillLabel(raw: string): {
  title: string;
  details: string | null;
} {
  const trimmed = raw.trim();
  if (!trimmed.endsWith(')')) {
    return { title: trimmed, details: null };
  }
  const openIdx = trimmed.indexOf('(');
  if (openIdx <= 0) {
    return { title: trimmed, details: null };
  }
  return {
    title: trimmed.slice(0, openIdx).trim(),
    details: trimmed.slice(openIdx + 1, -1).trim(),
  };
}

function ContactLegalNotice({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const copy = UI_COPY[locale].section;

  const handleClose = (): void => {
    setOpen(false);
    window.requestAnimationFrame(() => {
      triggerRef.current?.focus();
    });
  };

  return (
    <div className="tpl-legal">
      <button
        ref={triggerRef}
        type="button"
        className="tpl-legal__toggle"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          setOpen(true);
        }}
      >
        {copy.openLegalNotice}
      </button>
      {open ? <LegalNoticeModal locale={locale} onClose={handleClose} /> : null}
    </div>
  );
}

/**
 * Sélectionne le gabarit éditorial adapté au type de section du CV
 * tout en conservant une présentation sobre et contrastée sur fond clair.
 */
export function SectionTemplate({
  locale,
  sectionKind,
  entry,
  isJojoUnlocked,
  activeTheme,
}: SectionTemplateProps) {
  const copy = UI_COPY[locale].section;
  const standStats = getCvDocument(locale).standStats;
  const pdfDescriptor = getPdfDownloadDescriptor(
    isJojoUnlocked && activeTheme === 'stand' ? 'jojo' : 'classic',
    locale,
  );

  const pdfActionLink: CvActionLink = {
    label:
      pdfDescriptor.variant === 'jojo'
        ? copy.downloadPdfStand
        : copy.downloadPdfClassic,
    href: pdfDescriptor.href,
    isDownload: true,
  };

  switch (sectionKind) {
    case 'profile':
      return (
        <div className="tpl-layout tpl-layout--profile">
          <TemplateHeader entry={entry} />
          <p className="subcategory-panel__summary">{entry.summary}</p>
          <HighlightList
            title={copy.highlightsProfile}
            highlights={entry.highlights}
          />
          <TagList tags={entry.tags} />
          <ActionLinkList links={[pdfActionLink]} />
        </div>
      );

    case 'experience':
      return (
        <div className="tpl-layout tpl-layout--experience">
          <TemplateHeader entry={entry} />
          <p className="subcategory-panel__summary">{entry.summary}</p>
          <HighlightList
            title={copy.highlightsExperience}
            highlights={entry.highlights}
          />
          <TagList tags={entry.tags} />
        </div>
      );

    case 'education':
      return (
        <div className="tpl-layout tpl-layout--education">
          <TemplateHeader entry={entry} />
          <p className="subcategory-panel__summary">{entry.summary}</p>
          <HighlightList
            title={copy.highlightsEducation}
            highlights={entry.highlights}
          />
          <TagList tags={entry.tags} />
        </div>
      );

    case 'project':
      return (
        <div className="tpl-layout tpl-layout--project">
          <TemplateHeader entry={entry} />
          <p className="subcategory-panel__summary">{entry.summary}</p>
          <HighlightList
            title={copy.highlightsProject}
            highlights={entry.highlights}
          />
          <TagList tags={entry.tags} />
          <ActionLinkList links={entry.links} />
        </div>
      );

    case 'skill':
      return (
        <div className="tpl-layout tpl-layout--skill">
          <TemplateHeader entry={entry} />
          <p className="subcategory-panel__summary">{entry.summary}</p>
          {entry.skills && entry.skills.length > 0 ? (
            <div className="tpl-skill-grid">
              {entry.skills.map((skill) => {
                const { title, details } = splitSkillLabel(skill.name);
                return (
                  <div key={skill.name} className="tpl-skill-card">
                    <div className="tpl-skill-card__head">
                      <span className="tpl-skill-card__name">{title}</span>
                      <span className="tpl-skill-card__level">
                        {skill.level}
                      </span>
                    </div>
                    {details ? (
                      <p className="tpl-skill-card__details">{details}</p>
                    ) : null}
                    {skill.sources && skill.sources.length > 0 ? (
                      <div className="tpl-skill-card__sources">
                        {skill.sources.map((src) => (
                          <span key={src} className="tpl-skill-card__source">
                            {src}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          ) : null}
          {isJojoUnlocked ? (
            <StandStatsRadar axes={standStats} locale={locale} />
          ) : null}
          <TagList tags={entry.tags} />
        </div>
      );

    case 'certification':
      return (
        <div className="tpl-layout tpl-layout--certification">
          <div className="tpl-cert-box">
            <TemplateHeader entry={entry} />
            <p className="subcategory-panel__summary">{entry.summary}</p>
            <TagList tags={entry.tags} />
            <ActionLinkList links={entry.links} />
          </div>
        </div>
      );

    case 'contact':
      return (
        <div className="tpl-layout tpl-layout--contact">
          <TemplateHeader entry={entry} />
          <p className="subcategory-panel__summary">{entry.summary}</p>
          <ActionLinkList
            links={
              entry.links && entry.links.length > 0
                ? entry.links
                : [pdfActionLink]
            }
          />
          <ContactLegalNotice locale={locale} />
        </div>
      );
  }
}
