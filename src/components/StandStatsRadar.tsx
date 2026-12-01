import gsap from 'gsap';
import { useEffect, useRef } from 'react';
import { UI_COPY } from '../data/i18n';
import type { Locale, StandStatAxis, StandStatRank } from '../types/orb';

export interface StandStatsRadarProps {
  axes: readonly StandStatAxis[];
  locale?: Locale;
}

const RANKS: readonly StandStatRank[] = ['E', 'D', 'C', 'B', 'A'];
const CENTER_X = 160;
const CENTER_Y = 132;
const MAX_RADIUS = 82;

function getVertex(index: number, total: number, radius: number) {
  const angle = -Math.PI / 2 + (index * Math.PI * 2) / total;
  return {
    x: CENTER_X + Math.cos(angle) * radius,
    y: CENTER_Y + Math.sin(angle) * radius,
  };
}

function buildPolygonPoints(values: readonly number[]): string {
  return values
    .map((ratio, index) => {
      const pt = getVertex(index, values.length, MAX_RADIUS * ratio);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');
}

/**
 * Diagramme radar hexagonal animé inspiré des fiches « Stand Stats » (rangs E → A),
 * débloqué dans la section Compétences après résolution de l'énigme JoJo.
 */
export function StandStatsRadar({ axes, locale = 'fr' }: StandStatsRadarProps) {
  const polygonRef = useRef<SVGPolygonElement | null>(null);
  const dotsRef = useRef<SVGGElement | null>(null);
  const copy = UI_COPY[locale].standRadar;

  useEffect(() => {
    const polygon = polygonRef.current;
    const dots = dotsRef.current;
    if (!polygon || !dots) {
      return;
    }

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    if (reducedMotion) {
      gsap.set([polygon, dots], { opacity: 1, scale: 1 });
      return;
    }

    const tl = gsap.timeline();
    tl.fromTo(
      polygon,
      {
        scale: 0.08,
        opacity: 0,
        svgOrigin: `${String(CENTER_X)} ${String(CENTER_Y)}`,
      },
      {
        scale: 1,
        opacity: 1,
        duration: 0.72,
        ease: 'power3.out',
      },
    ).fromTo(
      dots,
      { opacity: 0 },
      { opacity: 1, duration: 0.35, ease: 'power2.out' },
      0.38,
    );

    return () => {
      tl.kill();
    };
  }, [axes]);

  if (axes.length < 3) {
    return null;
  }

  const statPoints = buildPolygonPoints(axes.map((axis) => axis.value));

  return (
    <div className="stand-radar" aria-label={copy.ariaLabel}>
      <div className="stand-radar__header">
        <span className="stand-radar__eyebrow">{copy.eyebrow}</span>
        <span className="stand-radar__badge">{copy.badge}</span>
      </div>

      <svg
        className="stand-radar__svg"
        viewBox="0 0 320 264"
        role="img"
        aria-label={copy.ariaLabel}
      >
        {/* Cercles concentriques de rangs E à A */}
        {RANKS.map((rank, ringIndex) => {
          const ratio = (ringIndex + 1) / RANKS.length;
          const r = MAX_RADIUS * ratio;
          return (
            <g key={rank}>
              <circle
                cx={CENTER_X}
                cy={CENTER_Y}
                r={r}
                className="stand-radar__ring"
              />
              <text
                x={CENTER_X + 4}
                y={CENTER_Y - r + 10}
                className="stand-radar__rank-tick"
              >
                {rank}
              </text>
            </g>
          );
        })}

        {/* Axes radiaux */}
        {axes.map((axis, index) => {
          const end = getVertex(index, axes.length, MAX_RADIUS);
          return (
            <line
              key={axis.id}
              x1={CENTER_X}
              y1={CENTER_Y}
              x2={end.x}
              y2={end.y}
              className="stand-radar__axis"
            />
          );
        })}

        {/* Polygone de statistiques animé */}
        <polygon
          ref={polygonRef}
          points={statPoints}
          className="stand-radar__area"
        />

        {/* Sommets lumineux */}
        <g ref={dotsRef}>
          {axes.map((axis, index) => {
            const pt = getVertex(index, axes.length, MAX_RADIUS * axis.value);
            return (
              <circle
                key={axis.id}
                cx={pt.x}
                cy={pt.y}
                r={3.2}
                className="stand-radar__dot"
              />
            );
          })}
        </g>

        {/* Libellés et rangs autour de l'hexagone */}
        {axes.map((axis, index) => {
          const labelPt = getVertex(index, axes.length, MAX_RADIUS + 26);
          const anchor =
            labelPt.x < CENTER_X - 10
              ? 'end'
              : labelPt.x > CENTER_X + 10
                ? 'start'
                : 'middle';
          const yShift =
            labelPt.y < CENTER_Y - MAX_RADIUS
              ? -2
              : labelPt.y > CENTER_Y + MAX_RADIUS
                ? 8
                : 3;

          return (
            <text
              key={axis.id}
              x={labelPt.x}
              y={labelPt.y + yShift}
              textAnchor={anchor}
              className="stand-radar__label"
            >
              <tspan>{axis.label}</tspan>
              <tspan className="stand-radar__label-rank"> · {axis.rank}</tspan>
            </text>
          );
        })}
      </svg>
    </div>
  );
}
