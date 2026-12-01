import gsap from 'gsap';
import {
  useEffect,
  useRef,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { UI_COPY } from '../data/i18n';
import type {
  CvSectionCollection,
  CvSubcategoryEntry,
  Locale,
  NavCategoryDefinition,
  UnlockedTheme,
} from '../types/orb';
import { SectionTemplate } from './SectionTemplates';

export interface SubcategoryMenuProps {
  locale: Locale;
  category: NavCategoryDefinition;
  collection: CvSectionCollection;
  activeSubcategoryId: string | null;
  isJojoUnlocked: boolean;
  activeTheme: UnlockedTheme;
  onSelectSubcategory: (subcategoryId: string) => void;
  onCloseSection: () => void;
}

/**
 * Affiche dynamiquement les sous-catégories et le gabarit éditorial adapté
 * à partir de `CV_DATA[category.id]`, avec transitions GSAP et navigation Précédent / Suivant.
 */
export function SubcategoryMenu({
  locale,
  category,
  collection,
  activeSubcategoryId,
  isJojoUnlocked,
  activeTheme,
  onSelectSubcategory,
  onCloseSection,
}: SubcategoryMenuProps) {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLElement | null>(null);
  const items = collection.items;
  const copy = UI_COPY[locale].section;

  const selectedIndex = items.findIndex(
    (item) => item.id === activeSubcategoryId,
  );
  const resolvedIndex = selectedIndex >= 0 ? selectedIndex : 0;
  const selectedItem: CvSubcategoryEntry | null = items[resolvedIndex] ?? null;

  useEffect(() => {
    const tabs = tabRefs.current.filter(
      (el): el is HTMLButtonElement => el !== null,
    );
    if (tabs.length === 0) {
      return;
    }

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    const tween = gsap.fromTo(
      tabs,
      {
        opacity: 0,
        y: reducedMotion ? 0 : 8,
      },
      {
        opacity: 1,
        y: 0,
        duration: reducedMotion ? 0.15 : 0.35,
        stagger: reducedMotion ? 0 : 0.04,
        ease: 'power2.out',
        clearProps: 'transform',
      },
    );

    return () => {
      tween.kill();
    };
  }, [category.id, items.length]);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel || !selectedItem) {
      return;
    }

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    const tween = gsap.fromTo(
      panel,
      {
        opacity: 0,
        y: reducedMotion ? 0 : 10,
      },
      {
        opacity: 1,
        y: 0,
        duration: reducedMotion ? 0.15 : 0.32,
        ease: 'power2.out',
        clearProps: 'transform',
      },
    );

    return () => {
      tween.kill();
    };
  }, [category.id, selectedItem]);

  const countLabel =
    items.length <= 1
      ? `${String(items.length)} ${copy.entrySingular}`
      : `${String(items.length)} ${copy.entryPlural}`;

  const prevItem =
    items.length > 1
      ? items[(resolvedIndex - 1 + items.length) % items.length]
      : undefined;
  const nextItem =
    items.length > 1 ? items[(resolvedIndex + 1) % items.length] : undefined;

  const panelId = `panel-${category.id}`;
  const activeTabId = selectedItem
    ? `tab-${category.id}-${selectedItem.id}`
    : undefined;

  const handleCardKeyDown = (event: ReactKeyboardEvent<HTMLElement>): void => {
    const body = bodyRef.current;
    if (!body) {
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      body.scrollBy({ top: 72, behavior: 'smooth' });
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      body.scrollBy({ top: -72, behavior: 'smooth' });
    } else if (event.key === 'PageDown') {
      event.preventDefault();
      body.scrollBy({ top: body.clientHeight * 0.85, behavior: 'smooth' });
    } else if (event.key === 'PageUp') {
      event.preventDefault();
      body.scrollBy({ top: -body.clientHeight * 0.85, behavior: 'smooth' });
    }
  };

  const handleTabKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
    index: number,
  ): void => {
    const count = items.length;
    if (count <= 1) {
      return;
    }

    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % count;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + count) % count;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = count - 1;
    }

    if (nextIndex !== null) {
      const targetItem = items[nextIndex];
      if (!targetItem) {
        return;
      }
      event.preventDefault();
      onSelectSubcategory(targetItem.id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <section
      id="cv-section-content"
      tabIndex={-1}
      className="radial-preview-card"
      aria-label={`${copy.regionPrefix} ${category.label}`}
      onKeyDown={handleCardKeyDown}
    >
      <header className="radial-preview-card__header">
        <div className="radial-preview-card__title-row">
          <div>
            <p className="radial-preview-card__eyebrow">{copy.eyebrow}</p>
            <h2 className="radial-preview-card__title">{category.label}</h2>
          </div>
          <span className="subcategory-count" aria-live="polite">
            {countLabel}
          </span>
        </div>
        <p className="radial-preview-card__intro">{collection.intro}</p>
      </header>

      <div
        ref={bodyRef}
        className="radial-preview-card__body"
        tabIndex={0}
        role="region"
        aria-label={`${copy.scrollablePrefix} ${category.label}`}
      >
        {items.length > 0 ? (
          <>
            <div
              className="subcategory-tabs"
              role="tablist"
              aria-label={`${copy.tabsPrefix} ${category.label}`}
            >
              {items.map((item, index) => {
                const isSelected = selectedItem?.id === item.id;
                return (
                  <button
                    key={item.id}
                    id={`tab-${category.id}-${item.id}`}
                    ref={(el) => {
                      tabRefs.current[index] = el;
                    }}
                    type="button"
                    role="tab"
                    tabIndex={isSelected ? 0 : -1}
                    aria-selected={isSelected}
                    aria-controls={panelId}
                    className={`subcategory-tab${isSelected ? ' is-selected' : ''}`}
                    onKeyDown={(event) => {
                      handleTabKeyDown(event, index);
                    }}
                    onClick={() => {
                      onSelectSubcategory(item.id);
                    }}
                  >
                    {item.title}
                  </button>
                );
              })}
            </div>

            {selectedItem ? (
              <article
                id={panelId}
                ref={panelRef}
                className="subcategory-panel"
                role="tabpanel"
                aria-labelledby={activeTabId}
              >
                <SectionTemplate
                  locale={locale}
                  sectionKind={collection.sectionKind}
                  entry={selectedItem}
                  isJojoUnlocked={isJojoUnlocked}
                  activeTheme={activeTheme}
                />
              </article>
            ) : null}
          </>
        ) : (
          <p className="subcategory-empty">
            {copy.emptyPrefix} <code>src/data/cvData.json</code>{' '}
            {copy.emptySuffix}
          </p>
        )}
      </div>

      <div className="radial-preview-card__footer">
        {isJojoUnlocked && activeTheme === 'stand' ? (
          <button
            type="button"
            className="tbc-btn"
            onClick={onCloseSection}
            aria-label={copy.tbcAriaLabel}
          >
            <span className="tbc-btn__label">To Be Continued</span>
            <span className="tbc-btn__arrow" aria-hidden="true">
              ➔
            </span>
          </button>
        ) : (
          <button
            type="button"
            className="radial-preview-card__back"
            onClick={onCloseSection}
          >
            {copy.recenterOrb}
          </button>
        )}

        {prevItem && nextItem ? (
          <div className="tpl-nav-arrows">
            <button
              type="button"
              className="tpl-arrow-btn"
              onClick={() => {
                onSelectSubcategory(prevItem.id);
              }}
              aria-label={`${copy.prevAriaPrefix} ${prevItem.title}`}
            >
              {copy.prevLabel}
            </button>
            <button
              type="button"
              className="tpl-arrow-btn"
              onClick={() => {
                onSelectSubcategory(nextItem.id);
              }}
              aria-label={`${copy.nextAriaPrefix} ${nextItem.title}`}
            >
              {copy.nextLabel}
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
