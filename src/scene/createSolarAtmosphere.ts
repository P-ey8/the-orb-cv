import gsap from 'gsap';
import * as THREE from 'three';
import {
  ORB_RADIUS,
  SOLAR_HALO_HEX,
  SOLAR_PARTICLE_COUNT,
  SOLAR_PARTICLE_HEX,
  STAND_GOLD_HEX,
  STAND_VIOLET_HEX,
} from './constants';

export interface SolarAtmosphereResources {
  group: THREE.Group;
  setActive: (active: boolean, reducedMotion: boolean) => void;
  setStandMix: (mix: number) => void;
  update: (
    deltaTime: number,
    elapsedTime: number,
    reducedMotion: boolean,
  ) => void;
  dispose: () => void;
}

interface SolarMote {
  x: number;
  y: number;
  z: number;
  driftY: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  isVioletInStand: boolean;
}

function createSoftGlowTexture(
  innerRgba: string,
  midRgba: string,
  outerRgba: string,
): THREE.CanvasTexture {
  const size = 128;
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
    gradient.addColorStop(0, innerRgba);
    gradient.addColorStop(0.35, midRgba);
    gradient.addColorStop(1, outerRgba);
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export interface SolarAtmosphereOptions {
  particleCount?: number;
}

/**
 * Crée l'atmosphère de l'univers déverrouillé :
 * - Thème Solaire (`standMix = 0`) : halo solaire doux et poussières sable/or flottantes ;
 * - Thème Aura Stand (`standMix = 1`) : halo violet/magenta et micro-particules dorées & violettes.
 */
export function createSolarAtmosphere(
  options: SolarAtmosphereOptions = {},
): SolarAtmosphereResources {
  const particleCount = options.particleCount ?? SOLAR_PARTICLE_COUNT;

  const group = new THREE.Group();
  group.name = 'SolarAtmosphere';
  group.visible = false;

  const visibility = { value: 0 };
  let isCurrentlyActive = false;
  let currentStandMix = 0;

  const solarHaloColor = new THREE.Color(SOLAR_HALO_HEX);
  const standHaloColor = new THREE.Color(STAND_VIOLET_HEX);
  const solarMoteColor = new THREE.Color(SOLAR_PARTICLE_HEX);
  const standGoldColor = new THREE.Color(STAND_GOLD_HEX);
  const standVioletColor = new THREE.Color(STAND_VIOLET_HEX);
  const workingColor = new THREE.Color();

  // --- 1. Halo doux centré derrière la sphère ---
  const haloTexture = createSoftGlowTexture(
    'rgba(255, 248, 224, 0.92)',
    'rgba(244, 210, 122, 0.36)',
    'rgba(244, 210, 122, 0)',
  );
  const haloMaterial = new THREE.SpriteMaterial({
    map: haloTexture,
    color: SOLAR_HALO_HEX,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const haloSprite = new THREE.Sprite(haloMaterial);
  haloSprite.name = 'SolarHalo';
  haloSprite.position.set(0, 0, -0.35);
  haloSprite.scale.setScalar(ORB_RADIUS * 4.4);

  // --- 2. Particules flottantes (or / sable ou or impérial + violet Stand) ---
  const motes: SolarMote[] = [];
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);

  for (let i = 0; i < particleCount; i += 1) {
    const mote: SolarMote = {
      x: (Math.random() - 0.5) * 9.5,
      y: (Math.random() - 0.5) * 6.5,
      z: -2.2 + Math.random() * 3.4,
      driftY: 0.06 + Math.random() * 0.14,
      swayAmp: 0.12 + Math.random() * 0.25,
      swayFreq: 0.35 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
      isVioletInStand: i % 2 === 1,
    };
    motes.push(mote);

    const idx = i * 3;
    positions[idx] = mote.x;
    positions[idx + 1] = mote.y;
    positions[idx + 2] = mote.z;

    colors[idx] = solarMoteColor.r;
    colors[idx + 1] = solarMoteColor.g;
    colors[idx + 2] = solarMoteColor.b;
  }

  const particleGeometry = new THREE.BufferGeometry();
  const positionAttr = new THREE.BufferAttribute(positions, 3);
  positionAttr.setUsage(THREE.DynamicDrawUsage);
  const colorAttr = new THREE.BufferAttribute(colors, 3);
  colorAttr.setUsage(THREE.DynamicDrawUsage);
  particleGeometry.setAttribute('position', positionAttr);
  particleGeometry.setAttribute('color', colorAttr);

  const moteTexture = createSoftGlowTexture(
    'rgba(255, 252, 240, 1)',
    'rgba(255, 244, 214, 0.65)',
    'rgba(255, 244, 214, 0)',
  );
  const particleMaterial = new THREE.PointsMaterial({
    map: moteTexture,
    vertexColors: true,
    size: 0.12,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    sizeAttenuation: true,
  });

  const particles = new THREE.Points(particleGeometry, particleMaterial);
  particles.name = 'SolarMotes';

  group.add(haloSprite, particles);

  const setStandMix = (mix: number): void => {
    const clamped = Math.min(Math.max(mix, 0), 1);
    if (Math.abs(clamped - currentStandMix) < 1e-4) {
      return;
    }
    currentStandMix = clamped;

    haloMaterial.color.copy(solarHaloColor).lerp(standHaloColor, clamped);

    for (let i = 0; i < motes.length; i += 1) {
      const mote = motes[i];
      if (!mote) {
        continue;
      }
      const targetColor = mote.isVioletInStand
        ? standVioletColor
        : standGoldColor;
      workingColor.copy(solarMoteColor).lerp(targetColor, clamped);

      const idx = i * 3;
      colors[idx] = workingColor.r;
      colors[idx + 1] = workingColor.g;
      colors[idx + 2] = workingColor.b;
    }
    colorAttr.needsUpdate = true;
  };

  const setActive = (active: boolean, reducedMotion: boolean): void => {
    if (active === isCurrentlyActive) {
      return;
    }
    isCurrentlyActive = active;

    if (active) {
      group.visible = true;
    }

    gsap.to(visibility, {
      value: active ? 1 : 0,
      duration: reducedMotion ? 0.25 : active ? 1.15 : 0.55,
      ease: 'power2.out',
      overwrite: 'auto',
      onComplete: () => {
        if (!isCurrentlyActive && visibility.value <= 0.005) {
          group.visible = false;
        }
      },
    });
  };

  const update = (
    deltaTime: number,
    elapsedTime: number,
    reducedMotion: boolean,
  ): void => {
    const level = visibility.value;
    if (level <= 0.005) {
      return;
    }

    group.visible = true;

    const haloPulse = reducedMotion
      ? 1
      : 1 + Math.sin(elapsedTime * 1.1) * 0.035;
    haloSprite.scale.setScalar(
      ORB_RADIUS * (4.4 + currentStandMix * 0.4) * haloPulse,
    );
    haloMaterial.opacity = level * (0.78 - currentStandMix * 0.14);
    particleMaterial.opacity = level * (0.72 + currentStandMix * 0.16);

    if (reducedMotion) {
      return;
    }

    for (let i = 0; i < motes.length; i += 1) {
      const mote = motes[i];
      if (!mote) {
        continue;
      }

      mote.y += mote.driftY * deltaTime;
      if (mote.y > 3.4) {
        mote.y = -3.4;
      }

      const idx = i * 3;
      positions[idx] =
        mote.x +
        Math.sin(elapsedTime * mote.swayFreq + mote.phase) * mote.swayAmp;
      positions[idx + 1] = mote.y;
      positions[idx + 2] = mote.z;
    }
    positionAttr.needsUpdate = true;
  };

  return {
    group,
    setActive,
    setStandMix,
    update,
    dispose: () => {
      gsap.killTweensOf(visibility);
      particleGeometry.dispose();
      particleMaterial.dispose();
      moteTexture.dispose();
      haloMaterial.dispose();
      haloTexture.dispose();
    },
  };
}
