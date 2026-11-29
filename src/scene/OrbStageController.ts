import gsap from 'gsap';
import * as THREE from 'three';
import {
  CAMERA_BASE_DISTANCE,
  CAMERA_FAR,
  CAMERA_FOV,
  CAMERA_NEAR,
  DARK_BACKGROUND_HEX,
  DOUBLE_TAP_MAX_DELAY_MS,
  DOUBLE_TAP_MAX_DISTANCE_PX,
  DRAG_CLICK_THRESHOLD_PX,
  MAX_PIXEL_RATIO,
  ORB_AMBIENT_ROTATION_X,
  ORB_AMBIENT_ROTATION_Y,
  ORB_DRAG_SENSITIVITY,
  ORB_FLOAT_AMPLITUDE,
  ORB_FLOAT_SPEED,
  ORB_INERTIA_DAMPING,
  ORB_TILT_MAX_RAD,
} from './constants';
import { createElectricAura } from './createElectricAura';
import { createMainOrb } from './createMainOrb';
import { createSatelliteOrbs } from './createSatelliteOrbs';
import { createSceneLighting } from './createSceneLighting';

export interface OrbStageController {
  resize: () => void;
  render: () => void;
  dispose: () => void;
}

const WORLD_AXIS_X = new THREE.Vector3(1, 0, 0);
const WORLD_AXIS_Y = new THREE.Vector3(0, 1, 0);

/**
 * Initialise et anime la scène WebGL jusqu'à la Phase 3 :
 * sphère centrale vivante, rotation libre avec inertie, aura électrique
 * au survol et déploiement/rétraction en cascade des 9 sphères symboliques.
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
  const electricAura = createElectricAura();
  mainOrb.pivot.add(electricAura.group);

  // Halo subtil frontal activé par GSAP lors du survol de la sphère centrale
  const hoverLight = new THREE.PointLight(0x93c5fd, 0, 8, 2);
  hoverLight.position.set(0, 0.35, 2.25);
  mainOrb.pivot.add(hoverLight);

  let isDisposed = false;

  const render = (): void => {
    if (isDisposed) {
      return;
    }
    renderer.render(scene, camera);
  };

  const satelliteOrbs = createSatelliteOrbs(() => {
    render();
  });

  scene.add(lighting.group, mainOrb.pivot, satelliteOrbs.group);

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2(0, 0);
  const reducedMotionQuery = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  );

  let isOrbHovered = false;
  let isDragging = false;
  let activePointerId: number | null = null;
  let downPointerX = 0;
  let downPointerY = 0;
  let maxDragDistance = 0;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let lastOrbTapTime = 0;
  let lastOrbTapX = 0;
  let lastOrbTapY = 0;
  let targetTiltX = 0;
  let targetTiltY = 0;
  let velocityYaw = 0;
  let velocityPitch = 0;
  let elapsedTime = 0;
  let lastTimestamp = performance.now();
  let animationFrameId: number | null = null;

  const updatePointerNdc = (clientX: number, clientY: number): void => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return;
    }
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  };

  const findClosestHit = (): THREE.Intersection | null => {
    raycaster.setFromCamera(pointerNdc, camera);
    const targets: THREE.Object3D[] =
      satelliteOrbs.getState() === 'deployed'
        ? [mainOrb.mesh, ...satelliteOrbs.hitMeshes]
        : [mainOrb.mesh];

    const hits = raycaster.intersectObjects(targets, false);
    return hits[0] ?? null;
  };

  const syncCursorAndHover = (): void => {
    const orbActive = isOrbHovered || isDragging;
    electricAura.setActive(orbActive);

    gsap.to(hoverLight, {
      intensity: orbActive ? 2.4 : 0,
      duration: orbActive ? 0.45 : 0.7,
      ease: 'power2.out',
      overwrite: 'auto',
    });

    if (isDragging) {
      canvas.style.cursor = 'grabbing';
    } else if (isOrbHovered) {
      canvas.style.cursor = 'grab';
    } else if (satelliteOrbs.getHoveredDefinition() !== null) {
      canvas.style.cursor = 'pointer';
    } else {
      canvas.style.cursor = 'default';
    }
  };

  const triggerOrbToggle = (): void => {
    const reducedMotion = reducedMotionQuery.matches;
    satelliteOrbs.toggle(reducedMotion);

    if (!reducedMotion) {
      gsap.killTweensOf(mainOrb.mesh.scale);
      gsap.fromTo(
        mainOrb.mesh.scale,
        { x: 1, y: 1, z: 1 },
        {
          x: 1.055,
          y: 1.055,
          z: 1.055,
          duration: 0.18,
          yoyo: true,
          repeat: 1,
          ease: 'power2.out',
        },
      );
    }

    syncCursorAndHover();
  };

  const updateHoverTargets = (): void => {
    const hit = findClosestHit();
    if (!hit) {
      isOrbHovered = false;
      satelliteOrbs.setHoveredMesh(null);
      syncCursorAndHover();
      return;
    }

    if (hit.object === mainOrb.mesh) {
      isOrbHovered = true;
      satelliteOrbs.setHoveredMesh(null);
    } else {
      isOrbHovered = false;
      satelliteOrbs.setHoveredMesh(hit.object);
    }

    syncCursorAndHover();
  };

  const handlePointerMove = (event: PointerEvent): void => {
    if (isDisposed) {
      return;
    }

    updatePointerNdc(event.clientX, event.clientY);

    if (event.pointerType === 'mouse' && !reducedMotionQuery.matches) {
      targetTiltY = pointerNdc.x * ORB_TILT_MAX_RAD;
      targetTiltX = -pointerNdc.y * ORB_TILT_MAX_RAD;
    }

    if (isDragging && event.pointerId === activePointerId) {
      const dx = event.clientX - lastPointerX;
      const dy = event.clientY - lastPointerY;
      lastPointerX = event.clientX;
      lastPointerY = event.clientY;

      const totalDist = Math.hypot(
        event.clientX - downPointerX,
        event.clientY - downPointerY,
      );
      if (totalDist > maxDragDistance) {
        maxDragDistance = totalDist;
      }

      const deltaYaw = dx * ORB_DRAG_SENSITIVITY;
      const deltaPitch = dy * ORB_DRAG_SENSITIVITY;

      mainOrb.mesh.rotateOnWorldAxis(WORLD_AXIS_Y, deltaYaw);
      mainOrb.mesh.rotateOnWorldAxis(WORLD_AXIS_X, deltaPitch);

      // Lissage de la vitesse pour une inertie naturelle au relâchement
      velocityYaw = velocityYaw * 0.35 + deltaYaw * 60 * 0.65;
      velocityPitch = velocityPitch * 0.35 + deltaPitch * 60 * 0.65;
      return;
    }

    updateHoverTargets();
  };

  const handlePointerDown = (event: PointerEvent): void => {
    if (isDisposed || (event.pointerType === 'mouse' && event.button !== 0)) {
      return;
    }

    updatePointerNdc(event.clientX, event.clientY);
    const hit = findClosestHit();
    if (hit?.object !== mainOrb.mesh) {
      return;
    }

    isOrbHovered = true;
    satelliteOrbs.setHoveredMesh(null);
    isDragging = true;
    activePointerId = event.pointerId;
    downPointerX = event.clientX;
    downPointerY = event.clientY;
    maxDragDistance = 0;
    lastPointerX = event.clientX;
    lastPointerY = event.clientY;
    velocityYaw = 0;
    velocityPitch = 0;

    canvas.setPointerCapture(event.pointerId);
    syncCursorAndHover();
  };

  const stopDragging = (event: PointerEvent): void => {
    if (!isDragging || event.pointerId !== activePointerId) {
      return;
    }

    const wasCleanTap =
      event.type === 'pointerup' && maxDragDistance < DRAG_CLICK_THRESHOLD_PX;

    isDragging = false;
    activePointerId = null;
    if (canvas.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }

    if (wasCleanTap) {
      const now = performance.now();
      const tapDistance = Math.hypot(
        event.clientX - lastOrbTapX,
        event.clientY - lastOrbTapY,
      );

      if (
        now - lastOrbTapTime <= DOUBLE_TAP_MAX_DELAY_MS &&
        tapDistance <= DOUBLE_TAP_MAX_DISTANCE_PX
      ) {
        lastOrbTapTime = 0;
        triggerOrbToggle();
      } else {
        lastOrbTapTime = now;
        lastOrbTapX = event.clientX;
        lastOrbTapY = event.clientY;
      }
    }

    updatePointerNdc(event.clientX, event.clientY);
    if (event.pointerType === 'mouse') {
      updateHoverTargets();
    } else {
      isOrbHovered = false;
      satelliteOrbs.setHoveredMesh(null);
      syncCursorAndHover();
    }
  };

  const handlePointerLeave = (): void => {
    targetTiltX = 0;
    targetTiltY = 0;
    if (!isDragging) {
      isOrbHovered = false;
      satelliteOrbs.setHoveredMesh(null);
      syncCursorAndHover();
    }
  };

  const stepFrame = (now: number): void => {
    if (isDisposed) {
      return;
    }

    const rawDelta = (now - lastTimestamp) / 1000;
    lastTimestamp = now;
    const deltaTime = Math.min(Math.max(rawDelta, 0), 0.05);
    const reducedMotion = reducedMotionQuery.matches;

    if (!reducedMotion) {
      elapsedTime += deltaTime;
      mainOrb.pivot.position.y =
        Math.sin(elapsedTime * ORB_FLOAT_SPEED) * ORB_FLOAT_AMPLITUDE;

      const tiltDamping = 1 - Math.exp(-5.5 * deltaTime);
      mainOrb.pivot.rotation.x +=
        (targetTiltX - mainOrb.pivot.rotation.x) * tiltDamping;
      mainOrb.pivot.rotation.y +=
        (targetTiltY - mainOrb.pivot.rotation.y) * tiltDamping;
    } else {
      mainOrb.pivot.position.y = 0;
      mainOrb.pivot.rotation.set(0, 0, 0);
    }

    if (!isDragging) {
      if (Math.abs(velocityYaw) > 0.0005 || Math.abs(velocityPitch) > 0.0005) {
        mainOrb.mesh.rotateOnWorldAxis(WORLD_AXIS_Y, velocityYaw * deltaTime);
        mainOrb.mesh.rotateOnWorldAxis(WORLD_AXIS_X, velocityPitch * deltaTime);

        const decay = Math.exp(-ORB_INERTIA_DAMPING * deltaTime);
        velocityYaw *= decay;
        velocityPitch *= decay;
      } else {
        velocityYaw = 0;
        velocityPitch = 0;
        if (!reducedMotion) {
          mainOrb.mesh.rotateOnWorldAxis(
            WORLD_AXIS_Y,
            ORB_AMBIENT_ROTATION_Y * deltaTime,
          );
          mainOrb.mesh.rotateOnWorldAxis(
            WORLD_AXIS_X,
            ORB_AMBIENT_ROTATION_X * deltaTime,
          );
        }
      }
    }

    electricAura.update(deltaTime, elapsedTime);
    satelliteOrbs.update(elapsedTime, camera.quaternion);
    render();

    animationFrameId = window.requestAnimationFrame(stepFrame);
  };

  const startLoop = (): void => {
    if (isDisposed || animationFrameId !== null) {
      return;
    }
    lastTimestamp = performance.now();
    animationFrameId = window.requestAnimationFrame(stepFrame);
  };

  const stopLoop = (): void => {
    if (animationFrameId !== null) {
      window.cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
  };

  const handleVisibilityChange = (): void => {
    if (document.hidden) {
      stopLoop();
    } else {
      startLoop();
    }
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
    stopLoop();
  };

  const handleContextRestored = (): void => {
    render();
    if (!document.hidden) {
      startLoop();
    }
  };

  canvas.addEventListener('pointermove', handlePointerMove);
  canvas.addEventListener('pointerdown', handlePointerDown);
  canvas.addEventListener('pointerup', stopDragging);
  canvas.addEventListener('pointercancel', stopDragging);
  canvas.addEventListener('pointerleave', handlePointerLeave);
  canvas.addEventListener('webglcontextlost', handleContextLost);
  canvas.addEventListener('webglcontextrestored', handleContextRestored);
  document.addEventListener('visibilitychange', handleVisibilityChange);

  const resizeObserver = new ResizeObserver(() => {
    resize();
  });
  resizeObserver.observe(container);
  window.addEventListener('resize', resize);

  if (!document.hidden) {
    startLoop();
  } else {
    render();
  }

  return {
    resize,
    render,
    dispose: () => {
      if (isDisposed) {
        return;
      }
      isDisposed = true;

      stopLoop();
      gsap.killTweensOf([hoverLight, mainOrb.mesh.scale]);

      resizeObserver.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointerup', stopDragging);
      canvas.removeEventListener('pointercancel', stopDragging);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);

      scene.remove(lighting.group, mainOrb.pivot, satelliteOrbs.group);
      hoverLight.dispose();
      electricAura.dispose();
      satelliteOrbs.dispose();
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
 * la sphère centrale et les 9 satellites restent confortablement cadrés.
 */
function computeCameraDistance(aspect: number): number {
  if (aspect >= 1) {
    return CAMERA_BASE_DISTANCE;
  }
  return CAMERA_BASE_DISTANCE / Math.max(aspect, 0.48);
}
