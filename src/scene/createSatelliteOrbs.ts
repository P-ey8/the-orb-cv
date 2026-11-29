import gsap from 'gsap';
import * as THREE from 'three';
import { JOJO_SYMBOLS } from '../data/symbols';
import type { JojoSymbolDefinition, SatelliteOrbitState } from '../types/orb';
import {
  SATELLITE_HOVER_EMISSIVE_HEX,
  SATELLITE_ORBIT_RADIUS,
  SATELLITE_RADIUS,
  SATELLITE_RING_HEX,
  SATELLITE_SURFACE_HEX,
} from './constants';

export interface SatelliteItem {
  definition: JojoSymbolDefinition;
  group: THREE.Group;
  hitMesh: THREE.Mesh;
}

export interface SatelliteOrbsResources {
  group: THREE.Group;
  hitMeshes: THREE.Mesh[];
  getState: () => SatelliteOrbitState;
  toggle: (reducedMotion: boolean) => void;
  setHoveredMesh: (mesh: THREE.Object3D | null) => void;
  getHoveredDefinition: () => JojoSymbolDefinition | null;
  update: (elapsedTime: number, cameraQuaternion: THREE.Quaternion) => void;
  dispose: () => void;
}

interface InternalSatellite {
  index: number;
  definition: JojoSymbolDefinition;
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  billboardGroup: THREE.Group;
  sphereMaterial: THREE.MeshPhysicalMaterial;
  ringMaterial: THREE.MeshBasicMaterial;
  symbolMaterial: THREE.MeshBasicMaterial;
  symbolTexture: THREE.CanvasTexture;
  targetPosition: THREE.Vector3;
  basePosition: THREE.Vector3;
  hoverScale: { value: number };
  revealProgress: { value: number };
  floatPhase: number;
}

/**
 * Convertit un balisage SVG vectoriel en texture Canvas haute définition (512x512)
 * pour un rendu net et contrasté sur chaque sphère satellite.
 */
function createSymbolTexture(
  svgMarkup: string,
  onReady: () => void,
): { texture: THREE.CanvasTexture; cancel: () => void } {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  const blob = new Blob([svgMarkup], {
    type: 'image/svg+xml;charset=utf-8',
  });
  const objectUrl = URL.createObjectURL(blob);
  const image = new Image();
  let cancelled = false;

  image.onload = () => {
    URL.revokeObjectURL(objectUrl);
    if (cancelled || !context) {
      return;
    }

    context.clearRect(0, 0, size, size);

    // Médaillon discret assurant un contraste constant du symbole
    const center = size / 2;
    const backdrop = context.createRadialGradient(
      center,
      center,
      size * 0.1,
      center,
      center,
      size * 0.46,
    );
    backdrop.addColorStop(0, 'rgba(16, 17, 22, 0.72)');
    backdrop.addColorStop(0.75, 'rgba(16, 17, 22, 0.45)');
    backdrop.addColorStop(1, 'rgba(16, 17, 22, 0)');
    context.fillStyle = backdrop;
    context.beginPath();
    context.arc(center, center, size * 0.46, 0, Math.PI * 2);
    context.fill();

    const padding = size * 0.16;
    const drawSize = size - padding * 2;
    context.drawImage(image, padding, padding, drawSize, drawSize);

    texture.needsUpdate = true;
    onReady();
  };

  image.onerror = () => {
    URL.revokeObjectURL(objectUrl);
  };

  image.src = objectUrl;

  return {
    texture,
    cancel: () => {
      cancelled = true;
      URL.revokeObjectURL(objectUrl);
    },
  };
}

/**
 * Crée les 9 sphères secondaires porteuses des symboles JoJo,
 * leur chorégraphie d'éjection/rétraction en cascade (GSAP) et leur gestion de survol.
 */
export function createSatelliteOrbs(
  onTextureLoaded: () => void,
): SatelliteOrbsResources {
  const group = new THREE.Group();
  group.name = 'SatelliteOrbs';

  const sharedSphereGeometry = new THREE.SphereGeometry(
    SATELLITE_RADIUS,
    36,
    36,
  );
  const sharedRingGeometry = new THREE.RingGeometry(
    SATELLITE_RADIUS * 1.16,
    SATELLITE_RADIUS * 1.24,
    48,
  );
  const sharedSymbolGeometry = new THREE.PlaneGeometry(
    SATELLITE_RADIUS * 1.62,
    SATELLITE_RADIUS * 1.62,
  );

  const satellites: InternalSatellite[] = [];
  const hitMeshes: THREE.Mesh[] = [];
  const meshIndexMap = new Map<THREE.Object3D, number>();
  const cancelTextureLoads: Array<() => void> = [];

  let orbitState: SatelliteOrbitState = 'hidden';
  let activeTimeline: gsap.core.Timeline | null = null;
  let hoveredIndex: number | null = null;

  const total = JOJO_SYMBOLS.length;

  for (let i = 0; i < total; i += 1) {
    const definition = JOJO_SYMBOLS[i];
    if (!definition) {
      continue;
    }

    const angle = Math.PI / 2 - (i * Math.PI * 2) / total;
    const targetPosition = new THREE.Vector3(
      Math.cos(angle) * SATELLITE_ORBIT_RADIUS,
      Math.sin(angle) * SATELLITE_ORBIT_RADIUS,
      i % 2 === 0 ? 0.12 : -0.12,
    );

    const satGroup = new THREE.Group();
    satGroup.name = `SatelliteOrb-${definition.id}`;
    satGroup.visible = false;
    satGroup.scale.setScalar(0.001);

    const sphereMaterial = new THREE.MeshPhysicalMaterial({
      color: SATELLITE_SURFACE_HEX,
      metalness: 0.42,
      roughness: 0.3,
      clearcoat: 0.45,
      clearcoatRoughness: 0.22,
      emissive: SATELLITE_HOVER_EMISSIVE_HEX,
      emissiveIntensity: 0.08,
    });

    const hitMesh = new THREE.Mesh(sharedSphereGeometry, sphereMaterial);
    hitMesh.name = `SatelliteMesh-${definition.id}`;
    meshIndexMap.set(hitMesh, i);

    const billboardGroup = new THREE.Group();

    const ringMaterial = new THREE.MeshBasicMaterial({
      color: SATELLITE_RING_HEX,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ringMesh = new THREE.Mesh(sharedRingGeometry, ringMaterial);

    const { texture: symbolTexture, cancel } = createSymbolTexture(
      definition.svgMarkup,
      onTextureLoaded,
    );
    cancelTextureLoads.push(cancel);

    const symbolMaterial = new THREE.MeshBasicMaterial({
      map: symbolTexture,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const symbolPlane = new THREE.Mesh(sharedSymbolGeometry, symbolMaterial);
    symbolPlane.position.z = SATELLITE_RADIUS + 0.015;

    billboardGroup.add(ringMesh, symbolPlane);
    satGroup.add(hitMesh, billboardGroup);
    group.add(satGroup);
    hitMeshes.push(hitMesh);

    satellites.push({
      index: i,
      definition,
      group: satGroup,
      hitMesh,
      billboardGroup,
      sphereMaterial,
      ringMaterial,
      symbolMaterial,
      symbolTexture,
      targetPosition,
      basePosition: new THREE.Vector3(0, 0, 0),
      hoverScale: { value: 1 },
      revealProgress: { value: 0 },
      floatPhase: i * 0.72,
    });
  }

  const applyHoverStyling = (
    sat: InternalSatellite,
    hovered: boolean,
  ): void => {
    gsap.to(sat.hoverScale, {
      value: hovered ? 1.15 : 1,
      duration: 0.26,
      ease: 'power2.out',
      overwrite: 'auto',
    });
    gsap.to(sat.sphereMaterial, {
      emissiveIntensity: hovered ? 0.62 : 0.08,
      duration: 0.26,
      ease: 'power2.out',
      overwrite: 'auto',
    });
    gsap.to(sat.ringMaterial, {
      opacity: hovered ? 0.88 : 0.24,
      duration: 0.26,
      ease: 'power2.out',
      overwrite: 'auto',
    });
    gsap.to(sat.symbolMaterial, {
      opacity: hovered ? 1 : 0.92,
      duration: 0.22,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  const setHoveredMesh = (mesh: THREE.Object3D | null): void => {
    if (orbitState !== 'deployed') {
      if (hoveredIndex !== null) {
        const prev = satellites[hoveredIndex];
        if (prev) {
          applyHoverStyling(prev, false);
        }
        hoveredIndex = null;
      }
      return;
    }

    const nextIndex = mesh ? (meshIndexMap.get(mesh) ?? null) : null;

    if (nextIndex === hoveredIndex) {
      return;
    }

    if (hoveredIndex !== null) {
      const prev = satellites[hoveredIndex];
      if (prev) {
        applyHoverStyling(prev, false);
      }
    }

    hoveredIndex = nextIndex;

    if (nextIndex !== null) {
      const next = satellites[nextIndex];
      if (next) {
        applyHoverStyling(next, true);
      }
    }
  };

  const eject = (reducedMotion: boolean): void => {
    activeTimeline?.kill();
    setHoveredMesh(null);
    orbitState = 'ejecting';

    const staggerStep = reducedMotion ? 0.025 : 0.07;
    const duration = reducedMotion ? 0.22 : 0.64;

    const timeline = gsap.timeline({
      onComplete: () => {
        orbitState = 'deployed';
      },
    });
    activeTimeline = timeline;

    for (let i = 0; i < satellites.length; i += 1) {
      const sat = satellites[i];
      if (!sat) {
        continue;
      }

      sat.group.visible = true;
      const startOffset = i * staggerStep;

      timeline.to(
        sat.basePosition,
        {
          x: sat.targetPosition.x,
          y: sat.targetPosition.y,
          z: sat.targetPosition.z,
          duration,
          ease: reducedMotion ? 'power2.out' : 'back.out(1.32)',
        },
        startOffset,
      );

      timeline.to(
        sat.revealProgress,
        {
          value: 1,
          duration: duration * 0.88,
          ease: 'power2.out',
        },
        startOffset,
      );

      timeline.to(
        sat.ringMaterial,
        {
          opacity: 0.24,
          duration: duration * 0.85,
          ease: 'power2.out',
        },
        startOffset + duration * 0.15,
      );

      timeline.to(
        sat.symbolMaterial,
        {
          opacity: 0.92,
          duration: duration * 0.75,
          ease: 'power2.out',
        },
        startOffset + duration * 0.2,
      );
    }
  };

  const retract = (reducedMotion: boolean): void => {
    activeTimeline?.kill();
    setHoveredMesh(null);
    orbitState = 'retracting';

    const staggerStep = reducedMotion ? 0.02 : 0.055;
    const duration = reducedMotion ? 0.2 : 0.48;

    const timeline = gsap.timeline({
      onComplete: () => {
        for (const sat of satellites) {
          sat.group.visible = false;
        }
        orbitState = 'hidden';
      },
    });
    activeTimeline = timeline;

    for (let i = satellites.length - 1; i >= 0; i -= 1) {
      const sat = satellites[i];
      if (!sat) {
        continue;
      }

      const reverseOrder = satellites.length - 1 - i;
      const startOffset = reverseOrder * staggerStep;

      timeline.to(
        sat.ringMaterial,
        {
          opacity: 0,
          duration: duration * 0.5,
          ease: 'power2.in',
        },
        startOffset,
      );

      timeline.to(
        sat.symbolMaterial,
        {
          opacity: 0,
          duration: duration * 0.45,
          ease: 'power2.in',
        },
        startOffset,
      );

      timeline.to(
        sat.revealProgress,
        {
          value: 0,
          duration,
          ease: 'power3.in',
        },
        startOffset,
      );

      timeline.to(
        sat.basePosition,
        {
          x: 0,
          y: 0,
          z: 0,
          duration,
          ease: 'power3.in',
          onComplete: () => {
            sat.group.visible = false;
          },
        },
        startOffset,
      );
    }
  };

  const toggle = (reducedMotion: boolean): void => {
    if (orbitState === 'hidden' || orbitState === 'retracting') {
      eject(reducedMotion);
    } else {
      retract(reducedMotion);
    }
  };

  const update = (
    elapsedTime: number,
    cameraQuaternion: THREE.Quaternion,
  ): void => {
    if (orbitState === 'hidden') {
      return;
    }

    for (const sat of satellites) {
      if (!sat.group.visible) {
        continue;
      }

      const reveal = sat.revealProgress.value;
      const idleFloat =
        orbitState === 'deployed'
          ? Math.sin(elapsedTime * 1.15 + sat.floatPhase) * 0.042
          : 0;

      sat.group.position.set(
        sat.basePosition.x,
        sat.basePosition.y + idleFloat,
        sat.basePosition.z,
      );

      const effectiveScale = Math.max(0.001, reveal) * sat.hoverScale.value;
      sat.group.scale.setScalar(effectiveScale);
      sat.billboardGroup.quaternion.copy(cameraQuaternion);
    }
  };

  return {
    group,
    hitMeshes,
    getState: () => orbitState,
    toggle,
    setHoveredMesh,
    getHoveredDefinition: () =>
      hoveredIndex !== null
        ? (satellites[hoveredIndex]?.definition ?? null)
        : null,
    update,
    dispose: () => {
      activeTimeline?.kill();
      for (const cancel of cancelTextureLoads) {
        cancel();
      }
      for (const sat of satellites) {
        gsap.killTweensOf([
          sat.basePosition,
          sat.hoverScale,
          sat.revealProgress,
          sat.sphereMaterial,
          sat.ringMaterial,
          sat.symbolMaterial,
        ]);
        sat.sphereMaterial.dispose();
        sat.ringMaterial.dispose();
        sat.symbolMaterial.dispose();
        sat.symbolTexture.dispose();
      }
      sharedSphereGeometry.dispose();
      sharedRingGeometry.dispose();
      sharedSymbolGeometry.dispose();
    },
  };
}
