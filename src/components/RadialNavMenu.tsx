import gsap from 'gsap';
import { useEffect, useRef, type CSSProperties } from 'react';
import { CV_DATA } from '../data/cvData';
import { NAV_CATEGORIES } from '../data/navigation';
import type { NavCategoryId } from '../types/orb';
import { SubcategoryMenu } from './SubcategoryMenu';

export interface RadialNavMenuProps {
  activeCategoryId: NavCategoryId | null;
  activeSubcategoryId: string | null;
  onSelectCategory: (categoryId: NavCategoryId | null) => void;
  onSelectSubcategory: (subcategoryId: string) => void;
  onReturnToDark: () => void;
}

interface RadialCssVars extends CSSProperties {
  '--nx': string;
  '--ny': string;
}

/**
 * Menu principal rayonnant autour de la sphère lumineuse :
 * alimenté exclusivement par `NAV_CATEGORIES` (src/data/navigation.ts)
 * et `CV_DATA` (src/data/cvData.ts) pour ses sous-catégories dynamiques.
 */
export function RadialNavMenu({
  activeCategoryId,
  activeSubcategoryId,
  onSelectCategory,
  onSelectSubcategory,
  onReturnToDark,
}: RadialNavMenuProps) {
  const navRef = useRef<HTMLElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    const items = itemRefs.current.filter(
      (el): el is HTMLButtonElement => el !== null,
    );
    if (items.length === 0) {
      return;
    }

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    const tween = gsap.fromTo(
      items,
      {
        opacity: 0,
        scale: reducedMotion ? 1 : 0.84,
      },
      {
        opacity: 1,
        scale: 1,
        duration: reducedMotion ? 0.2 : 0.55,
        stagger: reducedMotion ? 0.02 : 0.055,
        ease: 'power3.out',
        clearProps: 'transform',
      },
    );

    return () => {
      tween.kill();
    };
  }, []);

  useEffect(() => {
    if (!activeCategoryId) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        onSelectCategory(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeCategoryId, onSelectCategory]);

  const activeCategory =
    NAV_CATEGORIES.find((cat) => cat.id === activeCategoryId) ?? null;
  const isDocked = activeCategory !== null;

  return (
    <div
      className={`radial-stage${isDocked ? ' radial-stage--docked' : ''}`}
      data-docked={isDocked}
    >
      {!isDocked ? (
        <svg
          className="radial-stage__rays"
          viewBox="-200 -200 400 400"
          aria-hidden="true"
        >
          {NAV_CATEGORIES.map((category) => {
            const rad = (category.angleDeg * Math.PI) / 180;
            const x1 = Math.cos(rad) * 58;
            const y1 = Math.sin(rad) * 58;
            const x2 = Math.cos(rad) * 145;
            const y2 = Math.sin(rad) * 145;
            return (
              <line
                key={category.id}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                className="radial-stage__ray-line"
              />
            );
          })}
        </svg>
      ) : null}

      <nav
        ref={navRef}
        className={`radial-nav${isDocked ? ' radial-nav--docked' : ''}`}
        aria-label="Navigation principale du CV"
      >
        {NAV_CATEGORIES.map((category, index) => {
          const rad = (category.angleDeg * Math.PI) / 180;
          const style: RadialCssVars = {
            '--nx': Math.cos(rad).toFixed(4),
            '--ny': Math.sin(rad).toFixed(4),
          };
          const isActive = category.id === activeCategoryId;

          return (
            <button
              key={category.id}
              ref={(el) => {
                itemRefs.current[index] = el;
              }}
              type="button"
              style={style}
              className={`radial-nav__item${isActive ? ' is-active' : ''}`}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => {
                onSelectCategory(isActive ? null : category.id);
              }}
            >
              <span className="radial-nav__dot" aria-hidden="true" />
              <span className="radial-nav__label">{category.label}</span>
            </button>
          );
        })}
      </nav>

      {activeCategory ? (
        <SubcategoryMenu
          category={activeCategory}
          collection={CV_DATA[activeCategory.id]}
          activeSubcategoryId={activeSubcategoryId}
          onSelectSubcategory={onSelectSubcategory}
          onCloseSection={() => {
            onSelectCategory(null);
          }}
        />
      ) : null}

      <button
        type="button"
        className="dark-shortcut-btn"
        aria-label="Revenir à l'écran sombre"
        title="Revenir à l'écran sombre"
        onClick={onReturnToDark}
      >
        <span className="dark-shortcut-btn__halo" aria-hidden="true" />
        <span className="dark-shortcut-btn__core" aria-hidden="true" />
      </button>
    </div>
  );
}
