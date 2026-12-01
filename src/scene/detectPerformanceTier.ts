import {
  DARK_DUST_COUNT,
  ELECTRIC_ARC_COUNT,
  ELECTRIC_PARTICLE_COUNT,
  MAX_PIXEL_RATIO,
  ORB_HEIGHT_SEGMENTS,
  ORB_WIDTH_SEGMENTS,
  SOLAR_PARTICLE_COUNT,
} from './constants';

export type PerformanceTier = 'high' | 'medium' | 'low';

export interface ScenePerformanceBudget {
  tier: PerformanceTier;
  maxPixelRatio: number;
  antialias: boolean;
  orbWidthSegments: number;
  orbHeightSegments: number;
  coronaSegments: number;
  darkDustCount: number;
  solarParticleCount: number;
  electricParticleCount: number;
  electricArcCount: number;
  enableMidMist: boolean;
}

interface NavigatorWithDeviceMemory extends Navigator {
  readonly deviceMemory?: number;
}

/**
 * Évalue de manière légère les capacités matérielles de l'appareil afin
 * d'adapter le pixelRatio, le nombre de particules et la densité géométrique
 * sans compromettre la fluidité sur mobile ou GPU modeste.
 */
export function detectScenePerformanceBudget(): ScenePerformanceBudget {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return buildBudgetForTier('high');
  }

  const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches;
  const cores = navigator.hardwareConcurrency || 4;
  const navWithMem = navigator as NavigatorWithDeviceMemory;
  const deviceMemory =
    typeof navWithMem.deviceMemory === 'number' ? navWithMem.deviceMemory : 8;

  if (
    prefersReducedMotion ||
    cores <= 2 ||
    deviceMemory <= 2 ||
    (isCoarsePointer && (cores <= 4 || deviceMemory <= 4))
  ) {
    return buildBudgetForTier('low');
  }

  if (isCoarsePointer || cores <= 4 || deviceMemory <= 4) {
    return buildBudgetForTier('medium');
  }

  return buildBudgetForTier('high');
}

function buildBudgetForTier(tier: PerformanceTier): ScenePerformanceBudget {
  if (tier === 'low') {
    return {
      tier,
      maxPixelRatio: 1.25,
      antialias: false,
      orbWidthSegments: 36,
      orbHeightSegments: 36,
      coronaSegments: 28,
      darkDustCount: 40,
      solarParticleCount: 44,
      electricParticleCount: 48,
      electricArcCount: 4,
      enableMidMist: false,
    };
  }

  if (tier === 'medium') {
    return {
      tier,
      maxPixelRatio: 1.5,
      antialias: true,
      orbWidthSegments: 48,
      orbHeightSegments: 48,
      coronaSegments: 36,
      darkDustCount: 72,
      solarParticleCount: 78,
      electricParticleCount: 84,
      electricArcCount: 6,
      enableMidMist: true,
    };
  }

  return {
    tier,
    maxPixelRatio: MAX_PIXEL_RATIO,
    antialias: true,
    orbWidthSegments: ORB_WIDTH_SEGMENTS,
    orbHeightSegments: ORB_HEIGHT_SEGMENTS,
    coronaSegments: 48,
    darkDustCount: DARK_DUST_COUNT,
    solarParticleCount: SOLAR_PARTICLE_COUNT,
    electricParticleCount: ELECTRIC_PARTICLE_COUNT,
    electricArcCount: ELECTRIC_ARC_COUNT,
    enableMidMist: true,
  };
}
