import gsap from 'gsap';
import { useEffect, useRef } from 'react';
import type {
  CvSectionCollection,
  CvSubcategoryEntry,
  NavCategoryDefinition,
} from '../types/orb';

export interface SubcategoryMenuProps {
  category: NavCategoryDefinition;
  collection: CvSectionCollection;
  activeSubcategoryId: string | null;
  onSelectSubcategory: (subcategoryId: string) => void;
  onCloseSection: () => void;
}

/**
 * Affiche dynamiquement les sous-catégories et un aperçu structuré
 * à partir de `CV_DATA[category.id]`. Toute modification dans `src/data/cvData.ts`
 * met automatiquement à jour la liste et le contenu sans toucher au code.
 */
export function SubcategoryMenu({
  category,
  collection,
  activeSubcategoryId,
  onSelectSubcategory,
  onCloseSection,
}: SubcategoryMenuProps) {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const items = collection.items;

  const selectedItem: CvSubcategoryEntry | null =
    items.find((item) => item.id === activeSubcategoryId) ?? items[0] ?? null;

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

  const countLabel =
    items.length <= 1
      ? `${String(items.length)} entrée`
      : `${String(items.length)} entrées`;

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
            <article className="subcategory-panel" role="tabpanel">
              <div className="subcategory-panel__head">
                <h3 className="subcategory-panel__title">
                  {selectedItem.title}
                </h3>
                {selectedItem.subtitle ||
                selectedItem.period ||
                selectedItem.location ? (
                  <p className="subcategory-panel__meta">
                    {[
                      selectedItem.subtitle,
                      selectedItem.period,
                      selectedItem.location,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                ) : null}
              </div>

              <p className="subcategory-panel__summary">
                {selectedItem.summary}
              </p>

              {selectedItem.highlights && selectedItem.highlights.length > 0 ? (
                <ul className="subcategory-panel__highlights">
                  {selectedItem.highlights.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              ) : null}

              {selectedItem.tags && selectedItem.tags.length > 0 ? (
                <div className="subcategory-panel__tags">
                  {selectedItem.tags.map((tag) => (
                    <span key={tag} className="subcategory-panel__tag">
                      {tag}
                    </span>
                  ))}
                </div>
              ) : null}
            </article>
          ) : null}
        </>
      ) : (
        <p className="subcategory-empty">
          Aucune sous-catégorie définie dans <code>src/data/cvData.ts</code>{' '}
          pour cette section.
        </p>
      )}

      <div className="radial-preview-card__footer">
        <button
          type="button"
          className="radial-preview-card__back"
          onClick={onCloseSection}
        >
          Recentrer la sphère
        </button>
      </div>
    </section>
  );
}
