import * as THREE from 'three';
import {
  ORB_HEIGHT_SEGMENTS,
  ORB_RADIUS,
  ORB_SURFACE_HEX,
  ORB_WIDTH_SEGMENTS,
} from './constants';

export interface MainOrbResources {
  mesh: THREE.Mesh;
  dispose: () => void;
}

/**
 * Crée la sphère centrale noire avec un matériau physique satiné
 * réagissant subtilement aux reflets directionnels et de contour.
 */
export function createMainOrb(): MainOrbResources {
  const geometry = new THREE.SphereGeometry(
    ORB_RADIUS,
    ORB_WIDTH_SEGMENTS,
    ORB_HEIGHT_SEGMENTS,
  );

  const material = new THREE.MeshPhysicalMaterial({
    color: ORB_SURFACE_HEX,
    metalness: 0.42,
    roughness: 0.34,
    clearcoat: 0.38,
    clearcoatRoughness: 0.26,
    reflectivity: 0.65,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'MainOrb';

  return {
    mesh,
    dispose: () => {
      geometry.dispose();
      material.dispose();
    },
  };
}
