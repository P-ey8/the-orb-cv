import gsap from 'gsap';
import { useEffect, useRef, type CSSProperties } from 'react';
import { CV_DATA } from '../data/cvData';
import { NAV_CATEGORIES } from '../data/navigation';
import type { NavCategoryId, UnlockedTheme } from '../types/orb';
import { SubcategoryMenu } from './SubcategoryMenu';

export interface RadialNavMenuProps {
  activeCategoryId: NavCategoryId | null;
  activeSubcategoryId: string | null;
  isJojoUnlocked: boolean;
  activeTheme: UnlockedTheme;
  onSelectCategory: (categoryId: NavCategoryId | null) => void;
  onSelectSubcategory: (subcategoryId: string) => void;
  onToggleTheme: () => void;
  onReturnToDark: () => void;
}

interface RadialCssVars extends CSSProperties {
  '--nx': string;
  '--ny': string;
}

/**
 * Menu principal rayonnant autour de la sphère lumineuse :
 * alimenté par `NAV_CATEGORIES` et `CV_DATA`, avec récompenses exclusives
 * du mode « Aura Stand » (badge honorifique, sélecteur de thème et onomatopées ゴゴゴゴ).
 */
export function RadialNavMenu({
  activeCategoryId,
  activeSubcategoryId,
  isJojoUnlocked,
  activeTheme,
  onSelectCategory,
  onSelectSubcategory,
  onToggleTheme,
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
  const isStandActive = isJojoUnlocked && activeTheme === 'stand';

  return (
    <div
      className={`radial-stage${isDocked ? ' radial-stage--docked' : ''}`}
      data-docked={isDocked}
    >
      {/* Badge honorifique & sélecteur de thème (uniquement si énigme résolue) */}
      {isJojoUnlocked ? (
        <div
          className="jojo-bar"
          role="region"
          aria-label="Mode Stand débloqué et sélecteur de thème"
        >
          <span className="jojo-bar__badge">
            <span className="jojo-bar__star" aria-hidden="true">
              ★
            </span>
            Lignée Joestar · Mode Stand
          </span>
          <button
            type="button"
            className="jojo-bar__toggle"
            aria-pressed={activeTheme === 'stand'}
            onClick={onToggleTheme}
          >
            {activeTheme === 'stand' ? 'Thème Solaire' : 'Thème Aura Stand'}
          </button>
        </div>
      ) : null}

      {/* Onomatopées ゴゴゴゴ flottantes très discrètes autour de la sphère */}
      {isStandActive ? (
        <div className="menacing-field" aria-hidden="true">
          <span className="menacing-glyph menacing-glyph--1">ゴ</span>
          <span className="menacing-glyph menacing-glyph--2">ゴ</span>
          <span className="menacing-glyph menacing-glyph--3">ゴ</span>
          <span className="menacing-glyph menacing-glyph--4">ゴ</span>
        </div>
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
              {isStandActive ? (
                <span className="radial-nav__menacing" aria-hidden="true">
                  ゴ
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {activeCategory ? (
        <SubcategoryMenu
          category={activeCategory}
          collection={CV_DATA[activeCategory.id]}
          activeSubcategoryId={activeSubcategoryId}
          isJojoUnlocked={isJojoUnlocked}
          activeTheme={activeTheme}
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
