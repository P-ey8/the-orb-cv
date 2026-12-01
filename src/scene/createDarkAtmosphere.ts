import * as THREE from 'three';
import { DARK_DUST_COUNT } from './constants';

export interface DarkAtmosphereResources {
  group: THREE.Group;
  setParallaxTarget: (ndcX: number, ndcY: number) => void;
  setSolarProgress: (progress: number) => void;
  resize: (camera: THREE.PerspectiveCamera) => void;
  update: (
    deltaTime: number,
    elapsedTime: number,
    reducedMotion: boolean,
  ) => void;
  dispose: () => void;
}

interface DustMote {
  x: number;
  y: number;
  z: number;
  driftX: number;
  driftY: number;
  phase: number;
}

const BACKDROP_Z = -12;
const MID_MIST_Z = -4.5;

const MIST_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const BACKDROP_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform vec2 uParallax;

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

  float fbm(vec2 p) {
    float value = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      value += amp * noise(p);
      p = rot * p * 2.02 + vec2(1.7, 9.2);
      amp *= 0.5;
    }
    return value;
  }

  void main() {
    vec2 centered = vUv - 0.5;
    float radialDist = length(centered * vec2(1.25, 1.0));

    vec2 p = (centered + uParallax * 0.035) * 3.1;
    float t = uTime * 0.045;

    float n1 = fbm(p + vec2(t, -t * 0.7));
    float n2 = fbm(p * 1.45 - vec2(t * 0.65, t * 0.5) + n1 * 0.85);
    float mist = smoothstep(0.24, 0.82, n2);

    // Dégradé radial sombre : noir abyssal en périphérie vers anthracite brumeux au centre
    vec3 abyssColor = vec3(0.035, 0.036, 0.052);
    vec3 charcoalColor = vec3(0.108, 0.106, 0.132);
    vec3 mistTint = vec3(0.165, 0.148, 0.215);

    float centerGlow = exp(-radialDist * radialDist * 2.6);
    vec3 baseColor = mix(abyssColor, charcoalColor, centerGlow);
    vec3 color = mix(baseColor, mistTint, mist * (0.28 + centerGlow * 0.34));

    // Léger halo profond derrière la sphère pour l'ancrer dans l'espace
    float coreAura = exp(-radialDist * radialDist * 6.5) * 0.08;
    color += vec3(0.26, 0.22, 0.36) * coreAura;

    gl_FragColor = vec4(color, uOpacity);
  }
`;

const MID_MIST_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform vec2 uParallax;

  varying vec2 vUv;

  float hash21(vec2 p) {
    p = fract(p * vec2(234.12, 567.89));
    p += dot(p, p + 34.17);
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

  float fbm(vec2 p) {
    float value = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 3; i++) {
      value += amp * noise(p);
      p = p * 2.05 + vec2(3.1, 1.4);
      amp *= 0.5;
    }
    return value;
  }

  void main() {
    vec2 centered = vUv - 0.5;
    float edgeMask = 1.0 - smoothstep(0.18, 0.52, length(centered));

    vec2 p = (centered + uParallax * 0.07) * 2.6;
    float t = uTime * 0.06;
    float cloud = fbm(p + vec2(-t * 0.8, t * 0.45));
    float veil = smoothstep(0.35, 0.78, cloud) * edgeMask;

    vec3 mistColor = vec3(0.24, 0.22, 0.32);
    gl_FragColor = vec4(mistColor, veil * 0.22 * uOpacity);
  }
`;

function createDustTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');

  if (context) {
    const c = size / 2;
    const gradient = context.createRadialGradient(c, c, 0, c, c, c);
    gradient.addColorStop(0, 'rgba(244, 240, 255, 0.95)');
    gradient.addColorStop(0.35, 'rgba(205, 198, 232, 0.42)');
    gradient.addColorStop(1, 'rgba(205, 198, 232, 0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function fitPlaneToFrustum(
  mesh: THREE.Mesh,
  camera: THREE.PerspectiveCamera,
  planeZ: number,
  overscan: number,
): void {
  const distance = Math.abs(camera.position.z - planeZ);
  const vFovRad = THREE.MathUtils.degToRad(camera.fov);
  const height = 2 * Math.tan(vFovRad / 2) * distance * overscan;
  const width = height * camera.aspect;
  mesh.scale.set(width, height, 1);
}

export interface DarkAtmosphereOptions {
  dustCount?: number;
  enableMidMist?: boolean;
}

/**
 * Crée l'arrière-plan atmosphérique sombre, brumeux et vivant (Phase 8.1) :
 * - plan de fond GLSL à dégradé radial abyssal et brume fBm organique,
 * - voile brumeux intermédiaire donnant une profondeur en parallaxe,
 * - nuage de fines poussières lumineuses réagissant subtilement à la souris.
 */
export function createDarkAtmosphere(
  options: DarkAtmosphereOptions = {},
): DarkAtmosphereResources {
  const dustCount = options.dustCount ?? DARK_DUST_COUNT;
  const enableMidMist = options.enableMidMist ?? true;

  const group = new THREE.Group();
  group.name = 'DarkAtmosphere';

  const unitPlaneGeometry = new THREE.PlaneGeometry(1, 1);

  const backdropUniforms = {
    uTime: { value: 0 },
    uOpacity: { value: 1 },
    uParallax: { value: new THREE.Vector2(0, 0) },
  };

  const backdropMaterial = new THREE.ShaderMaterial({
    vertexShader: MIST_VERTEX_SHADER,
    fragmentShader: BACKDROP_FRAGMENT_SHADER,
    uniforms: backdropUniforms,
    transparent: true,
    depthWrite: false,
  });

  const backdropMesh = new THREE.Mesh(unitPlaneGeometry, backdropMaterial);
  backdropMesh.name = 'DarkBackdropMist';
  backdropMesh.position.z = BACKDROP_Z;
  backdropMesh.renderOrder = -20;

  const midMistUniforms = {
    uTime: { value: 0 },
    uOpacity: { value: 1 },
    uParallax: { value: new THREE.Vector2(0, 0) },
  };

  const midMistMaterial = new THREE.ShaderMaterial({
    vertexShader: MIST_VERTEX_SHADER,
    fragmentShader: MID_MIST_FRAGMENT_SHADER,
    uniforms: midMistUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const midMistMesh = new THREE.Mesh(unitPlaneGeometry, midMistMaterial);
  midMistMesh.name = 'DarkMidMist';
  midMistMesh.position.z = MID_MIST_Z;
  midMistMesh.renderOrder = -10;
  midMistMesh.visible = enableMidMist;

  // --- Fines poussières lumineuses en profondeur ---
  const dustGroup = new THREE.Group();
  dustGroup.name = 'DarkDepthDust';

  const motes: DustMote[] = [];
  const positions = new Float32Array(dustCount * 3);

  for (let i = 0; i < dustCount; i += 1) {
    const mote: DustMote = {
      x: (Math.random() - 0.5) * 16,
      y: (Math.random() - 0.5) * 10,
      z: -9.5 + Math.random() * 10.2,
      driftX: (Math.random() - 0.5) * 0.045,
      driftY: 0.02 + Math.random() * 0.055,
      phase: Math.random() * Math.PI * 2,
    };
    motes.push(mote);

    const idx = i * 3;
    positions[idx] = mote.x;
    positions[idx + 1] = mote.y;
    positions[idx + 2] = mote.z;
  }

  const dustGeometry = new THREE.BufferGeometry();
  const dustPosAttr = new THREE.BufferAttribute(positions, 3);
  dustPosAttr.setUsage(THREE.DynamicDrawUsage);
  dustGeometry.setAttribute('position', dustPosAttr);

  const dustTexture = createDustTexture();
  const dustMaterial = new THREE.PointsMaterial({
    color: 0xd8d3ec,
    map: dustTexture,
    size: 0.085,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });

  const dustPoints = new THREE.Points(dustGeometry, dustMaterial);
  dustGroup.add(dustPoints);

  group.add(backdropMesh, midMistMesh, dustGroup);

  const targetParallax = new THREE.Vector2(0, 0);
  const currentParallax = new THREE.Vector2(0, 0);
  let solarProgress = 0;

  const setParallaxTarget = (ndcX: number, ndcY: number): void => {
    targetParallax.set(ndcX, ndcY);
  };

  const setSolarProgress = (progress: number): void => {
    solarProgress = Math.min(Math.max(progress, 0), 1);
    const darkAlpha = Math.max(0, 1 - solarProgress * 1.15);

    backdropUniforms.uOpacity.value = darkAlpha;
    midMistUniforms.uOpacity.value = darkAlpha;
    dustMaterial.opacity = 0.36 * darkAlpha;
    group.visible = darkAlpha > 0.005;
  };

  const resize = (camera: THREE.PerspectiveCamera): void => {
    fitPlaneToFrustum(backdropMesh, camera, BACKDROP_Z, 1.12);
    fitPlaneToFrustum(midMistMesh, camera, MID_MIST_Z, 1.18);
  };

  const update = (
    deltaTime: number,
    elapsedTime: number,
    reducedMotion: boolean,
  ): void => {
    if (!group.visible || solarProgress >= 0.99) {
      return;
    }

    if (!reducedMotion) {
      const damping = 1 - Math.exp(-3.2 * deltaTime);
      currentParallax.lerp(targetParallax, damping);

      backdropUniforms.uTime.value = elapsedTime;
      midMistUniforms.uTime.value = elapsedTime;
      backdropUniforms.uParallax.value.copy(currentParallax);
      midMistUniforms.uParallax.value.copy(currentParallax);

      dustGroup.position.x = -currentParallax.x * 0.42;
      dustGroup.position.y = -currentParallax.y * 0.28;

      for (let i = 0; i < motes.length; i += 1) {
        const mote = motes[i];
        if (!mote) {
          continue;
        }

        mote.x += mote.driftX * deltaTime;
        mote.y += mote.driftY * deltaTime;

        if (mote.y > 5.2) {
          mote.y = -5.2;
        }
        if (mote.x > 8.2) {
          mote.x = -8.2;
        } else if (mote.x < -8.2) {
          mote.x = 8.2;
        }

        const idx = i * 3;
        positions[idx] =
          mote.x + Math.sin(elapsedTime * 0.35 + mote.phase) * 0.08;
        positions[idx + 1] = mote.y;
        positions[idx + 2] = mote.z;
      }
      dustPosAttr.needsUpdate = true;
    } else {
      dustGroup.position.set(0, 0, 0);
    }
  };

  return {
    group,
    setParallaxTarget,
    setSolarProgress,
    resize,
    update,
    dispose: () => {
      unitPlaneGeometry.dispose();
      backdropMaterial.dispose();
      midMistMaterial.dispose();
      dustGeometry.dispose();
      dustMaterial.dispose();
      dustTexture.dispose();
    },
  };
}
