import gsap from 'gsap';
import * as THREE from 'three';
import {
  BEAM_ACCENT_HEX,
  BEAM_CORE_HEX,
  BEAM_GLOW_HEX,
  BEAM_PREVIEW_HEX,
  ORB_RADIUS,
} from './constants';

export interface PuzzleBeamsResources {
  group: THREE.Group;
  addBeam: (fromOrder: number, toOrder: number, reducedMotion: boolean) => void;
  setPreview: (
    fromPosition: THREE.Vector3 | null,
    toPosition: THREE.Vector3 | null,
  ) => void;
  clearBeams: (animateFade: boolean) => void;
  triggerConvergence: (
    resolvePosition: (order: number, target: THREE.Vector3) => boolean,
    reducedMotion: boolean,
  ) => void;
  triggerSolarShockwave: (reducedMotion: boolean) => void;
  update: (
    resolvePosition: (order: number, target: THREE.Vector3) => boolean,
    elapsedTime: number,
  ) => void;
  dispose: () => void;
}

interface ActiveBeam {
  fromOrder: number;
  toOrder: number;
  root: THREE.Group;
  coreMesh: THREE.Mesh;
  glowMesh: THREE.Mesh;
  filamentLine: THREE.Line;
  filamentPositions: Float32Array;
  filamentGeometry: THREE.BufferGeometry;
  coreMaterial: THREE.MeshBasicMaterial;
  glowMaterial: THREE.MeshBasicMaterial;
  filamentMaterial: THREE.LineBasicMaterial;
  drawProgress: { value: number };
  fadeOpacity: { value: number };
  phase: number;
}

interface ConvergenceRay {
  origin: THREE.Vector3;
  root: THREE.Group;
  coreMaterial: THREE.MeshBasicMaterial;
  glowMaterial: THREE.MeshBasicMaterial;
  progress: { value: number };
  opacity: { value: number };
}

const UP_AXIS = new THREE.Vector3(0, 1, 0);
const ORIGIN_POINT = new THREE.Vector3(0, 0, 0);
const FILAMENT_POINTS = 18;

function createSolarFlashTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');

  if (context) {
    const c = size / 2;
    const gradient = context.createRadialGradient(c, c, 0, c, c, c);
    gradient.addColorStop(0, 'rgba(255, 252, 240, 1)');
    gradient.addColorStop(0.28, 'rgba(255, 238, 190, 0.85)');
    gradient.addColorStop(0.62, 'rgba(244, 210, 122, 0.28)');
    gradient.addColorStop(1, 'rgba(244, 210, 122, 0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function orientSegmentBetween(
  object: THREE.Object3D,
  start: THREE.Vector3,
  end: THREE.Vector3,
  directionOut: THREE.Vector3,
  midpointOut: THREE.Vector3,
): void {
  directionOut.subVectors(end, start);
  const length = directionOut.length();
  if (length < 1e-4) {
    object.visible = false;
    return;
  }

  object.visible = true;
  midpointOut.addVectors(start, end).multiplyScalar(0.5);
  object.position.copy(midpointOut);

  directionOut.divideScalar(length);
  object.quaternion.setFromUnitVectors(UP_AXIS, directionOut);
  object.scale.set(1, length, 1);
}

/**
 * Gère les faisceaux énergétiques vibrants reliant les médaillons validés,
 * la convergence des 9 faisceaux vers le centre et la double onde de choc solaire (Phase 8.5).
 */
export function createPuzzleBeams(): PuzzleBeamsResources {
  const group = new THREE.Group();
  group.name = 'PuzzleBeams';

  const coreGeometry = new THREE.CylinderGeometry(0.012, 0.012, 1, 10, 1);
  const glowGeometry = new THREE.CylinderGeometry(0.048, 0.048, 1, 10, 1);
  const primaryRingGeometry = new THREE.RingGeometry(
    ORB_RADIUS * 0.96,
    ORB_RADIUS * 1.07,
    72,
  );
  const secondaryRingGeometry = new THREE.RingGeometry(
    ORB_RADIUS * 0.98,
    ORB_RADIUS * 1.03,
    72,
  );

  const previewGroup = new THREE.Group();
  previewGroup.visible = false;
  const previewCoreMaterial = new THREE.MeshBasicMaterial({
    color: BEAM_PREVIEW_HEX,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const previewGlowMaterial = new THREE.MeshBasicMaterial({
    color: BEAM_GLOW_HEX,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  previewGroup.add(
    new THREE.Mesh(coreGeometry, previewCoreMaterial),
    new THREE.Mesh(glowGeometry, previewGlowMaterial),
  );
  group.add(previewGroup);

  // Double onde de choc radiale + flash solaire doux (Scénario A)
  const primaryRingMaterial = new THREE.MeshBasicMaterial({
    color: 0xfff5d6,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const primaryRingMesh = new THREE.Mesh(
    primaryRingGeometry,
    primaryRingMaterial,
  );
  primaryRingMesh.visible = false;

  const secondaryRingMaterial = new THREE.MeshBasicMaterial({
    color: 0xf4d27a,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const secondaryRingMesh = new THREE.Mesh(
    secondaryRingGeometry,
    secondaryRingMaterial,
  );
  secondaryRingMesh.visible = false;

  const solarFlashTexture = createSolarFlashTexture();
  const solarFlashMaterial = new THREE.SpriteMaterial({
    map: solarFlashTexture,
    color: 0xfff8e1,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const solarFlashSprite = new THREE.Sprite(solarFlashMaterial);
  solarFlashSprite.visible = false;
  solarFlashSprite.position.z = 0.6;
  solarFlashSprite.scale.setScalar(ORB_RADIUS * 2.5);

  group.add(primaryRingMesh, secondaryRingMesh, solarFlashSprite);

  let activeBeams: ActiveBeam[] = [];
  let fadingBeams: ActiveBeam[] = [];
  let convergenceRays: ConvergenceRay[] = [];
  let hasPreview = false;

  const previewFrom = new THREE.Vector3();
  const previewTo = new THREE.Vector3();
  const posA = new THREE.Vector3();
  const posB = new THREE.Vector3();
  const partialEnd = new THREE.Vector3();
  const dirHelper = new THREE.Vector3();
  const midHelper = new THREE.Vector3();
  const perpHelper = new THREE.Vector3();
  const pointHelper = new THREE.Vector3();

  const disposeBeam = (beam: ActiveBeam): void => {
    gsap.killTweensOf([beam.drawProgress, beam.fadeOpacity]);
    group.remove(beam.root, beam.filamentLine);
    beam.coreMaterial.dispose();
    beam.glowMaterial.dispose();
    beam.filamentGeometry.dispose();
    beam.filamentMaterial.dispose();
  };

  const disposeConvergenceRays = (): void => {
    for (const ray of convergenceRays) {
      gsap.killTweensOf([ray.progress, ray.opacity]);
      group.remove(ray.root);
      ray.coreMaterial.dispose();
      ray.glowMaterial.dispose();
    }
    convergenceRays = [];
  };

  const addBeam = (
    fromOrder: number,
    toOrder: number,
    reducedMotion: boolean,
  ): void => {
    const root = new THREE.Group();
    const coreMaterial = new THREE.MeshBasicMaterial({
      color: BEAM_CORE_HEX,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: BEAM_GLOW_HEX,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const coreMesh = new THREE.Mesh(coreGeometry, coreMaterial);
    const glowMesh = new THREE.Mesh(glowGeometry, glowMaterial);
    root.add(coreMesh, glowMesh);

    const filamentPositions = new Float32Array(FILAMENT_POINTS * 3);
    const filamentGeometry = new THREE.BufferGeometry();
    const filamentPosAttr = new THREE.BufferAttribute(filamentPositions, 3);
    filamentPosAttr.setUsage(THREE.DynamicDrawUsage);
    filamentGeometry.setAttribute('position', filamentPosAttr);

    const filamentMaterial = new THREE.LineBasicMaterial({
      color: BEAM_ACCENT_HEX,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const filamentLine = new THREE.Line(filamentGeometry, filamentMaterial);

    group.add(root, filamentLine);

    const beam: ActiveBeam = {
      fromOrder,
      toOrder,
      root,
      coreMesh,
      glowMesh,
      filamentLine,
      filamentPositions,
      filamentGeometry,
      coreMaterial,
      glowMaterial,
      filamentMaterial,
      drawProgress: { value: reducedMotion ? 1 : 0.02 },
      fadeOpacity: { value: 1 },
      phase: fromOrder * 1.4,
    };

    activeBeams.push(beam);

    if (!reducedMotion) {
      gsap.to(beam.drawProgress, {
        value: 1,
        duration: 0.34,
        ease: 'power2.out',
      });
    }
  };

  const setPreview = (
    fromPosition: THREE.Vector3 | null,
    toPosition: THREE.Vector3 | null,
  ): void => {
    if (!fromPosition || !toPosition) {
      hasPreview = false;
      previewGroup.visible = false;
      return;
    }

    hasPreview = true;
    previewFrom.copy(fromPosition);
    previewTo.copy(toPosition);
  };

  const clearBeams = (animateFade: boolean): void => {
    hasPreview = false;
    previewGroup.visible = false;

    if (!animateFade) {
      for (const beam of activeBeams) {
        disposeBeam(beam);
      }
      activeBeams = [];
      for (const beam of fadingBeams) {
        disposeBeam(beam);
      }
      fadingBeams = [];
      disposeConvergenceRays();
      return;
    }

    const toFade = activeBeams;
    activeBeams = [];
    fadingBeams.push(...toFade);

    for (const beam of toFade) {
      gsap.to(beam.fadeOpacity, {
        value: 0,
        duration: 0.42,
        ease: 'power2.out',
        overwrite: 'auto',
        onComplete: () => {
          fadingBeams = fadingBeams.filter((item) => item !== beam);
          disposeBeam(beam);
        },
      });
    }
  };

  const triggerConvergence = (
    resolvePosition: (order: number, target: THREE.Vector3) => boolean,
    reducedMotion: boolean,
  ): void => {
    hasPreview = false;
    previewGroup.visible = false;
    disposeConvergenceRays();

    if (reducedMotion) {
      return;
    }

    for (let order = 1; order <= 9; order += 1) {
      const startPos = new THREE.Vector3();
      if (!resolvePosition(order, startPos)) {
        continue;
      }

      const root = new THREE.Group();
      const coreMaterial = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const glowMaterial = new THREE.MeshBasicMaterial({
        color: order % 2 === 0 ? BEAM_ACCENT_HEX : BEAM_GLOW_HEX,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      root.add(
        new THREE.Mesh(coreGeometry, coreMaterial),
        new THREE.Mesh(glowGeometry, glowMaterial),
      );
      group.add(root);

      const ray: ConvergenceRay = {
        origin: startPos,
        root,
        coreMaterial,
        glowMaterial,
        progress: { value: 0.02 },
        opacity: { value: 1 },
      };
      convergenceRays.push(ray);

      const delay = (order - 1) * 0.025;
      gsap.to(ray.progress, {
        value: 1,
        duration: 0.42,
        delay,
        ease: 'power2.in',
      });
      gsap.to(ray.opacity, {
        value: 0,
        duration: 0.36,
        delay: 0.62,
        ease: 'power2.out',
        onComplete: () => {
          if (order === 9) {
            disposeConvergenceRays();
          }
        },
      });
    }
  };

  const triggerSolarShockwave = (reducedMotion: boolean): void => {
    hasPreview = false;
    previewGroup.visible = false;

    if (reducedMotion) {
      return;
    }

    gsap.killTweensOf([
      primaryRingMesh.scale,
      primaryRingMaterial,
      secondaryRingMesh.scale,
      secondaryRingMaterial,
      solarFlashSprite.scale,
      solarFlashMaterial,
    ]);

    primaryRingMesh.visible = true;
    primaryRingMesh.scale.setScalar(0.85);
    primaryRingMaterial.opacity = 0.92;

    gsap.to(primaryRingMesh.scale, {
      x: 4.4,
      y: 4.4,
      z: 4.4,
      duration: 1.15,
      ease: 'power2.out',
    });
    gsap.to(primaryRingMaterial, {
      opacity: 0,
      duration: 1.15,
      ease: 'power2.out',
      onComplete: () => {
        primaryRingMesh.visible = false;
      },
    });

    secondaryRingMesh.visible = true;
    secondaryRingMesh.scale.setScalar(0.8);
    secondaryRingMaterial.opacity = 0.72;

    gsap.to(secondaryRingMesh.scale, {
      x: 3.6,
      y: 3.6,
      z: 3.6,
      duration: 1.35,
      delay: 0.1,
      ease: 'power2.out',
    });
    gsap.to(secondaryRingMaterial, {
      opacity: 0,
      duration: 1.35,
      delay: 0.1,
      ease: 'power2.out',
      onComplete: () => {
        secondaryRingMesh.visible = false;
      },
    });

    // Flash solaire doux et radial
    solarFlashSprite.visible = true;
    solarFlashSprite.scale.setScalar(ORB_RADIUS * 2.2);
    solarFlashMaterial.opacity = 0;

    gsap.to(solarFlashSprite.scale, {
      x: ORB_RADIUS * 11,
      y: ORB_RADIUS * 11,
      duration: 1.1,
      ease: 'power2.out',
    });
    gsap
      .timeline({
        onComplete: () => {
          solarFlashSprite.visible = false;
        },
      })
      .to(solarFlashMaterial, {
        opacity: 0.76,
        duration: 0.18,
        ease: 'power2.out',
      })
      .to(solarFlashMaterial, {
        opacity: 0,
        duration: 0.95,
        ease: 'power2.out',
      });
  };

  const updateBeamList = (
    beams: ActiveBeam[],
    resolvePosition: (order: number, target: THREE.Vector3) => boolean,
    elapsedTime: number,
  ): void => {
    const pulse = 0.88 + Math.sin(elapsedTime * 6.5) * 0.12;

    for (const beam of beams) {
      const okA = resolvePosition(beam.fromOrder, posA);
      const okB = resolvePosition(beam.toOrder, posB);
      if (!okA || !okB) {
        beam.root.visible = false;
        beam.filamentLine.visible = false;
        continue;
      }

      partialEnd.lerpVectors(posA, posB, beam.drawProgress.value);
      orientSegmentBetween(beam.root, posA, partialEnd, dirHelper, midHelper);

      perpHelper.set(-dirHelper.y, dirHelper.x, 0);
      if (perpHelper.lengthSq() < 1e-4) {
        perpHelper.set(1, 0, 0);
      } else {
        perpHelper.normalize();
      }

      beam.filamentLine.visible = beam.root.visible;
      for (let i = 0; i < FILAMENT_POINTS; i += 1) {
        const t = i / (FILAMENT_POINTS - 1);
        pointHelper.lerpVectors(posA, partialEnd, t);
        const envelope = Math.sin(t * Math.PI);
        const wave =
          Math.sin(t * Math.PI * 3.5 - elapsedTime * 8.5 + beam.phase) *
          0.055 *
          envelope;
        const zWave =
          Math.cos(t * Math.PI * 2.5 + elapsedTime * 6.0 + beam.phase) *
          0.03 *
          envelope;

        const idx = i * 3;
        beam.filamentPositions[idx] = pointHelper.x + perpHelper.x * wave;
        beam.filamentPositions[idx + 1] = pointHelper.y + perpHelper.y * wave;
        beam.filamentPositions[idx + 2] = pointHelper.z + zWave;
      }
      const posAttr = beam.filamentGeometry.getAttribute('position');
      if (posAttr instanceof THREE.BufferAttribute) {
        posAttr.needsUpdate = true;
      }

      const alpha = beam.fadeOpacity.value;
      beam.coreMaterial.opacity = Math.min(1, 0.9 * alpha * pulse);
      beam.glowMaterial.opacity = Math.min(1, 0.34 * alpha * pulse);
      beam.filamentMaterial.opacity = Math.min(1, 0.85 * alpha);
    }
  };

  const update = (
    resolvePosition: (order: number, target: THREE.Vector3) => boolean,
    elapsedTime: number,
  ): void => {
    updateBeamList(activeBeams, resolvePosition, elapsedTime);
    updateBeamList(fadingBeams, resolvePosition, elapsedTime);

    for (const ray of convergenceRays) {
      partialEnd.lerpVectors(ray.origin, ORIGIN_POINT, ray.progress.value);
      orientSegmentBetween(
        ray.root,
        ray.origin,
        partialEnd,
        dirHelper,
        midHelper,
      );
      ray.coreMaterial.opacity = 0.95 * ray.opacity.value;
      ray.glowMaterial.opacity = 0.48 * ray.opacity.value;
    }

    if (hasPreview) {
      orientSegmentBetween(
        previewGroup,
        previewFrom,
        previewTo,
        dirHelper,
        midHelper,
      );
    }
  };

  return {
    group,
    addBeam,
    setPreview,
    clearBeams,
    triggerConvergence,
    triggerSolarShockwave,
    update,
    dispose: () => {
      clearBeams(false);
      gsap.killTweensOf([
        primaryRingMesh.scale,
        primaryRingMaterial,
        secondaryRingMesh.scale,
        secondaryRingMaterial,
        solarFlashSprite.scale,
        solarFlashMaterial,
      ]);
      coreGeometry.dispose();
      glowGeometry.dispose();
      primaryRingGeometry.dispose();
      secondaryRingGeometry.dispose();
      previewCoreMaterial.dispose();
      previewGlowMaterial.dispose();
      primaryRingMaterial.dispose();
      secondaryRingMaterial.dispose();
      solarFlashMaterial.dispose();
      solarFlashTexture.dispose();
    },
  };
}
