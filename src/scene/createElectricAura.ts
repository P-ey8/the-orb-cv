import gsap from 'gsap';
import * as THREE from 'three';
import {
  ELECTRIC_ARC_COUNT,
  ELECTRIC_ARC_DEPTH,
  ELECTRIC_ARC_SEGMENTS,
  ELECTRIC_MAUVE_HEX,
  ELECTRIC_PARTICLE_COUNT,
  ELECTRIC_PINK_HEX,
  ELECTRIC_VIOLET_HEX,
  ORB_RADIUS,
} from './constants';

export interface ElectricAuraOptions {
  particleCount?: number;
  arcCount?: number;
}

export interface ElectricAuraResources {
  group: THREE.Group;
  setActive: (active: boolean) => void;
  setOvercharge: (multiplier: number) => void;
  getEnergyLevel: () => number;
  update: (
    deltaTime: number,
    elapsedTime: number,
    reducedMotion?: boolean,
  ) => void;
  dispose: () => void;
}

interface ElectricSpark {
  radius: number;
  baseRadius: number;
  theta: number;
  phi: number;
  speedTheta: number;
  speedPhi: number;
  outwardSpeed: number;
  life: number;
  maxLife: number;
}

interface FractalArcSeed {
  startDir: THREE.Vector3;
  endDir: THREE.Vector3;
  driftAxis: THREE.Vector3;
  driftSpeed: number;
  age: number;
  lifetime: number;
  jitterScale: number;
  seedOffset: number;
}

function createSparkTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');

  if (context) {
    const center = size / 2;
    const gradient = context.createRadialGradient(
      center,
      center,
      0,
      center,
      center,
      center,
    );
    gradient.addColorStop(0, 'rgba(255, 245, 252, 1)');
    gradient.addColorStop(0.26, 'rgba(244, 114, 182, 0.9)');
    gradient.addColorStop(0.62, 'rgba(192, 132, 252, 0.34)');
    gradient.addColorStop(1, 'rgba(124, 58, 237, 0)');

    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function randomUnitVector(target: THREE.Vector3): THREE.Vector3 {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  target.set(
    Math.sin(phi) * Math.cos(theta),
    Math.cos(phi),
    Math.sin(phi) * Math.sin(theta),
  );
  return target;
}

function resetSpark(spark: ElectricSpark, randomAge: boolean): void {
  spark.baseRadius = ORB_RADIUS + 0.04 + Math.random() * 0.14;
  spark.radius = spark.baseRadius;
  spark.theta = Math.random() * Math.PI * 2;
  spark.phi = Math.acos(2 * Math.random() - 1);
  spark.speedTheta =
    (Math.random() > 0.5 ? 1 : -1) * (0.55 + Math.random() * 1.1);
  spark.speedPhi = (Math.random() - 0.5) * 0.65;
  spark.outwardSpeed = 0.18 + Math.random() * 0.28;
  spark.maxLife = 0.55 + Math.random() * 0.85;
  spark.life = randomAge ? Math.random() * spark.maxLife : 0;
}

function resetArcSeed(seed: FractalArcSeed, helper: THREE.Vector3): void {
  randomUnitVector(seed.startDir);
  randomUnitVector(helper);

  seed.driftAxis.crossVectors(seed.startDir, helper);
  if (seed.driftAxis.lengthSq() < 1e-4) {
    seed.driftAxis.set(0, 1, 0);
  } else {
    seed.driftAxis.normalize();
  }

  const spanAngle = 0.45 + Math.random() * 0.65;
  seed.endDir
    .copy(seed.startDir)
    .applyAxisAngle(seed.driftAxis, spanAngle)
    .normalize();
  seed.driftSpeed =
    (Math.random() > 0.5 ? 1 : -1) * (0.28 + Math.random() * 0.45);
  seed.age = 0;
  seed.lifetime = 0.32 + Math.random() * 0.42;
  seed.jitterScale = 0.15 + Math.random() * 0.11;
  seed.seedOffset = Math.random() * 100;
}

/**
 * Crée le système électrique rose / mauve / violet au survol (Phase 8.2) :
 * - arcs électriques organiques générés par midpoint displacement fractal sur la sphère,
 * - micro-étincelles en dégradé rose (#F472B6) → mauve (#C084FC) → violet (#7C3AED)
 *   qui se dissipent autour de la surface en AdditiveBlending.
 */
export function createElectricAura(
  options: ElectricAuraOptions = {},
): ElectricAuraResources {
  const particleCount = options.particleCount ?? ELECTRIC_PARTICLE_COUNT;
  const arcCount = options.arcCount ?? ELECTRIC_ARC_COUNT;

  const group = new THREE.Group();
  group.name = 'ElectricAura';
  group.visible = false;

  const energy = { value: 0 };
  const overcharge = { value: 1 };
  let isCurrentlyActive = false;

  const colorPink = new THREE.Color(ELECTRIC_PINK_HEX);
  const colorMauve = new THREE.Color(ELECTRIC_MAUVE_HEX);
  const colorViolet = new THREE.Color(ELECTRIC_VIOLET_HEX);
  const colorCoreHot = new THREE.Color(0xfce7f3);
  const tempColor = new THREE.Color();

  // --- 1. Micro-étincelles rose / mauve / violet ---
  const sparks: ElectricSpark[] = [];
  const sparkPositions = new Float32Array(particleCount * 3);
  const sparkColors = new Float32Array(particleCount * 3);

  for (let i = 0; i < particleCount; i += 1) {
    const spark: ElectricSpark = {
      radius: ORB_RADIUS + 0.08,
      baseRadius: ORB_RADIUS + 0.08,
      theta: 0,
      phi: 0,
      speedTheta: 0,
      speedPhi: 0,
      outwardSpeed: 0,
      life: 0,
      maxLife: 1,
    };
    resetSpark(spark, true);
    sparks.push(spark);

    const t = i / particleCount;
    if (t < 0.35) {
      tempColor.copy(colorPink).lerp(colorMauve, t / 0.35);
    } else {
      tempColor.copy(colorMauve).lerp(colorViolet, (t - 0.35) / 0.65);
    }

    const idx = i * 3;
    sparkColors[idx] = tempColor.r;
    sparkColors[idx + 1] = tempColor.g;
    sparkColors[idx + 2] = tempColor.b;
  }

  const sparkGeometry = new THREE.BufferGeometry();
  const sparkPosAttr = new THREE.BufferAttribute(sparkPositions, 3);
  sparkPosAttr.setUsage(THREE.DynamicDrawUsage);
  sparkGeometry.setAttribute('position', sparkPosAttr);
  sparkGeometry.setAttribute(
    'color',
    new THREE.BufferAttribute(sparkColors, 3),
  );

  const sparkTexture = createSparkTexture();
  const sparkMaterial = new THREE.PointsMaterial({
    map: sparkTexture,
    vertexColors: true,
    size: 0.11,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });

  const sparkPoints = new THREE.Points(sparkGeometry, sparkMaterial);
  sparkPoints.name = 'ElectricSparks';

  // --- 2. Arcs fractals dynamiques (Midpoint Displacement) ---
  const verticesPerArc = ELECTRIC_ARC_SEGMENTS * 2;
  const totalVertices = arcCount * verticesPerArc;
  const arcPositions = new Float32Array(totalVertices * 3);
  const arcColors = new Float32Array(totalVertices * 3);

  const arcGeometry = new THREE.BufferGeometry();
  const arcPosAttr = new THREE.BufferAttribute(arcPositions, 3);
  arcPosAttr.setUsage(THREE.DynamicDrawUsage);
  const arcColorAttr = new THREE.BufferAttribute(arcColors, 3);
  arcColorAttr.setUsage(THREE.DynamicDrawUsage);
  arcGeometry.setAttribute('position', arcPosAttr);
  arcGeometry.setAttribute('color', arcColorAttr);

  const arcMaterial = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const arcs = new THREE.LineSegments(arcGeometry, arcMaterial);
  arcs.name = 'ElectricFractalArcs';

  // Pré-allocation des points fractals (ELECTRIC_ARC_SEGMENTS + 1 points par arc)
  const fractalPoints: THREE.Vector3[] = [];
  for (let i = 0; i <= ELECTRIC_ARC_SEGMENTS; i += 1) {
    fractalPoints.push(new THREE.Vector3());
  }

  const helperVec = new THREE.Vector3();
  const segDir = new THREE.Vector3();
  const normalVec = new THREE.Vector3();
  const tangentVec = new THREE.Vector3();

  const arcSeeds: FractalArcSeed[] = [];
  for (let i = 0; i < arcCount; i += 1) {
    const seed: FractalArcSeed = {
      startDir: new THREE.Vector3(0, 1, 0),
      endDir: new THREE.Vector3(1, 0, 0),
      driftAxis: new THREE.Vector3(0, 0, 1),
      driftSpeed: 0.35,
      age: 0,
      lifetime: 0.45,
      jitterScale: 0.18,
      seedOffset: i * 13.7,
    };
    resetArcSeed(seed, helperVec);
    seed.age = Math.random() * seed.lifetime;
    arcSeeds.push(seed);
  }

  group.add(sparkPoints, arcs);

  const computeGradientColor = (t: number, out: THREE.Color): void => {
    // Centre de l'arc chaud (rose-blanc), bords mauve → violet profond
    const distFromMid = Math.abs(t - 0.5) * 2;
    if (distFromMid < 0.35) {
      out.copy(colorCoreHot).lerp(colorPink, distFromMid / 0.35);
    } else if (distFromMid < 0.72) {
      out.copy(colorPink).lerp(colorMauve, (distFromMid - 0.35) / 0.37);
    } else {
      out.copy(colorMauve).lerp(colorViolet, (distFromMid - 0.72) / 0.28);
    }
  };

  const pseudoRand = (n: number): number => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return (x - Math.floor(x)) * 2 - 1;
  };

  const buildFractalArc = (
    seed: FractalArcSeed,
    level: number,
    timeBucket: number,
    arcIndex: number,
  ): void => {
    const pStart = fractalPoints[0];
    const pEnd = fractalPoints[ELECTRIC_ARC_SEGMENTS];
    if (!pStart || !pEnd) {
      return;
    }

    const baseShell = ORB_RADIUS + 0.032;
    pStart.copy(seed.startDir).multiplyScalar(baseShell);
    pEnd.copy(seed.endDir).multiplyScalar(baseShell);

    let step = ELECTRIC_ARC_SEGMENTS;
    let amp = seed.jitterScale * level;

    for (let d = 0; d < ELECTRIC_ARC_DEPTH; d += 1) {
      const half = step >> 1;
      for (let i = 0; i < ELECTRIC_ARC_SEGMENTS; i += step) {
        const pA = fractalPoints[i];
        const pB = fractalPoints[i + step];
        const pMid = fractalPoints[i + half];
        if (!pA || !pB || !pMid) {
          continue;
        }

        pMid.addVectors(pA, pB).multiplyScalar(0.5);
        normalVec.copy(pMid).normalize();
        segDir.subVectors(pB, pA);

        tangentVec.crossVectors(normalVec, segDir);
        if (tangentVec.lengthSq() < 1e-6) {
          tangentVec.set(0, 1, 0);
        } else {
          tangentVec.normalize();
        }

        const hashKey =
          seed.seedOffset +
          timeBucket * 19.3 +
          d * 31.7 +
          i * 7.1 +
          arcIndex * 11.3;
        const lateral = pseudoRand(hashKey) * amp;
        const radialLift =
          (0.03 + Math.abs(pseudoRand(hashKey + 5.7)) * 0.085) * level;

        pMid.addScaledVector(tangentVec, lateral);
        pMid.normalize().multiplyScalar(baseShell + radialLift);
      }
      step = half;
      amp *= 0.54;
    }
  };

  const setActive = (active: boolean): void => {
    if (active === isCurrentlyActive) {
      return;
    }
    isCurrentlyActive = active;

    if (active) {
      group.visible = true;
    }

    gsap.to(energy, {
      value: active ? 1 : 0,
      duration: active ? 0.38 : 0.65,
      ease: 'power2.out',
      overwrite: 'auto',
      onComplete: () => {
        if (!isCurrentlyActive && energy.value <= 0.005) {
          group.visible = false;
        }
      },
    });
  };

  const setOvercharge = (multiplier: number): void => {
    gsap.to(overcharge, {
      value: Math.max(0.5, multiplier),
      duration: 0.35,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  const update = (
    deltaTime: number,
    elapsedTime: number,
    reducedMotion = false,
  ): void => {
    const baseLevel = energy.value;
    if (baseLevel <= 0.005) {
      return;
    }

    const level = baseLevel * overcharge.value;
    group.visible = true;

    if (reducedMotion) {
      sparkMaterial.opacity = level * 0.45;
      arcMaterial.opacity = 0;
      return;
    }

    // --- 1. Mise à jour des étincelles qui se dissipent ---
    for (let i = 0; i < sparks.length; i += 1) {
      const spark = sparks[i];
      if (!spark) {
        continue;
      }

      spark.life += deltaTime;
      if (spark.life >= spark.maxLife) {
        resetSpark(spark, false);
      }

      const lifeRatio = spark.life / spark.maxLife;
      spark.theta += spark.speedTheta * deltaTime * (0.7 + level * 0.9);
      spark.phi += spark.speedPhi * deltaTime;
      spark.radius = spark.baseRadius + lifeRatio * spark.outwardSpeed;

      const sinPhi = Math.sin(spark.phi);
      const idx = i * 3;
      sparkPositions[idx] = spark.radius * sinPhi * Math.cos(spark.theta);
      sparkPositions[idx + 1] = spark.radius * Math.cos(spark.phi);
      sparkPositions[idx + 2] = spark.radius * sinPhi * Math.sin(spark.theta);
    }
    sparkPosAttr.needsUpdate = true;

    sparkMaterial.opacity = level * 0.92;
    sparkMaterial.size = 0.085 + level * 0.045;

    // --- 2. Mise à jour des arcs fractals rampants ---
    const timeBucket = Math.floor(elapsedTime * 28);

    for (let a = 0; a < arcSeeds.length; a += 1) {
      const seed = arcSeeds[a];
      if (!seed) {
        continue;
      }

      seed.age += deltaTime;
      if (seed.age >= seed.lifetime) {
        resetArcSeed(seed, helperVec);
      }

      // Les points d'ancrage rampent doucement à la surface de la sphère
      const crawlAngle = seed.driftSpeed * deltaTime;
      seed.startDir.applyAxisAngle(seed.driftAxis, crawlAngle).normalize();
      seed.endDir.applyAxisAngle(seed.driftAxis, crawlAngle * 1.15).normalize();

      const lifeEnvelope = Math.sin((seed.age / seed.lifetime) * Math.PI);
      buildFractalArc(seed, level, timeBucket, a);

      const arcBaseOffset = a * verticesPerArc * 3;

      for (let s = 0; s < ELECTRIC_ARC_SEGMENTS; s += 1) {
        const p0 = fractalPoints[s];
        const p1 = fractalPoints[s + 1];
        if (!p0 || !p1) {
          continue;
        }

        const segOffset = arcBaseOffset + s * 6;
        arcPositions[segOffset] = p0.x;
        arcPositions[segOffset + 1] = p0.y;
        arcPositions[segOffset + 2] = p0.z;
        arcPositions[segOffset + 3] = p1.x;
        arcPositions[segOffset + 4] = p1.y;
        arcPositions[segOffset + 5] = p1.z;

        const t0 = s / ELECTRIC_ARC_SEGMENTS;
        const t1 = (s + 1) / ELECTRIC_ARC_SEGMENTS;
        const brightness = (0.45 + lifeEnvelope * 0.65) * level;

        computeGradientColor(t0, tempColor);
        arcColors[segOffset] = tempColor.r * brightness;
        arcColors[segOffset + 1] = tempColor.g * brightness;
        arcColors[segOffset + 2] = tempColor.b * brightness;

        computeGradientColor(t1, tempColor);
        arcColors[segOffset + 3] = tempColor.r * brightness;
        arcColors[segOffset + 4] = tempColor.g * brightness;
        arcColors[segOffset + 5] = tempColor.b * brightness;
      }
    }

    arcPosAttr.needsUpdate = true;
    arcColorAttr.needsUpdate = true;
    arcMaterial.opacity = level * (0.78 + Math.sin(elapsedTime * 22) * 0.14);
  };

  return {
    group,
    setActive,
    setOvercharge,
    getEnergyLevel: () => Math.min(1, energy.value * overcharge.value),
    update,
    dispose: () => {
      gsap.killTweensOf([energy, overcharge]);
      sparkGeometry.dispose();
      sparkMaterial.dispose();
      sparkTexture.dispose();
      arcGeometry.dispose();
      arcMaterial.dispose();
    },
  };
}
