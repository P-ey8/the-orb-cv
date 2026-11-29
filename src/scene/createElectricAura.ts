import gsap from 'gsap';
import * as THREE from 'three';
import {
  ELECTRIC_ACCENT_HEX,
  ELECTRIC_ARC_COUNT,
  ELECTRIC_ARC_SEGMENTS,
  ELECTRIC_CORE_HEX,
  ELECTRIC_PARTICLE_COUNT,
  ORB_RADIUS,
} from './constants';

export interface ElectricAuraResources {
  group: THREE.Group;
  setActive: (active: boolean) => void;
  update: (deltaTime: number, elapsedTime: number) => void;
  dispose: () => void;
}

interface ParticleOrbit {
  radius: number;
  theta: number;
  phi: number;
  speedTheta: number;
  speedPhi: number;
  phase: number;
}

interface ArcSeed {
  startDir: THREE.Vector3;
  endDir: THREE.Vector3;
  axis: THREE.Vector3;
  age: number;
  lifetime: number;
  amplitude: number;
}

/**
 * Génère une texture radiale douce pour les étincelles électriques.
 */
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
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.28, 'rgba(219, 234, 254, 0.85)');
    gradient.addColorStop(0.65, 'rgba(147, 197, 253, 0.25)');
    gradient.addColorStop(1, 'rgba(147, 197, 253, 0)');

    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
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

function resetArcSeed(seed: ArcSeed, helperVec: THREE.Vector3): void {
  randomUnitVector(seed.startDir);
  randomUnitVector(helperVec);

  // Aligne le point d'arrivée entre 0.35 et 0.85 rad autour du point de départ
  const angle = 0.35 + Math.random() * 0.5;
  seed.axis.crossVectors(seed.startDir, helperVec);
  if (seed.axis.lengthSq() < 1e-4) {
    seed.axis.set(0, 1, 0);
  } else {
    seed.axis.normalize();
  }

  seed.endDir.copy(seed.startDir).applyAxisAngle(seed.axis, angle).normalize();
  seed.age = 0;
  seed.lifetime = 0.28 + Math.random() * 0.34;
  seed.amplitude = 0.045 + Math.random() * 0.055;
}

/**
 * Crée l'aura électrique réactive au survol :
 * 1) nuage de micro-particules en orbite rasante autour de la sphère,
 * 2) micro-arcs électriques fins épousant la courbure de surface.
 */
export function createElectricAura(): ElectricAuraResources {
  const group = new THREE.Group();
  group.name = 'ElectricAura';
  group.visible = false;

  const energy = { value: 0 };
  let isCurrentlyActive = false;

  // --- 1. Particules orbitales ---
  const particleOrbits: ParticleOrbit[] = [];
  const particlePositions = new Float32Array(ELECTRIC_PARTICLE_COUNT * 3);

  for (let i = 0; i < ELECTRIC_PARTICLE_COUNT; i += 1) {
    const orbit: ParticleOrbit = {
      radius: ORB_RADIUS + 0.06 + Math.random() * 0.34,
      theta: Math.random() * Math.PI * 2,
      phi: Math.acos(2 * Math.random() - 1),
      speedTheta: (Math.random() > 0.5 ? 1 : -1) * (0.35 + Math.random() * 0.8),
      speedPhi: (Math.random() - 0.5) * 0.45,
      phase: Math.random() * Math.PI * 2,
    };
    particleOrbits.push(orbit);
  }

  const particleGeometry = new THREE.BufferGeometry();
  const particlePositionAttr = new THREE.BufferAttribute(particlePositions, 3);
  particlePositionAttr.setUsage(THREE.DynamicDrawUsage);
  particleGeometry.setAttribute('position', particlePositionAttr);

  const sparkTexture = createSparkTexture();
  const particleMaterial = new THREE.PointsMaterial({
    color: ELECTRIC_CORE_HEX,
    map: sparkTexture,
    size: 0.095,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });

  const particles = new THREE.Points(particleGeometry, particleMaterial);
  particles.name = 'ElectricParticles';

  // --- 2. Micro-arcs de surface ---
  const verticesPerArc = ELECTRIC_ARC_SEGMENTS * 2;
  const arcPositions = new Float32Array(
    ELECTRIC_ARC_COUNT * verticesPerArc * 3,
  );
  const arcGeometry = new THREE.BufferGeometry();
  const arcPositionAttr = new THREE.BufferAttribute(arcPositions, 3);
  arcPositionAttr.setUsage(THREE.DynamicDrawUsage);
  arcGeometry.setAttribute('position', arcPositionAttr);

  const arcMaterial = new THREE.LineBasicMaterial({
    color: ELECTRIC_ACCENT_HEX,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const arcs = new THREE.LineSegments(arcGeometry, arcMaterial);
  arcs.name = 'ElectricArcs';

  const helperVec = new THREE.Vector3();
  const tempPoint = new THREE.Vector3();
  const prevPoint = new THREE.Vector3();
  const jitterAxis = new THREE.Vector3();

  const arcSeeds: ArcSeed[] = [];
  for (let i = 0; i < ELECTRIC_ARC_COUNT; i += 1) {
    const seed: ArcSeed = {
      startDir: new THREE.Vector3(0, 1, 0),
      endDir: new THREE.Vector3(1, 0, 0),
      axis: new THREE.Vector3(0, 0, 1),
      age: Math.random() * 0.4,
      lifetime: 0.4,
      amplitude: 0.06,
    };
    resetArcSeed(seed, helperVec);
    seed.age = Math.random() * seed.lifetime;
    arcSeeds.push(seed);
  }

  group.add(particles, arcs);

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
      duration: active ? 0.45 : 0.72,
      ease: 'power2.out',
      overwrite: 'auto',
      onComplete: () => {
        if (!isCurrentlyActive && energy.value <= 0.005) {
          group.visible = false;
        }
      },
    });
  };

  const update = (deltaTime: number, elapsedTime: number): void => {
    const level = energy.value;
    if (level <= 0.005) {
      return;
    }

    group.visible = true;

    // Mise à jour des particules orbitales
    for (let i = 0; i < particleOrbits.length; i += 1) {
      const orbit = particleOrbits[i];
      if (!orbit) {
        continue;
      }

      orbit.theta += orbit.speedTheta * deltaTime * (0.6 + level * 0.7);
      orbit.phi += orbit.speedPhi * deltaTime;

      const sinPhi = Math.sin(orbit.phi);
      const radialPulse =
        orbit.radius + Math.sin(elapsedTime * 2.4 + orbit.phase) * 0.035;

      const idx = i * 3;
      particlePositions[idx] = radialPulse * sinPhi * Math.cos(orbit.theta);
      particlePositions[idx + 1] = radialPulse * Math.cos(orbit.phi);
      particlePositions[idx + 2] = radialPulse * sinPhi * Math.sin(orbit.theta);
    }
    particlePositionAttr.needsUpdate = true;

    particleMaterial.opacity = level * 0.85;
    particleMaterial.size = 0.08 + level * 0.03;

    // Mise à jour des micro-arcs électriques
    for (let a = 0; a < arcSeeds.length; a += 1) {
      const seed = arcSeeds[a];
      if (!seed) {
        continue;
      }

      seed.age += deltaTime;
      if (seed.age >= seed.lifetime) {
        resetArcSeed(seed, helperVec);
      }

      const arcBaseOffset = a * verticesPerArc * 3;

      for (let s = 0; s < ELECTRIC_ARC_SEGMENTS; s += 1) {
        const t1 = (s + 1) / ELECTRIC_ARC_SEGMENTS;

        if (s === 0) {
          prevPoint.copy(seed.startDir).multiplyScalar(ORB_RADIUS + 0.025);
        }

        // Interpolation sphérique simple normalisée entre startDir et endDir
        tempPoint.copy(seed.startDir).lerp(seed.endDir, t1).normalize();

        const envelope = Math.sin(t1 * Math.PI);
        const jitter =
          Math.sin(elapsedTime * 42 + a * 7.3 + s * 3.1) *
          seed.amplitude *
          envelope *
          level;
        const radialLift = ORB_RADIUS + 0.025 + envelope * 0.085 * level;

        jitterAxis.copy(seed.axis).multiplyScalar(jitter);
        tempPoint.multiplyScalar(radialLift).add(jitterAxis);

        const segOffset = arcBaseOffset + s * 6;
        arcPositions[segOffset] = prevPoint.x;
        arcPositions[segOffset + 1] = prevPoint.y;
        arcPositions[segOffset + 2] = prevPoint.z;

        arcPositions[segOffset + 3] = tempPoint.x;
        arcPositions[segOffset + 4] = tempPoint.y;
        arcPositions[segOffset + 5] = tempPoint.z;

        prevPoint.copy(tempPoint);
      }
    }
    arcPositionAttr.needsUpdate = true;
    arcMaterial.opacity = level * (0.45 + Math.sin(elapsedTime * 18) * 0.12);
  };

  return {
    group,
    setActive,
    update,
    dispose: () => {
      gsap.killTweensOf(energy);
      particleGeometry.dispose();
      particleMaterial.dispose();
      sparkTexture.dispose();
      arcGeometry.dispose();
      arcMaterial.dispose();
    },
  };
}
