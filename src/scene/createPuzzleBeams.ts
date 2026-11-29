import gsap from 'gsap';
import * as THREE from 'three';
import {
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
  flashCompletion: (reducedMotion: boolean) => void;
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
  coreMaterial: THREE.MeshBasicMaterial;
  glowMaterial: THREE.MeshBasicMaterial;
  drawProgress: { value: number };
  fadeOpacity: { value: number };
}

const UP_AXIS = new THREE.Vector3(0, 1, 0);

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
 * Gère les faisceaux lumineux 3D persistants reliant les symboles validés,
 * le rayon de prévisualisation pendant le tracé et l'onde énergétique de réussite.
 */
export function createPuzzleBeams(): PuzzleBeamsResources {
  const group = new THREE.Group();
  group.name = 'PuzzleBeams';

  const coreGeometry = new THREE.CylinderGeometry(0.015, 0.015, 1, 10, 1);
  const glowGeometry = new THREE.CylinderGeometry(0.052, 0.052, 1, 10, 1);
  const pulseRingGeometry = new THREE.RingGeometry(
    ORB_RADIUS * 1.02,
    ORB_RADIUS * 1.09,
    64,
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
    color: BEAM_PREVIEW_HEX,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  previewGroup.add(
    new THREE.Mesh(coreGeometry, previewCoreMaterial),
    new THREE.Mesh(glowGeometry, previewGlowMaterial),
  );
  group.add(previewGroup);

  const pulseRingMaterial = new THREE.MeshBasicMaterial({
    color: BEAM_GLOW_HEX,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const pulseRingMesh = new THREE.Mesh(pulseRingGeometry, pulseRingMaterial);
  pulseRingMesh.visible = false;
  group.add(pulseRingMesh);

  let activeBeams: ActiveBeam[] = [];
  let fadingBeams: ActiveBeam[] = [];
  let hasPreview = false;

  const previewFrom = new THREE.Vector3();
  const previewTo = new THREE.Vector3();
  const posA = new THREE.Vector3();
  const posB = new THREE.Vector3();
  const partialEnd = new THREE.Vector3();
  const dirHelper = new THREE.Vector3();
  const midHelper = new THREE.Vector3();

  const disposeBeam = (beam: ActiveBeam): void => {
    gsap.killTweensOf([beam.drawProgress, beam.fadeOpacity]);
    group.remove(beam.root);
    beam.coreMaterial.dispose();
    beam.glowMaterial.dispose();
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

    root.add(
      new THREE.Mesh(coreGeometry, coreMaterial),
      new THREE.Mesh(glowGeometry, glowMaterial),
    );
    group.add(root);

    const beam: ActiveBeam = {
      fromOrder,
      toOrder,
      root,
      coreMaterial,
      glowMaterial,
      drawProgress: { value: reducedMotion ? 1 : 0.02 },
      fadeOpacity: { value: 1 },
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

  const flashCompletion = (reducedMotion: boolean): void => {
    hasPreview = false;
    previewGroup.visible = false;

    for (const beam of activeBeams) {
      gsap.fromTo(
        beam.fadeOpacity,
        { value: 1 },
        {
          value: 1.35,
          duration: 0.32,
          yoyo: true,
          repeat: 1,
          ease: 'sine.inOut',
        },
      );
    }

    if (reducedMotion) {
      return;
    }

    gsap.killTweensOf([pulseRingMesh.scale, pulseRingMaterial]);
    pulseRingMesh.visible = true;
    pulseRingMesh.scale.setScalar(1);
    pulseRingMaterial.opacity = 0.85;

    gsap.to(pulseRingMesh.scale, {
      x: 2.9,
      y: 2.9,
      z: 2.9,
      duration: 0.95,
      ease: 'power2.out',
    });

    gsap.to(pulseRingMaterial, {
      opacity: 0,
      duration: 0.95,
      ease: 'power2.out',
      onComplete: () => {
        pulseRingMesh.visible = false;
      },
    });
  };

  const updateBeamList = (
    beams: ActiveBeam[],
    resolvePosition: (order: number, target: THREE.Vector3) => boolean,
    elapsedTime: number,
  ): void => {
    const pulse = 0.92 + Math.sin(elapsedTime * 5.2) * 0.08;

    for (const beam of beams) {
      const okA = resolvePosition(beam.fromOrder, posA);
      const okB = resolvePosition(beam.toOrder, posB);
      if (!okA || !okB) {
        beam.root.visible = false;
        continue;
      }

      partialEnd.lerpVectors(posA, posB, beam.drawProgress.value);
      orientSegmentBetween(beam.root, posA, partialEnd, dirHelper, midHelper);

      const alpha = beam.fadeOpacity.value;
      beam.coreMaterial.opacity = Math.min(1, 0.92 * alpha * pulse);
      beam.glowMaterial.opacity = Math.min(1, 0.34 * alpha * pulse);
    }
  };

  const update = (
    resolvePosition: (order: number, target: THREE.Vector3) => boolean,
    elapsedTime: number,
  ): void => {
    updateBeamList(activeBeams, resolvePosition, elapsedTime);
    updateBeamList(fadingBeams, resolvePosition, elapsedTime);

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
    flashCompletion,
    update,
    dispose: () => {
      clearBeams(false);
      gsap.killTweensOf([pulseRingMesh.scale, pulseRingMaterial]);
      coreGeometry.dispose();
      glowGeometry.dispose();
      pulseRingGeometry.dispose();
      previewCoreMaterial.dispose();
      previewGlowMaterial.dispose();
      pulseRingMaterial.dispose();
    },
  };
}
