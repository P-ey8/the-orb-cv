import * as THREE from 'three';
import {
  ORB_HEIGHT_SEGMENTS,
  ORB_RADIUS,
  ORB_SURFACE_HEX,
  ORB_WIDTH_SEGMENTS,
} from './constants';

export interface MainOrbResources {
  pivot: THREE.Group;
  mesh: THREE.Mesh;
  dispose: () => void;
}

/**
 * Génère une micro-texture procédurale discrète (grain d'obsidienne)
 * permettant de percevoir nettement la rotation manuelle de la sphère
 * tout en conservant un rendu noir satiné minimaliste.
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

    // Trame déterministe douce pour éviter tout bruit aléatoire agressif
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

    // Fines lignes méridiennes quasi imperceptibles guidant la perception du drag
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
 * Crée la sphère centrale noire dans un groupe pivot (flottement + inclinaison)
 * afin de séparer le mouvement organique de la rotation utilisateur.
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

  const material = new THREE.MeshPhysicalMaterial({
    color: ORB_SURFACE_HEX,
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

  return {
    pivot,
    mesh,
    dispose: () => {
      geometry.dispose();
      grainTexture.dispose();
      material.dispose();
    },
  };
}
