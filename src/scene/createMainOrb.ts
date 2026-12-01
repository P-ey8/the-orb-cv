import * as THREE from 'three';
import {
  ORB_HEIGHT_SEGMENTS,
  ORB_RADIUS,
  ORB_WIDTH_SEGMENTS,
} from './constants';

export interface MainOrbResources {
  pivot: THREE.Group;
  mesh: THREE.Mesh;
  setSolarProgress: (progress: number) => void;
  setStandMix: (mix: number) => void;
  setHoverEnergy: (energy: number) => void;
  update: (elapsedTime: number, reducedMotion: boolean) => void;
  dispose: () => void;
}

const ORB_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uHoverEnergy;
  uniform float uSolarProgress;
  uniform float uStandMix;
  uniform float uReducedMotion;

  varying vec3 vLocalPos;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;
  varying float vDisplacement;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);

    return mix(
      mix(
        mix(hash31(i + vec3(0, 0, 0)), hash31(i + vec3(1, 0, 0)), f.x),
        mix(hash31(i + vec3(0, 1, 0)), hash31(i + vec3(1, 1, 0)), f.x),
        f.y
      ),
      mix(
        mix(hash31(i + vec3(0, 0, 1)), hash31(i + vec3(1, 0, 1)), f.x),
        mix(hash31(i + vec3(0, 1, 1)), hash31(i + vec3(1, 1, 1)), f.x),
        f.y
      ),
      f.z
    );
  }

  void main() {
    vLocalPos = position;

    float motionMask = 1.0 - uReducedMotion;
    float t = uTime * 0.65;
    float n1 = noise3(position * 2.1 + vec3(t, -t * 0.7, t * 0.5));
    float n2 = noise3(position * 4.2 - vec3(t * 1.1, t * 0.6, -t * 0.8));
    float wave = (n1 * 0.65 + n2 * 0.35) - 0.5;

    float darkAmp = mix(0.022, 0.042, uHoverEnergy);
    float unlockedAmp = mix(0.01, 0.024, uStandMix);
    float amp = mix(darkAmp, unlockedAmp, uSolarProgress) * motionMask;

    float disp = wave * amp;
    vDisplacement = wave;

    vec3 displaced = position + normal * disp;
    vec4 worldPosition = modelMatrix * vec4(displaced, 1.0);

    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPosition.xyz);

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const ORB_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uHoverEnergy;
  uniform float uSolarProgress;
  uniform float uStandMix;

  varying vec3 vLocalPos;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;
  varying float vDisplacement;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);

    return mix(
      mix(
        mix(hash31(i + vec3(0, 0, 0)), hash31(i + vec3(1, 0, 0)), f.x),
        mix(hash31(i + vec3(0, 1, 0)), hash31(i + vec3(1, 1, 0)), f.x),
        f.y
      ),
      mix(
        mix(hash31(i + vec3(0, 0, 1)), hash31(i + vec3(1, 0, 1)), f.x),
        mix(hash31(i + vec3(0, 1, 1)), hash31(i + vec3(1, 1, 1)), f.x),
        f.y
      ),
      f.z
    );
  }

  float fbm3(vec3 p) {
    float sum = 0.0;
    float amp = 0.52;
    for (int i = 0; i < 4; i++) {
      sum += amp * noise3(p);
      p = p * 2.04 + vec3(1.9, -2.3, 1.3);
      amp *= 0.5;
    }
    return sum;
  }

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(vViewDir);
    float ndotv = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = pow(1.0 - ndotv, 2.8);
    float softRim = pow(1.0 - ndotv, 1.6);

    float t = uTime * 0.28;
    vec3 samplePos = normalize(vLocalPos) * 2.35;
    float flowA = fbm3(samplePos + vec3(t, -t * 0.65, t * 0.45));
    float flowB = fbm3(samplePos * 1.65 - vec3(t * 0.8, t * 0.5, -t * 0.7) + flowA * 1.15);

    // --- 1. Matière sombre énergétique & volatile ---
    vec3 voidCore = vec3(0.02, 0.018, 0.032);
    vec3 darkPlasma = vec3(0.11, 0.075, 0.19);
    vec3 violetHex = vec3(0.486, 0.227, 0.929);
    vec3 mauveHex = vec3(0.753, 0.518, 0.988);
    vec3 pinkHex = vec3(0.957, 0.447, 0.714);

    float veins = smoothstep(0.46, 0.78, flowB);
    float hotFilaments = smoothstep(0.64, 0.88, flowB) * (0.28 + uHoverEnergy * 0.72);

    vec3 darkSurface = mix(voidCore, darkPlasma, veins * 0.72);
    darkSurface += violetHex * veins * (0.14 + uHoverEnergy * 0.28);
    darkSurface += mix(mauveHex, pinkHex, flowA) * hotFilaments * 0.42;

    vec3 rimTone = mix(
      mix(violetHex, mauveHex, 0.35),
      mix(mauveHex, pinkHex, 0.55),
      uHoverEnergy
    );
    darkSurface += rimTone * fresnel * (0.48 + uHoverEnergy * 0.78);
    darkSurface += violetHex * softRim * 0.08;
    darkSurface *= mix(0.68, 1.08, softRim);
    darkSurface += rimTone * max(vDisplacement, 0.0) * (0.15 + uHoverEnergy * 0.4);

    // --- 2. Matière solaire classique (Thème Solaire) ---
    vec3 solarCore = vec3(1.0, 0.96, 0.82);
    vec3 solarGold = vec3(0.957, 0.824, 0.478);
    vec3 solarAmber = vec3(0.918, 0.71, 0.31);
    vec3 solarSurface = mix(solarCore, solarGold, smoothstep(0.25, 0.85, flowB) * 0.55 + softRim * 0.45);
    solarSurface = mix(solarSurface, solarAmber, fresnel * 0.45);
    solarSurface += vec3(1.0, 0.97, 0.88) * (1.0 - softRim) * 0.12;

    // --- 3. Matière royale « Aura Stand » (Or impérial #F59E0B/#FBBF24 + Halo violet #A855F7) ---
    vec3 imperialCore = vec3(1.0, 0.89, 0.56);
    vec3 imperialGold = vec3(0.984, 0.749, 0.141);    // #FBBF24
    vec3 deepAmber = vec3(0.961, 0.62, 0.043);        // #F59E0B
    vec3 standViolet = vec3(0.659, 0.333, 0.969);     // #A855F7

    vec3 standSurface = mix(deepAmber, imperialGold, smoothstep(0.28, 0.78, flowB));
    standSurface = mix(standSurface, imperialCore, (1.0 - softRim) * 0.42 + smoothstep(0.65, 0.92, flowA) * 0.25);
    standSurface += standViolet * fresnel * 0.95;
    standSurface += standViolet * softRim * 0.18;

    vec3 unlockedSurface = mix(solarSurface, standSurface, uStandMix);
    vec3 finalColor = mix(darkSurface, unlockedSurface, uSolarProgress);
    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

const CORONA_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  void main() {
    vLocalPos = position;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPosition.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const CORONA_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uHoverEnergy;
  uniform float uSolarProgress;
  uniform float uStandMix;

  varying vec3 vWorldNormal;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(
        mix(hash31(i + vec3(0, 0, 0)), hash31(i + vec3(1, 0, 0)), f.x),
        mix(hash31(i + vec3(0, 1, 0)), hash31(i + vec3(1, 1, 0)), f.x),
        f.y
      ),
      mix(
        mix(hash31(i + vec3(0, 0, 1)), hash31(i + vec3(1, 0, 1)), f.x),
        mix(hash31(i + vec3(0, 1, 1)), hash31(i + vec3(1, 1, 1)), f.x),
        f.y
      ),
      f.z
    );
  }

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(vViewDir);
    float rim = pow(clamp(1.0 - abs(dot(N, V)), 0.0, 1.0), 2.3);

    float t = uTime * 0.45;
    float wisp = noise3(normalize(vLocalPos) * 3.2 + vec3(t, -t * 0.6, t * 0.4));

    float darkAlpha = rim * smoothstep(0.25, 0.85, wisp) * (0.34 + uHoverEnergy * 0.48);
    float standAlpha = rim * smoothstep(0.2, 0.85, wisp) * 0.72;
    float unlockedAlpha = mix(0.0, standAlpha, uStandMix);
    float alpha = mix(darkAlpha, unlockedAlpha, uSolarProgress);

    vec3 violet = vec3(0.486, 0.227, 0.929);
    vec3 mauve = vec3(0.753, 0.518, 0.988);
    vec3 pink = vec3(0.957, 0.447, 0.714);
    vec3 darkColor = mix(violet, mix(mauve, pink, uHoverEnergy * 0.7), wisp);

    vec3 standViolet = vec3(0.659, 0.333, 0.969);
    vec3 standGold = vec3(0.984, 0.749, 0.141);
    vec3 standColor = mix(standViolet, standGold, wisp * 0.45);

    vec3 color = mix(darkColor, standColor, uSolarProgress * uStandMix);
    gl_FragColor = vec4(color, alpha);
  }
`;

export interface MainOrbOptions {
  widthSegments?: number;
  heightSegments?: number;
  coronaSegments?: number;
}

/**
 * Crée la sphère centrale énergétique en shader GLSL :
 * supporte 3 états continus (obsidienne sombre, astre solaire doux, et Aura Stand or/violet).
 */
export function createMainOrb(options: MainOrbOptions = {}): MainOrbResources {
  const widthSegments = options.widthSegments ?? ORB_WIDTH_SEGMENTS;
  const heightSegments = options.heightSegments ?? ORB_HEIGHT_SEGMENTS;
  const coronaSegments = options.coronaSegments ?? 48;

  const pivot = new THREE.Group();
  pivot.name = 'MainOrbPivot';

  const geometry = new THREE.SphereGeometry(
    ORB_RADIUS,
    widthSegments,
    heightSegments,
  );

  const orbUniforms = {
    uTime: { value: 0 },
    uHoverEnergy: { value: 0 },
    uSolarProgress: { value: 0 },
    uStandMix: { value: 0 },
    uReducedMotion: { value: 0 },
  };

  const orbMaterial = new THREE.ShaderMaterial({
    vertexShader: ORB_VERTEX_SHADER,
    fragmentShader: ORB_FRAGMENT_SHADER,
    uniforms: orbUniforms,
  });

  const mesh = new THREE.Mesh(geometry, orbMaterial);
  mesh.name = 'MainOrb';

  const coronaGeometry = new THREE.SphereGeometry(
    ORB_RADIUS * 1.18,
    coronaSegments,
    coronaSegments,
  );
  const coronaUniforms = {
    uTime: { value: 0 },
    uHoverEnergy: { value: 0 },
    uSolarProgress: { value: 0 },
    uStandMix: { value: 0 },
  };

  const coronaMaterial = new THREE.ShaderMaterial({
    vertexShader: CORONA_VERTEX_SHADER,
    fragmentShader: CORONA_FRAGMENT_SHADER,
    uniforms: coronaUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
  });

  const coronaMesh = new THREE.Mesh(coronaGeometry, coronaMaterial);
  coronaMesh.name = 'MainOrbCorona';

  pivot.add(mesh, coronaMesh);

  let currentSolarProgress = 0;
  let currentStandMix = 0;

  const syncCoronaVisibility = (): void => {
    coronaMesh.visible = currentSolarProgress < 0.88 || currentStandMix > 0.02;
  };

  const setSolarProgress = (progress: number): void => {
    currentSolarProgress = Math.min(Math.max(progress, 0), 1);
    orbUniforms.uSolarProgress.value = currentSolarProgress;
    coronaUniforms.uSolarProgress.value = currentSolarProgress;
    syncCoronaVisibility();
  };

  const setStandMix = (mix: number): void => {
    currentStandMix = Math.min(Math.max(mix, 0), 1);
    orbUniforms.uStandMix.value = currentStandMix;
    coronaUniforms.uStandMix.value = currentStandMix;
    syncCoronaVisibility();
  };

  const setHoverEnergy = (energy: number): void => {
    const e = Math.min(Math.max(energy, 0), 1);
    orbUniforms.uHoverEnergy.value = e;
    coronaUniforms.uHoverEnergy.value = e;
  };

  const update = (elapsedTime: number, reducedMotion: boolean): void => {
    orbUniforms.uReducedMotion.value = reducedMotion ? 1 : 0;
    if (!reducedMotion) {
      orbUniforms.uTime.value = elapsedTime;
      coronaUniforms.uTime.value = elapsedTime;
    }
  };

  return {
    pivot,
    mesh,
    setSolarProgress,
    setStandMix,
    setHoverEnergy,
    update,
    dispose: () => {
      geometry.dispose();
      orbMaterial.dispose();
      coronaGeometry.dispose();
      coronaMaterial.dispose();
    },
  };
}
