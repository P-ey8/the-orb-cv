import * as THREE from 'three';

export interface SceneLightingResources {
  group: THREE.Group;
  dispose: () => void;
}

/**
 * Met en place un éclairage minimaliste et contrasté permettant de sculpter
 * la sphère noire sur le fond anthracite #1B1B1B sans dureté excessive.
 */
export function createSceneLighting(): SceneLightingResources {
  const group = new THREE.Group();
  group.name = 'SceneLighting';

  const ambientLight = new THREE.AmbientLight(0xd9d6ce, 0.45);

  const hemisphereLight = new THREE.HemisphereLight(0xeef2f7, 0x161618, 0.6);

  const keyLight = new THREE.DirectionalLight(0xf6f2e8, 2.2);
  keyLight.position.set(3.4, 3.8, 4.2);

  const rimLight = new THREE.PointLight(0xb8d0f5, 5.5, 14, 1.8);
  rimLight.position.set(-3.2, -1.6, -2.4);

  const fillLight = new THREE.PointLight(0xe9e2d0, 1.6, 12, 2);
  fillLight.position.set(-2.6, 1.8, 3.2);

  group.add(ambientLight, hemisphereLight, keyLight, rimLight, fillLight);

  return {
    group,
    dispose: () => {
      ambientLight.dispose();
      hemisphereLight.dispose();
      keyLight.dispose();
      rimLight.dispose();
      fillLight.dispose();
    },
  };
}
