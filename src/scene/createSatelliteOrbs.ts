import gsap from 'gsap';
import * as THREE from 'three';
import { JOJO_SYMBOLS } from '../data/symbols';
import type {
  JojoSymbolDefinition,
  SatelliteOrbitState,
  SymbolOrder,
} from '../types/orb';
import {
  SATELLITE_ERROR_HEX,
  SATELLITE_HOVER_EMISSIVE_HEX,
  SATELLITE_MAGNET_RADIUS,
  SATELLITE_MAGNET_STRENGTH,
  SATELLITE_ORBIT_RADIUS,
  SATELLITE_RADIUS,
  SATELLITE_RING_HEX,
  SATELLITE_VALIDATED_RING_HEX,
} from './constants';

export interface SatelliteOrbsResources {
  group: THREE.Group;
  hitMeshes: THREE.Mesh[];
  getState: () => SatelliteOrbitState;
  toggle: (reducedMotion: boolean) => void;
  retract: (reducedMotion: boolean) => void;
  setHoveredMesh: (mesh: THREE.Object3D | null) => void;
  getHoveredDefinition: () => JojoSymbolDefinition | null;
  getDefinitionForMesh: (
    mesh: THREE.Object3D | null,
  ) => JojoSymbolDefinition | null;
  getPositionByOrder: (order: number, target: THREE.Vector3) => boolean;
  setValidatedUpTo: (maxOrder: number) => void;
  flashErrorOnOrder: (order: SymbolOrder) => void;
  pulseCompletion: () => void;
  setResponsiveLayout: (
    orbitScaleX: number,
    orbitScaleY: number,
    medallionScale: number,
  ) => void;
  update: (
    deltaTime: number,
    elapsedTime: number,
    cameraQuaternion: THREE.Quaternion,
    pointerWorld: THREE.Vector3 | null,
    reducedMotion: boolean,
  ) => void;
  dispose: () => void;
}

interface InternalSatellite {
  index: number;
  definition: JojoSymbolDefinition;
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  billboardGroup: THREE.Group;
  discUniforms: {
    uTime: { value: number };
    uHover: { value: number };
    uValidated: { value: number };
    uError: { value: number };
    uOpacity: { value: number };
  };
  discMaterial: THREE.ShaderMaterial;
  ringMaterial: THREE.MeshBasicMaterial;
  haloMaterial: THREE.MeshBasicMaterial;
  symbolMaterial: THREE.MeshBasicMaterial;
  symbolTexture: THREE.CanvasTexture;
  targetPosition: THREE.Vector3;
  basePosition: THREE.Vector3;
  magnetOffset: THREE.Vector2;
  hoverScale: { value: number };
  revealProgress: { value: number };
  floatPhase: number;
  isValidated: boolean;
}

const MEDALLION_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const MEDALLION_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uHover;
  uniform float uValidated;
  uniform float uError;
  uniform float uOpacity;

  varying vec2 vUv;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  void main() {
    vec2 centered = (vUv - 0.5) * 2.0;
    float dist = length(centered);
    if (dist > 1.0) {
      discard;
    }

    float smoke = noise(centered * 2.4 + vec2(uTime * 0.25, -uTime * 0.18));
    float edgeGlow = smoothstep(0.52, 0.98, dist);

    vec3 coreDark = vec3(0.055, 0.048, 0.085);
    vec3 smokeViolet = vec3(0.16, 0.10, 0.28);
    vec3 mauve = vec3(0.753, 0.518, 0.988);
    vec3 pink = vec3(0.957, 0.447, 0.714);
    vec3 coral = vec3(0.984, 0.443, 0.522);

    vec3 col = mix(coreDark, smokeViolet, smoke * 0.55 + edgeGlow * 0.45);
    float energy = max(uHover * 0.85, uValidated);
    col += mix(mauve, pink, uValidated * 0.65 + uHover * 0.35) * edgeGlow * (0.22 + energy * 0.78);
    col = mix(col, coral, uError * (0.45 + edgeGlow * 0.55));

    float alpha = mix(0.84, 0.92, edgeGlow) * uOpacity;
    gl_FragColor = vec4(col, alpha);
  }
`;

function createSoftRingHaloTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');

  if (context) {
    const c = size / 2;
    const gradient = context.createRadialGradient(c, c, c * 0.52, c, c, c);
    gradient.addColorStop(0, 'rgba(192, 132, 252, 0)');
    gradient.addColorStop(0.42, 'rgba(244, 114, 182, 0.55)');
    gradient.addColorStop(0.68, 'rgba(192, 132, 252, 0.26)');
    gradient.addColorStop(1, 'rgba(124, 58, 237, 0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Rastérise un SVG en texture HD (512x512) avec recentrage géométrique strict
 * par analyse de la boîte englobante réelle des pixels (axes X et Y).
 */
function createCenteredSymbolTexture(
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

    // 1. Dessin sur un canvas temporaire pour mesurer la boîte englobante exacte
    const scratch = document.createElement('canvas');
    scratch.width = size;
    scratch.height = size;
    const scratchCtx = scratch.getContext('2d', { willReadFrequently: true });

    context.clearRect(0, 0, size, size);

    if (scratchCtx) {
      scratchCtx.clearRect(0, 0, size, size);
      scratchCtx.drawImage(image, 0, 0, size, size);
      const pixels = scratchCtx.getImageData(0, 0, size, size).data;

      let minX = size;
      let minY = size;
      let maxX = 0;
      let maxY = 0;

      for (let y = 0; y < size; y += 2) {
        for (let x = 0; x < size; x += 2) {
          const alpha = pixels[(y * size + x) * 4 + 3] ?? 0;
          if (alpha > 16) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }

      if (maxX > minX && maxY > minY) {
        const srcW = maxX - minX + 2;
        const srcH = maxY - minY + 2;
        const targetBox = size * 0.64;
        const scale = targetBox / Math.max(srcW, srcH);
        const drawW = srcW * scale;
        const drawH = srcH * scale;
        const destX = (size - drawW) / 2;
        const destY = (size - drawH) / 2;

        context.drawImage(
          scratch,
          minX,
          minY,
          srcW,
          srcH,
          destX,
          destY,
          drawW,
          drawH,
        );
      } else {
        const pad = size * 0.18;
        context.drawImage(image, pad, pad, size - pad * 2, size - pad * 2);
      }
    }

    // Teinte lavande/blanche lumineuse cohérente avec l'esthétique énergétique
    context.globalCompositeOperation = 'source-in';
    context.fillStyle = '#F5F0FF';
    context.fillRect(0, 0, size, size);
    context.globalCompositeOperation = 'source-over';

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
 * Crée les 9 médaillons énergétiques translucides (Phase 8.3) :
 * - fond sombre fumé sans reflet spéculaire blanc,
 * - symboles JoJo mathématiquement centrés et coplanaires (zéro parallaxe),
 * - micro-oscillation orbitale déphasée, attraction magnétique douce vers le curseur
 *   et embrasement rose/violet au survol et à la connexion.
 */
export function createSatelliteOrbs(
  onTextureLoaded: () => void,
  onStateChange?: (state: SatelliteOrbitState) => void,
): SatelliteOrbsResources {
  const group = new THREE.Group();
  group.name = 'SatelliteOrbs';

  const sharedDiscGeometry = new THREE.CircleGeometry(SATELLITE_RADIUS, 48);
  const sharedHitGeometry = new THREE.CircleGeometry(
    SATELLITE_RADIUS * 1.32,
    24,
  );
  const sharedHitMaterial = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const sharedRingGeometry = new THREE.RingGeometry(
    SATELLITE_RADIUS * 0.96,
    SATELLITE_RADIUS * 1.05,
    56,
  );
  const sharedHaloGeometry = new THREE.PlaneGeometry(
    SATELLITE_RADIUS * 2.95,
    SATELLITE_RADIUS * 2.95,
  );
  const sharedSymbolGeometry = new THREE.PlaneGeometry(
    SATELLITE_RADIUS * 1.85,
    SATELLITE_RADIUS * 1.85,
  );
  const sharedHaloTexture = createSoftRingHaloTexture();

  const satellites: InternalSatellite[] = [];
  const hitMeshes: THREE.Mesh[] = [];
  const meshToSatellite = new Map<THREE.Object3D, InternalSatellite>();
  const orderToSatellite = new Map<number, InternalSatellite>();
  const cancelTextureLoads: Array<() => void> = [];

  const defaultRingColor = new THREE.Color(SATELLITE_RING_HEX);
  const hoverRingColor = new THREE.Color(SATELLITE_HOVER_EMISSIVE_HEX);
  const validatedRingColor = new THREE.Color(SATELLITE_VALIDATED_RING_HEX);
  const errorRingColor = new THREE.Color(SATELLITE_ERROR_HEX);

  let orbitState: SatelliteOrbitState = 'hidden';
  let activeTimeline: gsap.core.Timeline | null = null;
  let hoveredIndex: number | null = null;
  let responsiveMedallionScale = 1;

  const setOrbitState = (next: SatelliteOrbitState): void => {
    orbitState = next;
    onStateChange?.(next);
  };

  const total = JOJO_SYMBOLS.length;

  for (let i = 0; i < total; i += 1) {
    const definition = JOJO_SYMBOLS[i];
    if (!definition) {
      continue;
    }

    const angle = Math.PI / 2 - (definition.orbitSlot * Math.PI * 2) / total;
    const targetPosition = new THREE.Vector3(
      Math.cos(angle) * SATELLITE_ORBIT_RADIUS,
      Math.sin(angle) * SATELLITE_ORBIT_RADIUS,
      definition.orbitSlot % 2 === 0 ? 0.08 : -0.08,
    );

    const satGroup = new THREE.Group();
    satGroup.name = `SatelliteOrb-${definition.id}`;
    satGroup.visible = false;
    satGroup.scale.setScalar(0.001);

    const billboardGroup = new THREE.Group();

    const discUniforms = {
      uTime: { value: 0 },
      uHover: { value: 0 },
      uValidated: { value: 0 },
      uError: { value: 0 },
      uOpacity: { value: 0 },
    };

    const discMaterial = new THREE.ShaderMaterial({
      vertexShader: MEDALLION_VERTEX_SHADER,
      fragmentShader: MEDALLION_FRAGMENT_SHADER,
      uniforms: discUniforms,
      transparent: true,
      depthWrite: false,
    });

    const discMesh = new THREE.Mesh(sharedDiscGeometry, discMaterial);
    discMesh.name = `SatelliteDisc-${definition.id}`;

    const hitMesh = new THREE.Mesh(sharedHitGeometry, sharedHitMaterial);
    hitMesh.name = `SatelliteMesh-${definition.id}`;
    hitMesh.position.z = 0.008;

    const haloMaterial = new THREE.MeshBasicMaterial({
      map: sharedHaloTexture,
      color: SATELLITE_HOVER_EMISSIVE_HEX,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const haloMesh = new THREE.Mesh(sharedHaloGeometry, haloMaterial);
    haloMesh.position.z = -0.004;

    const ringMaterial = new THREE.MeshBasicMaterial({
      color: SATELLITE_RING_HEX,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const ringMesh = new THREE.Mesh(sharedRingGeometry, ringMaterial);
    ringMesh.position.z = 0.002;

    const { texture: symbolTexture, cancel } = createCenteredSymbolTexture(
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
    // Coplanaire avec le médaillon (zéro décalage de parallaxe en perspective)
    symbolPlane.position.z = 0.004;

    billboardGroup.add(haloMesh, discMesh, ringMesh, symbolPlane, hitMesh);
    satGroup.add(billboardGroup);
    group.add(satGroup);
    hitMeshes.push(hitMesh);

    const internal: InternalSatellite = {
      index: i,
      definition,
      group: satGroup,
      hitMesh,
      billboardGroup,
      discUniforms,
      discMaterial,
      ringMaterial,
      haloMaterial,
      symbolMaterial,
      symbolTexture,
      targetPosition,
      basePosition: new THREE.Vector3(0, 0, 0),
      magnetOffset: new THREE.Vector2(0, 0),
      hoverScale: { value: 1 },
      revealProgress: { value: 0 },
      floatPhase: definition.orbitSlot * 0.78,
      isValidated: false,
    };

    satellites.push(internal);
    meshToSatellite.set(hitMesh, internal);
    orderToSatellite.set(definition.order, internal);
  }

  const syncSatelliteVisual = (
    sat: InternalSatellite,
    hovered: boolean,
  ): void => {
    const targetScale = hovered ? 1.16 : sat.isValidated ? 1.08 : 1;
    const targetRingOpacity = sat.isValidated ? 0.96 : hovered ? 0.9 : 0.42;
    const targetHaloOpacity = sat.isValidated ? 0.88 : hovered ? 0.72 : 0.16;

    sat.ringMaterial.color.copy(
      sat.isValidated
        ? validatedRingColor
        : hovered
          ? hoverRingColor
          : defaultRingColor,
    );
    sat.haloMaterial.color.copy(
      sat.isValidated ? validatedRingColor : hoverRingColor,
    );

    gsap.to(sat.hoverScale, {
      value: targetScale,
      duration: 0.25,
      ease: 'power2.out',
      overwrite: 'auto',
    });
    gsap.to(sat.discUniforms.uHover, {
      value: hovered ? 1 : 0,
      duration: 0.25,
      ease: 'power2.out',
      overwrite: 'auto',
    });
    gsap.to(sat.discUniforms.uValidated, {
      value: sat.isValidated ? 1 : 0,
      duration: 0.28,
      ease: 'power2.out',
      overwrite: 'auto',
    });
    gsap.to(sat.ringMaterial, {
      opacity: targetRingOpacity,
      duration: 0.25,
      ease: 'power2.out',
      overwrite: 'auto',
    });
    gsap.to(sat.haloMaterial, {
      opacity: targetHaloOpacity,
      duration: 0.28,
      ease: 'power2.out',
      overwrite: 'auto',
    });
    gsap.to(sat.symbolMaterial, {
      opacity: hovered || sat.isValidated ? 1 : 0.92,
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
          syncSatelliteVisual(prev, false);
        }
        hoveredIndex = null;
      }
      return;
    }

    const matched = mesh ? meshToSatellite.get(mesh) : undefined;
    const nextIndex = matched ? matched.index : null;

    if (nextIndex === hoveredIndex) {
      return;
    }

    if (hoveredIndex !== null) {
      const prev = satellites[hoveredIndex];
      if (prev) {
        syncSatelliteVisual(prev, false);
      }
    }

    hoveredIndex = nextIndex;

    if (nextIndex !== null) {
      const next = satellites[nextIndex];
      if (next) {
        syncSatelliteVisual(next, true);
      }
    }
  };

  const setValidatedUpTo = (maxOrder: number): void => {
    for (const sat of satellites) {
      const shouldValidate = sat.definition.order <= maxOrder;
      if (shouldValidate === sat.isValidated) {
        continue;
      }
      sat.isValidated = shouldValidate;
      syncSatelliteVisual(sat, sat.index === hoveredIndex);

      if (shouldValidate) {
        gsap.fromTo(
          sat.hoverScale,
          { value: 1.24 },
          {
            value: sat.index === hoveredIndex ? 1.16 : 1.08,
            duration: 0.36,
            ease: 'back.out(1.6)',
            overwrite: 'auto',
          },
        );
      }
    }
  };

  const flashErrorOnOrder = (order: SymbolOrder): void => {
    const sat = orderToSatellite.get(order);
    if (!sat) {
      return;
    }

    sat.ringMaterial.color.copy(errorRingColor);
    sat.haloMaterial.color.copy(errorRingColor);

    gsap.fromTo(
      sat.discUniforms.uError,
      { value: 1 },
      {
        value: 0,
        duration: 0.55,
        ease: 'power2.out',
        overwrite: 'auto',
        onComplete: () => {
          syncSatelliteVisual(sat, sat.index === hoveredIndex);
        },
      },
    );

    gsap.fromTo(
      sat.haloMaterial,
      { opacity: 0.9 },
      {
        opacity: 0.16,
        duration: 0.55,
        ease: 'power2.out',
        overwrite: 'auto',
      },
    );
  };

  const pulseCompletion = (): void => {
    for (const sat of satellites) {
      sat.isValidated = true;
      sat.ringMaterial.color.copy(validatedRingColor);
      sat.haloMaterial.color.copy(validatedRingColor);

      gsap.to(sat.hoverScale, {
        value: 1.2,
        duration: 0.32,
        yoyo: true,
        repeat: 1,
        ease: 'sine.inOut',
        overwrite: 'auto',
      });
      gsap.to(sat.discUniforms.uValidated, {
        value: 1,
        duration: 0.35,
        ease: 'power2.out',
        overwrite: 'auto',
      });
      gsap.to(sat.haloMaterial, {
        opacity: 1,
        duration: 0.35,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
  };

  const orderedByOrbit = [...satellites].sort(
    (a, b) => a.definition.orbitSlot - b.definition.orbitSlot,
  );

  const eject = (reducedMotion: boolean): void => {
    activeTimeline?.kill();
    setHoveredMesh(null);
    setOrbitState('ejecting');

    const staggerStep = reducedMotion ? 0.025 : 0.07;
    const duration = reducedMotion ? 0.22 : 0.64;

    const timeline = gsap.timeline({
      onComplete: () => {
        setOrbitState('deployed');
      },
    });
    activeTimeline = timeline;

    for (let i = 0; i < orderedByOrbit.length; i += 1) {
      const sat = orderedByOrbit[i];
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
        sat.discUniforms.uOpacity,
        {
          value: 1,
          duration: duration * 0.8,
          ease: 'power2.out',
        },
        startOffset,
      );

      timeline.to(
        sat.ringMaterial,
        {
          opacity: sat.isValidated ? 0.96 : 0.42,
          duration: duration * 0.85,
          ease: 'power2.out',
        },
        startOffset + duration * 0.12,
      );

      timeline.to(
        sat.haloMaterial,
        {
          opacity: sat.isValidated ? 0.88 : 0.16,
          duration: duration * 0.85,
          ease: 'power2.out',
        },
        startOffset + duration * 0.14,
      );

      timeline.to(
        sat.symbolMaterial,
        {
          opacity: 0.94,
          duration: duration * 0.75,
          ease: 'power2.out',
        },
        startOffset + duration * 0.18,
      );
    }
  };

  const retract = (reducedMotion: boolean): void => {
    activeTimeline?.kill();
    setHoveredMesh(null);
    setOrbitState('retracting');

    const staggerStep = reducedMotion ? 0.02 : 0.055;
    const duration = reducedMotion ? 0.2 : 0.48;

    const timeline = gsap.timeline({
      onComplete: () => {
        for (const sat of satellites) {
          sat.group.visible = false;
        }
        setOrbitState('hidden');
      },
    });
    activeTimeline = timeline;

    for (let i = orderedByOrbit.length - 1; i >= 0; i -= 1) {
      const sat = orderedByOrbit[i];
      if (!sat) {
        continue;
      }

      const reverseOrder = orderedByOrbit.length - 1 - i;
      const startOffset = reverseOrder * staggerStep;

      timeline.to(
        [sat.ringMaterial, sat.haloMaterial, sat.symbolMaterial],
        {
          opacity: 0,
          duration: duration * 0.45,
          ease: 'power2.in',
        },
        startOffset,
      );

      timeline.to(
        sat.discUniforms.uOpacity,
        {
          value: 0,
          duration: duration * 0.55,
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

  const setResponsiveLayout = (
    orbitScaleX: number,
    orbitScaleY: number,
    medallionScale: number,
  ): void => {
    responsiveMedallionScale = medallionScale;
    for (const sat of satellites) {
      const angle =
        Math.PI / 2 - (sat.definition.orbitSlot * Math.PI * 2) / total;
      sat.targetPosition.set(
        Math.cos(angle) * SATELLITE_ORBIT_RADIUS * orbitScaleX,
        Math.sin(angle) * SATELLITE_ORBIT_RADIUS * orbitScaleY,
        sat.definition.orbitSlot % 2 === 0 ? 0.08 : -0.08,
      );
      if (orbitState === 'deployed') {
        sat.basePosition.copy(sat.targetPosition);
      }
    }
  };

  const update = (
    deltaTime: number,
    elapsedTime: number,
    cameraQuaternion: THREE.Quaternion,
    pointerWorld: THREE.Vector3 | null,
    reducedMotion: boolean,
  ): void => {
    if (orbitState === 'hidden') {
      return;
    }

    const magnetDamping = 1 - Math.exp(-7.5 * deltaTime);

    for (const sat of satellites) {
      if (!sat.group.visible) {
        continue;
      }

      sat.discUniforms.uTime.value = elapsedTime + sat.floatPhase;

      const reveal = sat.revealProgress.value;
      const isDeployed = orbitState === 'deployed';

      // Micro-oscillation orbitale déphasée sur X et Y
      const oscX =
        isDeployed && !reducedMotion
          ? Math.cos(elapsedTime * 0.85 + sat.floatPhase * 1.3) * 0.032
          : 0;
      const oscY =
        isDeployed && !reducedMotion
          ? Math.sin(elapsedTime * 1.15 + sat.floatPhase) * 0.048
          : 0;

      // Attraction magnétique douce vers le curseur proche
      let targetMagX = 0;
      let targetMagY = 0;
      if (isDeployed && !reducedMotion && pointerWorld) {
        const dx = pointerWorld.x - sat.basePosition.x;
        const dy = pointerWorld.y - sat.basePosition.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 1e-4 && dist < SATELLITE_MAGNET_RADIUS) {
          const pull =
            (1 - dist / SATELLITE_MAGNET_RADIUS) * SATELLITE_MAGNET_STRENGTH;
          targetMagX = (dx / dist) * pull;
          targetMagY = (dy / dist) * pull;
        }
      }

      sat.magnetOffset.x += (targetMagX - sat.magnetOffset.x) * magnetDamping;
      sat.magnetOffset.y += (targetMagY - sat.magnetOffset.y) * magnetDamping;

      sat.group.position.set(
        sat.basePosition.x + oscX + sat.magnetOffset.x,
        sat.basePosition.y + oscY + sat.magnetOffset.y,
        sat.basePosition.z,
      );

      const effectiveScale =
        Math.max(0.001, reveal) *
        sat.hoverScale.value *
        responsiveMedallionScale;
      sat.group.scale.setScalar(effectiveScale);
      sat.billboardGroup.quaternion.copy(cameraQuaternion);
    }
  };

  return {
    group,
    hitMeshes,
    getState: () => orbitState,
    toggle,
    retract,
    setHoveredMesh,
    getHoveredDefinition: () =>
      hoveredIndex !== null
        ? (satellites[hoveredIndex]?.definition ?? null)
        : null,
    getDefinitionForMesh: (mesh: THREE.Object3D | null) =>
      mesh ? (meshToSatellite.get(mesh)?.definition ?? null) : null,
    getPositionByOrder: (order: number, target: THREE.Vector3) => {
      const sat = orderToSatellite.get(order);
      if (!sat || !sat.group.visible) {
        return false;
      }
      target.copy(sat.group.position);
      return true;
    },
    setValidatedUpTo,
    flashErrorOnOrder,
    pulseCompletion,
    setResponsiveLayout,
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
          sat.discUniforms.uHover,
          sat.discUniforms.uValidated,
          sat.discUniforms.uError,
          sat.discUniforms.uOpacity,
          sat.ringMaterial,
          sat.haloMaterial,
          sat.symbolMaterial,
        ]);
        sat.discMaterial.dispose();
        sat.ringMaterial.dispose();
        sat.haloMaterial.dispose();
        sat.symbolMaterial.dispose();
        sat.symbolTexture.dispose();
      }
      sharedDiscGeometry.dispose();
      sharedHitGeometry.dispose();
      sharedHitMaterial.dispose();
      sharedRingGeometry.dispose();
      sharedHaloGeometry.dispose();
      sharedSymbolGeometry.dispose();
      sharedHaloTexture.dispose();
    },
  };
}
