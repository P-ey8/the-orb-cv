import * as THREE from 'three';

export interface SceneLightingResources {
  group: THREE.Group;
  setSolarProgress: (progress: number) => void;
  dispose: () => void;
}

/**
 * Met en place un éclairage minimaliste capable d'évoluer en fondu continu
 * entre l'atmosphère sombre contrastée et la douceur solaire de l'univers clair.
 */
export function createSceneLighting(): SceneLightingResources {
  const group = new THREE.Group();
  group.name = 'SceneLighting';

  const darkAmbient = new THREE.Color(0xd9d6ce);
  const lightAmbient = new THREE.Color(0xfff7e2);

  const darkSky = new THREE.Color(0xeef2f7);
  const lightSky = new THREE.Color(0xfff9eb);
  const darkGround = new THREE.Color(0x161618);
  const lightGround = new THREE.Color(0xe8dec9);

  const darkKey = new THREE.Color(0xf6f2e8);
  const lightKey = new THREE.Color(0xffe9b5);

  const darkRim = new THREE.Color(0xb8d0f5);
  const lightRim = new THREE.Color(0xf4cf73);

  const ambientLight = new THREE.AmbientLight(darkAmbient.getHex(), 0.45);
  const hemisphereLight = new THREE.HemisphereLight(
    darkSky.getHex(),
    darkGround.getHex(),
    0.6,
  );

  const keyLight = new THREE.DirectionalLight(darkKey.getHex(), 2.2);
  keyLight.position.set(3.4, 3.8, 4.2);

  const rimLight = new THREE.PointLight(darkRim.getHex(), 5.5, 14, 1.8);
  rimLight.position.set(-3.2, -1.6, -2.4);

  const fillLight = new THREE.PointLight(0xe9e2d0, 1.6, 12, 2);
  fillLight.position.set(-2.6, 1.8, 3.2);

  group.add(ambientLight, hemisphereLight, keyLight, rimLight, fillLight);

  const setSolarProgress = (progress: number): void => {
    const t = Math.min(Math.max(progress, 0), 1);

    ambientLight.color.copy(darkAmbient).lerp(lightAmbient, t);
    ambientLight.intensity = 0.45 + t * 0.85;

    hemisphereLight.color.copy(darkSky).lerp(lightSky, t);
    hemisphereLight.groundColor.copy(darkGround).lerp(lightGround, t);
    hemisphereLight.intensity = 0.6 + t * 0.55;

    keyLight.color.copy(darkKey).lerp(lightKey, t);
    keyLight.intensity = 2.2 - t * 0.45;

    rimLight.color.copy(darkRim).lerp(lightRim, t);
    rimLight.intensity = 5.5 - t * 2.1;

    fillLight.intensity = 1.6 + t * 0.8;
  };

  return {
    group,
    setSolarProgress,
    dispose: () => {
      ambientLight.dispose();
      hemisphereLight.dispose();
      keyLight.dispose();
      rimLight.dispose();
      fillLight.dispose();
    },
  };
}
