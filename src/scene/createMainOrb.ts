import * as THREE from 'three';
import {
  ORB_HEIGHT_SEGMENTS,
  ORB_RADIUS,
  ORB_SURFACE_HEX,
  ORB_WIDTH_SEGMENTS,
  SOLAR_ORB_EMISSIVE_HEX,
  SOLAR_ORB_SURFACE_HEX,
} from './constants';

export interface MainOrbResources {
  pivot: THREE.Group;
  mesh: THREE.Mesh;
  setSolarProgress: (progress: number) => void;
  dispose: () => void;
}

/**
 * Génère une micro-texture procédurale discrète (grain d'obsidienne)
 * permettant de percevoir nettement la rotation manuelle de la sphère
 * tout en conservant un rendu satiné minimaliste.
 */
function createObsidianGrainTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');

  if (context) {
    context.fillStyle = '#808080';
    context.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 2) {
      for (let x = 0; x < size; x += 2) {
        const wave =
          Math.sin(x * 0.14 + y * 0.09) * 0.5 +
          Math.cos(x * 0.07 - y * 0.17) * 0.5;
        const hash = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
        const grain = hash - Math.floor(hash);
        const shade = Math.round(112 + wave * 24 + grain * 26);
        context.fillStyle = `rgb(${String(shade)}, ${String(shade)}, ${String(shade)})`;
        context.fillRect(x, y, 2, 2);
      }
    }

    context.strokeStyle = 'rgba(220, 226, 238, 0.08)';
    context.lineWidth = 1;
    for (let i = 1; i < 6; i += 1) {
      const xPos = Math.round((size / 6) * i);
      context.beginPath();
      context.moveTo(xPos, 0);
      context.lineTo(xPos, size);
      context.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 1);
  texture.needsUpdate = true;

  return texture;
}

/**
 * Crée la sphère centrale dans un groupe pivot et expose `setSolarProgress`
 * pour interpoler harmonieusement son matériau de l'obsidienne sombre
 * vers une lumière jaune solaire douce.
 */
export function createMainOrb(): MainOrbResources {
  const pivot = new THREE.Group();
  pivot.name = 'MainOrbPivot';

  const geometry = new THREE.SphereGeometry(
    ORB_RADIUS,
    ORB_WIDTH_SEGMENTS,
    ORB_HEIGHT_SEGMENTS,
  );

  const grainTexture = createObsidianGrainTexture();

  const darkColor = new THREE.Color(ORB_SURFACE_HEX);
  const solarColor = new THREE.Color(SOLAR_ORB_SURFACE_HEX);
  const darkEmissive = new THREE.Color(0x000000);
  const solarEmissive = new THREE.Color(SOLAR_ORB_EMISSIVE_HEX);

  const material = new THREE.MeshPhysicalMaterial({
    color: ORB_SURFACE_HEX,
    emissive: 0x000000,
    emissiveIntensity: 0,
    metalness: 0.46,
    roughness: 0.36,
    roughnessMap: grainTexture,
    bumpMap: grainTexture,
    bumpScale: 0.008,
    clearcoat: 0.42,
    clearcoatRoughness: 0.24,
    reflectivity: 0.68,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'MainOrb';
  pivot.add(mesh);

  const setSolarProgress = (progress: number): void => {
    const t = Math.min(Math.max(progress, 0), 1);
    material.color.copy(darkColor).lerp(solarColor, t);
    material.emissive.copy(darkEmissive).lerp(solarEmissive, t);
    material.emissiveIntensity = t * 0.58;
    material.metalness = 0.46 - t * 0.34;
    material.roughness = 0.36 - t * 0.08;
    material.clearcoat = 0.42 + t * 0.16;
    material.bumpScale = 0.008 * (1 - t * 0.55);
  };

  return {
    pivot,
    mesh,
    setSolarProgress,
    dispose: () => {
      geometry.dispose();
      grainTexture.dispose();
      material.dispose();
    },
  };
}
