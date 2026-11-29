import gsap from 'gsap';
import * as THREE from 'three';
import {
  ORB_RADIUS,
  SOLAR_HALO_HEX,
  SOLAR_PARTICLE_COUNT,
  SOLAR_PARTICLE_HEX,
} from './constants';

export interface SolarAtmosphereResources {
  group: THREE.Group;
  setActive: (active: boolean, reducedMotion: boolean) => void;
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

/**
 * Crée l'atmosphère sereine de l'univers lumineux :
 * halo solaire doux derrière la sphère et poussières lumineuses flottant lentement.
 */
export function createSolarAtmosphere(): SolarAtmosphereResources {
  const group = new THREE.Group();
  group.name = 'SolarAtmosphere';
  group.visible = false;

  const visibility = { value: 0 };
  let isCurrentlyActive = false;

  // --- 1. Halo solaire doux centré derrière la sphère ---
  const haloTexture = createSoftGlowTexture(
    'rgba(255, 243, 204, 0.92)',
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

  // --- 2. Particules solaires flottantes ---
  const motes: SolarMote[] = [];
  const positions = new Float32Array(SOLAR_PARTICLE_COUNT * 3);

  for (let i = 0; i < SOLAR_PARTICLE_COUNT; i += 1) {
    const mote: SolarMote = {
      x: (Math.random() - 0.5) * 9.5,
      y: (Math.random() - 0.5) * 6.5,
      z: -2.2 + Math.random() * 3.4,
      driftY: 0.06 + Math.random() * 0.14,
      swayAmp: 0.12 + Math.random() * 0.25,
      swayFreq: 0.35 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
    };
    motes.push(mote);

    const idx = i * 3;
    positions[idx] = mote.x;
    positions[idx + 1] = mote.y;
    positions[idx + 2] = mote.z;
  }

  const particleGeometry = new THREE.BufferGeometry();
  const positionAttr = new THREE.BufferAttribute(positions, 3);
  positionAttr.setUsage(THREE.DynamicDrawUsage);
  particleGeometry.setAttribute('position', positionAttr);

  const moteTexture = createSoftGlowTexture(
    'rgba(255, 248, 224, 1)',
    'rgba(232, 185, 84, 0.6)',
    'rgba(232, 185, 84, 0)',
  );
  const particleMaterial = new THREE.PointsMaterial({
    color: SOLAR_PARTICLE_HEX,
    map: moteTexture,
    size: 0.12,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    sizeAttenuation: true,
  });

  const particles = new THREE.Points(particleGeometry, particleMaterial);
  particles.name = 'SolarMotes';

  group.add(haloSprite, particles);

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
      duration: reducedMotion ? 0.25 : active ? 1.35 : 0.65,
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
    haloSprite.scale.setScalar(ORB_RADIUS * 4.4 * haloPulse);
    haloMaterial.opacity = level * 0.78;
    particleMaterial.opacity = level * 0.72;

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
