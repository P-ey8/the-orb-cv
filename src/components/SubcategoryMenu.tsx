import gsap from 'gsap';
import { useEffect, useRef } from 'react';
import type {
  CvSectionCollection,
  CvSubcategoryEntry,
  NavCategoryDefinition,
  UnlockedTheme,
} from '../types/orb';
import { SectionTemplate } from './SectionTemplates';

export interface SubcategoryMenuProps {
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
  category,
  collection,
  activeSubcategoryId,
  isJojoUnlocked,
  activeTheme,
  onSelectSubcategory,
  onCloseSection,
}: SubcategoryMenuProps) {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const panelRef = useRef<HTMLElement | null>(null);
  const items = collection.items;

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
      ? `${String(items.length)} entrée`
      : `${String(items.length)} entrées`;

  const prevItem =
    items.length > 1
      ? items[(resolvedIndex - 1 + items.length) % items.length]
      : undefined;
  const nextItem =
    items.length > 1 ? items[(resolvedIndex + 1) % items.length] : undefined;

  return (
    <section
      className="radial-preview-card"
      aria-label={`Section ${category.label}`}
    >
      <header className="radial-preview-card__header">
        <div className="radial-preview-card__title-row">
          <div>
            <p className="radial-preview-card__eyebrow">Section active</p>
            <h2 className="radial-preview-card__title">{category.label}</h2>
          </div>
          <span className="subcategory-count" aria-live="polite">
            {countLabel}
          </span>
        </div>
        <p className="radial-preview-card__intro">{collection.intro}</p>
      </header>

      <div className="radial-preview-card__body">
        {items.length > 0 ? (
          <>
            <div
              className="subcategory-tabs"
              role="tablist"
              aria-label={`Sous-catégories de ${category.label}`}
            >
              {items.map((item, index) => {
                const isSelected = selectedItem?.id === item.id;
                return (
                  <button
                    key={item.id}
                    ref={(el) => {
                      tabRefs.current[index] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={`subcategory-tab${isSelected ? ' is-selected' : ''}`}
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
                ref={panelRef}
                className="subcategory-panel"
                role="tabpanel"
              >
                <SectionTemplate
                  sectionKind={collection.sectionKind}
                  entry={selectedItem}
                  isJojoUnlocked={isJojoUnlocked}
                />
              </article>
            ) : null}
          </>
        ) : (
          <p className="subcategory-empty">
            Aucune sous-catégorie définie dans <code>src/data/cvData.ts</code>{' '}
            pour cette section.
          </p>
        )}
      </div>

      <div className="radial-preview-card__footer">
        {isJojoUnlocked && activeTheme === 'stand' ? (
          <button
            type="button"
            className="tbc-btn"
            onClick={onCloseSection}
            aria-label="To Be Continued — Recentrer la sphère"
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
            Recentrer la sphère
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
              aria-label={`Sous-catégorie précédente : ${prevItem.title}`}
            >
              ← Précédent
            </button>
            <button
              type="button"
              className="tpl-arrow-btn"
              onClick={() => {
                onSelectSubcategory(nextItem.id);
              }}
              aria-label={`Sous-catégorie suivante : ${nextItem.title}`}
            >
              Suivant →
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
