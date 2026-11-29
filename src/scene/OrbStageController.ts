import * as THREE from 'three';
import {
  CAMERA_BASE_DISTANCE,
  CAMERA_FAR,
  CAMERA_FOV,
  CAMERA_NEAR,
  DARK_BACKGROUND_HEX,
  MAX_PIXEL_RATIO,
} from './constants';
import { createMainOrb } from './createMainOrb';
import { createSceneLighting } from './createSceneLighting';

export interface OrbStageController {
  resize: () => void;
  render: () => void;
  dispose: () => void;
}

/**
 * Initialise et gère la scène WebGL statique de la Phase 1 :
 * renderer plein écran, caméra perspective, éclairage et sphère centrale noire.
 */
export function createOrbStage(container: HTMLElement): OrbStageController {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(DARK_BACKGROUND_HEX);

  const width = Math.max(container.clientWidth, 1);
  const height = Math.max(container.clientHeight, 1);

  const camera = new THREE.PerspectiveCamera(
    CAMERA_FOV,
    width / height,
    CAMERA_NEAR,
    CAMERA_FAR,
  );
  camera.position.set(0, 0, computeCameraDistance(width / height));
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
  renderer.setSize(width, height, false);

  const canvas = renderer.domElement;
  canvas.className = 'orb-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  container.appendChild(canvas);

  const lighting = createSceneLighting();
  const mainOrb = createMainOrb();
  scene.add(lighting.group, mainOrb.mesh);

  let isDisposed = false;

  const render = (): void => {
    if (isDisposed) {
      return;
    }
    renderer.render(scene, camera);
  };

  const resize = (): void => {
    if (isDisposed) {
      return;
    }
    const nextWidth = Math.max(container.clientWidth, 1);
    const nextHeight = Math.max(container.clientHeight, 1);
    const aspect = nextWidth / nextHeight;

    camera.aspect = aspect;
    camera.position.z = computeCameraDistance(aspect);
    camera.updateProjectionMatrix();

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
    renderer.setSize(nextWidth, nextHeight, false);
    render();
  };

  const handleContextLost = (event: Event): void => {
    event.preventDefault();
  };

  const handleContextRestored = (): void => {
    render();
  };

  canvas.addEventListener('webglcontextlost', handleContextLost);
  canvas.addEventListener('webglcontextrestored', handleContextRestored);

  const resizeObserver = new ResizeObserver(() => {
    resize();
  });
  resizeObserver.observe(container);
  window.addEventListener('resize', resize);

  render();

  return {
    resize,
    render,
    dispose: () => {
      if (isDisposed) {
        return;
      }
      isDisposed = true;

      resizeObserver.disconnect();
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);

      scene.remove(lighting.group, mainOrb.mesh);
      mainOrb.dispose();
      lighting.dispose();
      renderer.dispose();

      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    },
  };
}

/**
 * Ajuste légèrement le recul caméra sur les ratios verticaux afin que
 * la sphère reste confortablement cadrée sans rogner les bords.
 */
function computeCameraDistance(aspect: number): number {
  if (aspect >= 1) {
    return CAMERA_BASE_DISTANCE;
  }
  return CAMERA_BASE_DISTANCE / Math.max(aspect, 0.58);
}
