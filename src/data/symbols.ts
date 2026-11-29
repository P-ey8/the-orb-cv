import stoneMaskSvg from '../assets/symbols/01-stone-mask.svg?raw';
import redAjaSvg from '../assets/symbols/02-red-aja.svg?raw';
import tarotStarSvg from '../assets/symbols/03-tarot-star.svg?raw';
import standArrowSvg from '../assets/symbols/04-stand-arrow.svg?raw';
import ladybugSvg from '../assets/symbols/05-ladybug.svg?raw';
import butterflySvg from '../assets/symbols/06-butterfly.svg?raw';
import horseSvg from '../assets/symbols/07-horse.svg?raw';
import anchorSvg from '../assets/symbols/08-anchor.svg?raw';
import volcanoSvg from '../assets/symbols/09-volcano.svg?raw';
import type { JojoSymbolDefinition } from '../types/orb';

/**
 * Référentiel isolé des 9 symboles correspondant aux Parties 1 à 9
 * de JoJo's Bizarre Adventure.
 */
export const JOJO_SYMBOLS: readonly JojoSymbolDefinition[] = [
  {
    id: 'stone-mask',
    order: 1,
    symbolName: 'Masque de pierre',
    partTitle: 'Phantom Blood',
    svgMarkup: stoneMaskSvg,
  },
  {
    id: 'red-aja',
    order: 2,
    symbolName: "Pierre rouge d'Aja",
    partTitle: 'Battle Tendency',
    svgMarkup: redAjaSvg,
  },
  {
    id: 'tarot-star',
    order: 3,
    symbolName: 'Carte de tarot',
    partTitle: 'Stardust Crusaders',
    svgMarkup: tarotStarSvg,
  },
  {
    id: 'stand-arrow',
    order: 4,
    symbolName: 'Flèche',
    partTitle: 'Diamond is Unbreakable',
    svgMarkup: standArrowSvg,
  },
  {
    id: 'ladybug',
    order: 5,
    symbolName: 'Coccinelle',
    partTitle: 'Golden Wind',
    svgMarkup: ladybugSvg,
  },
  {
    id: 'butterfly',
    order: 6,
    symbolName: 'Papillon',
    partTitle: 'Stone Ocean',
    svgMarkup: butterflySvg,
  },
  {
    id: 'horse',
    order: 7,
    symbolName: 'Cheval',
    partTitle: 'Steel Ball Run',
    svgMarkup: horseSvg,
  },
  {
    id: 'anchor',
    order: 8,
    symbolName: 'Ancre',
    partTitle: 'JoJolion',
    svgMarkup: anchorSvg,
  },
  {
    id: 'volcano',
    order: 9,
    symbolName: 'Volcan',
    partTitle: 'The JOJOLands',
    svgMarkup: volcanoSvg,
  },
] as const;
