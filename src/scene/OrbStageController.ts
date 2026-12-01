import gsap from 'gsap';
import * as THREE from 'three';
import type {
  JojoSymbolDefinition,
  PuzzleProgressSnapshot,
  SatelliteOrbitState,
  SymbolOrder,
  UniverseState,
  UnlockMode,
  UnlockedTheme,
} from '../types/orb';
import {
  CAMERA_BASE_DISTANCE,
  CAMERA_FAR,
  CAMERA_FOV,
  CAMERA_FOV_MOBILE,
  CAMERA_FOV_TABLET,
  CAMERA_NEAR,
  DARK_BACKGROUND_HEX,
  DARK_FOG_DENSITY,
  DARK_FOG_HEX,
  DOUBLE_TAP_MAX_DELAY_MS,
  DOUBLE_TAP_MAX_DISTANCE_PX,
  DRAG_CLICK_THRESHOLD_PX,
  LIGHT_BACKGROUND_HEX,
  ORB_AMBIENT_ROTATION_X,
  ORB_AMBIENT_ROTATION_Y,
  ORB_DRAG_SENSITIVITY,
  ORB_FLOAT_AMPLITUDE,
  ORB_FLOAT_SPEED,
  ORB_INERTIA_DAMPING,
  ORB_TILT_MAX_RAD,
  STAND_BACKGROUND_HEX,
  STAND_FOG_HEX,
  TOUCH_DOUBLE_TAP_MAX_DELAY_MS,
  TOUCH_DOUBLE_TAP_MAX_DISTANCE_PX,
  TOUCH_DRAG_CLICK_THRESHOLD_PX,
  TOUCH_DRAG_SENSITIVITY,
} from './constants';
import { createDarkAtmosphere } from './createDarkAtmosphere';
import { createElectricAura } from './createElectricAura';
import { createMainOrb } from './createMainOrb';
import { createPuzzleBeams } from './createPuzzleBeams';
import { createSatelliteOrbs } from './createSatelliteOrbs';
import { createSceneLighting } from './createSceneLighting';
import { createSolarAtmosphere } from './createSolarAtmosphere';
import { detectScenePerformanceBudget } from './detectPerformanceTier';

export interface OrbStageCallbacks {
  onSnapshotChange?: (snapshot: PuzzleProgressSnapshot) => void;
  onPuzzleSolved?: (mode: UnlockMode) => void;
  onUniverseStateChange?: (state: UniverseState) => void;
}

export interface OrbStageController {
  resize: () => void;
  render: () => void;
  toggleSatellites: () => void;
  triggerDirectUnlock: () => void;
  resetPuzzle: () => void;
  setNavigationFocus: (focused: boolean) => void;
  setUnlockedTheme: (theme: UnlockedTheme) => void;
  returnToDarkUniverse: () => void;
  dispose: () => void;
}

const WORLD_AXIS_X = new THREE.Vector3(1, 0, 0);
const WORLD_AXIS_Y = new THREE.Vector3(0, 1, 0);
const Z_ZERO_PLANE = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);

/**
 * Initialise et anime la scène WebGL jusqu'à la Phase 5 :
 * univers sombre interactif (sphère, aura électrique, 9 symboles JoJo, énigme 1→9)
 * et transition lumineuse apaisante vers l'atmosphère solaire.
 */
export function createOrbStage(
  container: HTMLElement,
  callbacks: OrbStageCallbacks = {},
): OrbStageController {
  const darkBgColor = new THREE.Color(DARK_BACKGROUND_HEX);
  const darkFogColor = new THREE.Color(DARK_FOG_HEX);
  const lightBgColor = new THREE.Color(LIGHT_BACKGROUND_HEX);
  const standBgColor = new THREE.Color(STAND_BACKGROUND_HEX);
  const standFogColor = new THREE.Color(STAND_FOG_HEX);
  const unlockedBgColor = new THREE.Color(LIGHT_BACKGROUND_HEX);
  const unlockedFogColor = new THREE.Color(LIGHT_BACKGROUND_HEX);
  const workingBgColor = new THREE.Color(DARK_BACKGROUND_HEX);

  const scene = new THREE.Scene();
  scene.background = workingBgColor;
  const sceneFog = new THREE.FogExp2(DARK_FOG_HEX, DARK_FOG_DENSITY);
  scene.fog = sceneFog;

  const width = Math.max(container.clientWidth, 1);
  const height = Math.max(container.clientHeight, 1);
  const initialMetrics = computeViewportMetrics(width, height);

  const camera = new THREE.PerspectiveCamera(
    initialMetrics.fov,
    width / height,
    CAMERA_NEAR,
    CAMERA_FAR,
  );
  camera.position.set(0, 0, initialMetrics.distance);
  camera.lookAt(0, 0, 0);

  const perfBudget = detectScenePerformanceBudget();

  const renderer = new THREE.WebGLRenderer({
    antialias: perfBudget.antialias,
    alpha: false,
    powerPreference:
      perfBudget.tier === 'low' ? 'low-power' : 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, perfBudget.maxPixelRatio),
  );
  renderer.setSize(width, height, false);

  const canvas = renderer.domElement;
  canvas.className = 'orb-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  container.appendChild(canvas);

  const lighting = createSceneLighting();
  const mainOrb = createMainOrb({
    widthSegments: perfBudget.orbWidthSegments,
    heightSegments: perfBudget.orbHeightSegments,
    coronaSegments: perfBudget.coronaSegments,
  });
  const electricAura = createElectricAura({
    particleCount: perfBudget.electricParticleCount,
    arcCount: perfBudget.electricArcCount,
  });
  mainOrb.pivot.add(electricAura.group);

  const hoverLight = new THREE.PointLight(0xc084fc, 0, 8, 2);
  hoverLight.position.set(0, 0.35, 2.25);
  mainOrb.pivot.add(hoverLight);

  const puzzleBeams = createPuzzleBeams();
  const darkAtmosphere = createDarkAtmosphere({
    dustCount: perfBudget.darkDustCount,
    enableMidMist: perfBudget.enableMidMist,
  });
  darkAtmosphere.resize(camera);
  const solarAtmosphere = createSolarAtmosphere({
    particleCount: perfBudget.solarParticleCount,
  });

  let isDisposed = false;
  let validatedCount = 0;
  let errorCount = 0;
  let isPuzzleSolved = false;
  let isNavigationFocused = false;
  let universeState: UniverseState = 'dark';
  let currentHoveredSymbol: JojoSymbolDefinition | null = null;
  let currentOrbitState: SatelliteOrbitState = 'hidden';
  let transitionTimeline: gsap.core.Timeline | null = null;
  const solarTransition = { value: 0 };
  const standMix = { value: 0 };
  const pivotOffset = { x: 0, y: 0, scale: 1 };

  const emitSnapshot = (): void => {
    if (isDisposed) {
      return;
    }
    callbacks.onSnapshotChange?.({
      orbitState: currentOrbitState,
      validatedCount,
      errorCount,
      hoveredSymbol: currentHoveredSymbol,
      solved: isPuzzleSolved,
    });
  };

  const setUniverseState = (next: UniverseState): void => {
    if (universeState === next) {
      return;
    }
    universeState = next;
    callbacks.onUniverseStateChange?.(next);
  };

  const applySolarProgress = (progress: number): void => {
    const sm = standMix.value;
    unlockedBgColor.copy(lightBgColor).lerp(standBgColor, sm);
    unlockedFogColor.copy(lightBgColor).lerp(standFogColor, sm);

    workingBgColor.copy(darkBgColor).lerp(unlockedBgColor, progress);
    sceneFog.color.copy(darkFogColor).lerp(unlockedFogColor, progress);
    sceneFog.density = DARK_FOG_DENSITY * (1 - progress * (0.72 - sm * 0.25));

    darkAtmosphere.setSolarProgress(progress);
    mainOrb.setSolarProgress(progress);
    mainOrb.setStandMix(sm);
    solarAtmosphere.setStandMix(sm);
    lighting.setSolarProgress(progress * (1 - sm * 0.35));
  };

  const render = (): void => {
    if (isDisposed) {
      return;
    }
    renderer.render(scene, camera);
  };

  const satelliteOrbs = createSatelliteOrbs(
    () => {
      render();
    },
    (nextState) => {
      currentOrbitState = nextState;
      emitSnapshot();
    },
  );
  satelliteOrbs.setResponsiveLayout(
    initialMetrics.orbitScaleX,
    initialMetrics.orbitScaleY,
    initialMetrics.medallionScale,
  );

  scene.add(
    lighting.group,
    darkAtmosphere.group,
    solarAtmosphere.group,
    mainOrb.pivot,
    satelliteOrbs.group,
    puzzleBeams.group,
  );

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2(0, 0);
  const pointerWorld = new THREE.Vector3();
  const previewOrigin = new THREE.Vector3();
  const previewTarget = new THREE.Vector3();
  const reducedMotionQuery = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  );

  let isOrbHovered = false;
  let isOrbDragging = false;
  let isLinkingDrag = false;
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
  let hasPointerInCanvas = false;

  const updatePointerNdc = (clientX: number, clientY: number): void => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return;
    }
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    hasPointerInCanvas = true;
  };

  const findClosestHit = (): THREE.Intersection | null => {
    raycaster.setFromCamera(pointerNdc, camera);
    const targets: THREE.Object3D[] =
      universeState === 'dark' &&
      !isPuzzleSolved &&
      satelliteOrbs.getState() === 'deployed'
        ? [mainOrb.mesh, ...satelliteOrbs.hitMeshes]
        : [mainOrb.mesh];

    const hits = raycaster.intersectObjects(targets, false);
    return hits[0] ?? null;
  };

  const syncCursorAndHover = (): void => {
    const inDarkInteractive = universeState === 'dark' && !isPuzzleSolved;
    const orbActive = inDarkInteractive && (isOrbHovered || isOrbDragging);
    electricAura.setActive(orbActive);

    if (universeState === 'dark') {
      gsap.to(hoverLight, {
        intensity: isPuzzleSolved ? 3.8 : orbActive ? 2.4 : 0,
        duration: isPuzzleSolved ? 0.5 : orbActive ? 0.45 : 0.7,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }

    if (isOrbDragging) {
      canvas.style.cursor = 'grabbing';
    } else if (isLinkingDrag) {
      canvas.style.cursor = 'crosshair';
    } else if (isOrbHovered) {
      canvas.style.cursor = 'grab';
    } else if (
      inDarkInteractive &&
      satelliteOrbs.getHoveredDefinition() !== null
    ) {
      canvas.style.cursor = 'pointer';
    } else {
      canvas.style.cursor = 'default';
    }
  };

  const syncHoveredSymbolState = (next: JojoSymbolDefinition | null): void => {
    if (next?.id === currentHoveredSymbol?.id) {
      return;
    }
    currentHoveredSymbol = next;
    emitSnapshot();
  };

  /**
   * Scénario A — Résolution complète des 9 symboles (Transition spectaculaire) :
   * convergence énergétique des 9 faisceaux → contraction & surcharge d'arcs →
   * onde de choc lumineuse / flash solaire doux → univers lumineux et menu.
   */
  const triggerSpectacularUnlock = (): void => {
    const reducedMotion = reducedMotionQuery.matches;
    isPuzzleSolved = true;
    isLinkingDrag = false;
    standMix.value = 1;
    puzzleBeams.setPreview(null, null);
    setUniverseState('transitioning');

    transitionTimeline?.kill();
    const timeline = gsap.timeline({
      onComplete: () => {
        setUniverseState('light');
      },
    });
    transitionTimeline = timeline;

    if (reducedMotion) {
      puzzleBeams.clearBeams(true);
      if (satelliteOrbs.getState() !== 'hidden') {
        satelliteOrbs.retract(true);
      }
      electricAura.setActive(false);
      timeline.to(solarTransition, {
        value: 1,
        duration: 0.3,
        ease: 'power2.out',
        onUpdate: () => {
          applySolarProgress(solarTransition.value);
        },
      });
      timeline.call(
        () => {
          solarAtmosphere.setActive(true, true);
        },
        [],
        0.1,
      );
      emitSnapshot();
      callbacks.onPuzzleSolved?.('puzzle');
      return;
    }

    // Étape 1 : Convergence énergétique des 9 faisceaux vers la sphère centrale
    satelliteOrbs.pulseCompletion();
    puzzleBeams.triggerConvergence(
      (order, target) => satelliteOrbs.getPositionByOrder(order, target),
      false,
    );
    electricAura.setOvercharge(1.85);
    electricAura.setActive(true);
    hoverLight.color.setHex(0xf472b6);
    gsap.to(hoverLight, {
      intensity: 4.8,
      duration: 0.45,
      ease: 'power2.in',
      overwrite: 'auto',
    });

    // Étape 2 : Aspiration des médaillons et contraction rapide de la sphère
    timeline.call(
      () => {
        puzzleBeams.clearBeams(true);
        if (satelliteOrbs.getState() !== 'hidden') {
          satelliteOrbs.retract(false);
        }
      },
      [],
      0.42,
    );

    timeline.to(
      mainOrb.mesh.scale,
      {
        x: 0.8,
        y: 0.8,
        z: 0.8,
        duration: 0.5,
        ease: 'power2.in',
      },
      0.44,
    );

    // Étape 3 : Onde de choc lumineuse, flash solaire doux et dissipation de la brume
    timeline.call(
      () => {
        electricAura.setOvercharge(1);
        electricAura.setActive(false);
        puzzleBeams.triggerSolarShockwave(false);
        gsap.to(hoverLight, {
          intensity: 0,
          duration: 0.65,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      },
      [],
      0.96,
    );

    timeline.to(
      mainOrb.mesh.scale,
      {
        x: 1.13,
        y: 1.13,
        z: 1.13,
        duration: 0.24,
        ease: 'power2.out',
      },
      0.96,
    );

    timeline.to(
      mainOrb.mesh.scale,
      {
        x: 1,
        y: 1,
        z: 1,
        duration: 0.58,
        ease: 'power2.out',
      },
      1.2,
    );

    timeline.to(
      solarTransition,
      {
        value: 1,
        duration: 1.32,
        ease: 'power2.out',
        onUpdate: () => {
          applySolarProgress(solarTransition.value);
        },
      },
      0.98,
    );

    timeline.call(
      () => {
        solarAtmosphere.setActive(true, false);
      },
      [],
      1.18,
    );

    emitSnapshot();
    callbacks.onPuzzleSolved?.('puzzle');
  };

  /**
   * Scénario B — Clic sur le bouton sphère lumineuse (Transition directe et sobre) :
   * fondu enchaîné rapide et fluide (~0.7s) avec légère illumination sans onde de choc.
   */
  const triggerSoberDirectUnlock = (): void => {
    const reducedMotion = reducedMotionQuery.matches;
    isPuzzleSolved = true;
    isLinkingDrag = false;
    standMix.value = 0;
    puzzleBeams.setPreview(null, null);
    puzzleBeams.clearBeams(true);
    electricAura.setOvercharge(1);
    electricAura.setActive(false);
    setUniverseState('transitioning');

    if (satelliteOrbs.getState() !== 'hidden') {
      satelliteOrbs.retract(true);
    }

    gsap.to(hoverLight, {
      intensity: 0,
      duration: 0.35,
      ease: 'power2.out',
      overwrite: 'auto',
    });

    transitionTimeline?.kill();
    const timeline = gsap.timeline({
      onComplete: () => {
        setUniverseState('light');
      },
    });
    transitionTimeline = timeline;

    if (!reducedMotion) {
      timeline.to(
        mainOrb.mesh.scale,
        {
          x: 1.035,
          y: 1.035,
          z: 1.035,
          duration: 0.32,
          yoyo: true,
          repeat: 1,
          ease: 'sine.inOut',
        },
        0,
      );
    }

    timeline.to(
      solarTransition,
      {
        value: 1,
        duration: reducedMotion ? 0.25 : 0.72,
        ease: 'power2.inOut',
        onUpdate: () => {
          applySolarProgress(solarTransition.value);
        },
      },
      0,
    );

    timeline.call(
      () => {
        solarAtmosphere.setActive(true, reducedMotion);
      },
      [],
      reducedMotion ? 0.05 : 0.22,
    );

    emitSnapshot();
    callbacks.onPuzzleSolved?.('direct');
  };

  const handleSequenceError = (wrongOrder: SymbolOrder): void => {
    errorCount += 1;
    isLinkingDrag = false;
    validatedCount = 0;

    puzzleBeams.clearBeams(true);
    satelliteOrbs.setValidatedUpTo(0);
    satelliteOrbs.flashErrorOnOrder(wrongOrder);

    emitSnapshot();
  };

  const advancePuzzleWithSymbol = (satDef: JojoSymbolDefinition): void => {
    if (isPuzzleSolved || satelliteOrbs.getState() !== 'deployed') {
      return;
    }

    const expectedOrder = validatedCount + 1;
    if (satDef.order === expectedOrder) {
      const reducedMotion = reducedMotionQuery.matches;
      if (validatedCount > 0) {
        puzzleBeams.addBeam(validatedCount, satDef.order, reducedMotion);
      }
      validatedCount = satDef.order;
      satelliteOrbs.setValidatedUpTo(validatedCount);

      if (validatedCount === 9) {
        triggerSpectacularUnlock();
      } else {
        emitSnapshot();
      }
      return;
    }

    if (satDef.order > expectedOrder) {
      handleSequenceError(satDef.order);
    }
  };

  const updatePreviewBeam = (): void => {
    if (
      universeState !== 'dark' ||
      isPuzzleSolved ||
      satelliteOrbs.getState() !== 'deployed' ||
      validatedCount <= 0 ||
      validatedCount >= 9 ||
      !hasPointerInCanvas
    ) {
      puzzleBeams.setPreview(null, null);
      return;
    }

    const hasOrigin = satelliteOrbs.getPositionByOrder(
      validatedCount,
      previewOrigin,
    );
    if (!hasOrigin) {
      puzzleBeams.setPreview(null, null);
      return;
    }

    const hovered = satelliteOrbs.getHoveredDefinition();
    if (hovered && hovered.order !== validatedCount) {
      satelliteOrbs.getPositionByOrder(hovered.order, previewTarget);
      puzzleBeams.setPreview(previewOrigin, previewTarget);
      return;
    }

    raycaster.setFromCamera(pointerNdc, camera);
    const intersected = raycaster.ray.intersectPlane(
      Z_ZERO_PLANE,
      pointerWorld,
    );
    if (intersected) {
      puzzleBeams.setPreview(previewOrigin, pointerWorld);
    } else {
      puzzleBeams.setPreview(null, null);
    }
  };

  const triggerOrbToggle = (): void => {
    if (isPuzzleSolved || universeState !== 'dark') {
      return;
    }

    const reducedMotion = reducedMotionQuery.matches;
    const prevState = satelliteOrbs.getState();

    if (prevState === 'deployed' || prevState === 'ejecting') {
      validatedCount = 0;
      isLinkingDrag = false;
      puzzleBeams.clearBeams(true);
      satelliteOrbs.setValidatedUpTo(0);
      syncHoveredSymbolState(null);
      emitSnapshot();
    }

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
      syncHoveredSymbolState(null);
      syncCursorAndHover();
      return;
    }

    if (hit.object === mainOrb.mesh) {
      isOrbHovered = true;
      satelliteOrbs.setHoveredMesh(null);
      syncHoveredSymbolState(null);
    } else {
      isOrbHovered = false;
      satelliteOrbs.setHoveredMesh(hit.object);
      syncHoveredSymbolState(satelliteOrbs.getHoveredDefinition());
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
      darkAtmosphere.setParallaxTarget(pointerNdc.x, pointerNdc.y);
    }

    if (isOrbDragging && event.pointerId === activePointerId) {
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

      const sensitivity =
        event.pointerType === 'touch'
          ? TOUCH_DRAG_SENSITIVITY
          : ORB_DRAG_SENSITIVITY;
      const deltaYaw = dx * sensitivity;
      const deltaPitch = dy * sensitivity;

      mainOrb.mesh.rotateOnWorldAxis(WORLD_AXIS_Y, deltaYaw);
      mainOrb.mesh.rotateOnWorldAxis(WORLD_AXIS_X, deltaPitch);

      velocityYaw = velocityYaw * 0.35 + deltaYaw * 60 * 0.65;
      velocityPitch = velocityPitch * 0.35 + deltaPitch * 60 * 0.65;
      return;
    }

    if (isLinkingDrag && event.pointerId === activePointerId) {
      const hitObject = findClosestHit()?.object ?? null;
      const satDef = satelliteOrbs.getDefinitionForMesh(hitObject);

      satelliteOrbs.setHoveredMesh(satDef ? hitObject : null);
      syncHoveredSymbolState(satDef);

      if (satDef && !isPuzzleSolved) {
        if (satDef.order === validatedCount + 1) {
          advancePuzzleWithSymbol(satDef);
        } else if (satDef.order > validatedCount + 1) {
          handleSequenceError(satDef.order);
        }
      }

      syncCursorAndHover();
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
    if (!hit) {
      return;
    }

    if (hit.object === mainOrb.mesh) {
      isOrbHovered = true;
      satelliteOrbs.setHoveredMesh(null);
      syncHoveredSymbolState(null);
      isOrbDragging = true;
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
      return;
    }

    const satDef = satelliteOrbs.getDefinitionForMesh(hit.object);
    if (
      satDef &&
      universeState === 'dark' &&
      !isPuzzleSolved &&
      satelliteOrbs.getState() === 'deployed'
    ) {
      satelliteOrbs.setHoveredMesh(hit.object);
      syncHoveredSymbolState(satDef);

      if (satDef.order === validatedCount + 1) {
        const shouldContinueLinking = satDef.order < 9;
        advancePuzzleWithSymbol(satDef);
        if (shouldContinueLinking) {
          isLinkingDrag = true;
          activePointerId = event.pointerId;
          canvas.setPointerCapture(event.pointerId);
        }
      } else if (satDef.order === validatedCount && validatedCount > 0) {
        isLinkingDrag = true;
        activePointerId = event.pointerId;
        canvas.setPointerCapture(event.pointerId);
      } else if (satDef.order > validatedCount + 1) {
        handleSequenceError(satDef.order);
      }

      syncCursorAndHover();
    }
  };

  const stopPointerInteraction = (event: PointerEvent): void => {
    if (event.pointerId !== activePointerId) {
      return;
    }

    if (isLinkingDrag) {
      isLinkingDrag = false;
      activePointerId = null;
      if (canvas.hasPointerCapture(event.pointerId)) {
        canvas.releasePointerCapture(event.pointerId);
      }

      updatePointerNdc(event.clientX, event.clientY);
      if (event.pointerType === 'mouse') {
        updateHoverTargets();
      } else {
        hasPointerInCanvas = false;
        satelliteOrbs.setHoveredMesh(null);
        syncHoveredSymbolState(null);
        syncCursorAndHover();
      }
      return;
    }

    if (!isOrbDragging) {
      return;
    }

    const isTouch = event.pointerType === 'touch';
    const tapThreshold = isTouch
      ? TOUCH_DRAG_CLICK_THRESHOLD_PX
      : DRAG_CLICK_THRESHOLD_PX;
    const wasCleanTap =
      event.type === 'pointerup' && maxDragDistance < tapThreshold;

    isOrbDragging = false;
    activePointerId = null;
    if (canvas.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }

    if (wasCleanTap && universeState === 'dark' && !isPuzzleSolved) {
      const now = performance.now();
      const tapDistance = Math.hypot(
        event.clientX - lastOrbTapX,
        event.clientY - lastOrbTapY,
      );
      const maxDelay = isTouch
        ? TOUCH_DOUBLE_TAP_MAX_DELAY_MS
        : DOUBLE_TAP_MAX_DELAY_MS;
      const maxDistance = isTouch
        ? TOUCH_DOUBLE_TAP_MAX_DISTANCE_PX
        : DOUBLE_TAP_MAX_DISTANCE_PX;

      if (now - lastOrbTapTime <= maxDelay && tapDistance <= maxDistance) {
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
      hasPointerInCanvas = false;
      isOrbHovered = false;
      satelliteOrbs.setHoveredMesh(null);
      syncHoveredSymbolState(null);
      syncCursorAndHover();
    }
  };

  const handlePointerLeave = (): void => {
    targetTiltX = 0;
    targetTiltY = 0;
    darkAtmosphere.setParallaxTarget(0, 0);
    hasPointerInCanvas = false;
    if (!isOrbDragging && !isLinkingDrag) {
      isOrbHovered = false;
      satelliteOrbs.setHoveredMesh(null);
      syncHoveredSymbolState(null);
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
      const floatY =
        Math.sin(elapsedTime * ORB_FLOAT_SPEED) * ORB_FLOAT_AMPLITUDE;
      mainOrb.pivot.position.set(pivotOffset.x, pivotOffset.y + floatY, 0);

      const tiltDamping = 1 - Math.exp(-5.5 * deltaTime);
      mainOrb.pivot.rotation.x +=
        (targetTiltX - mainOrb.pivot.rotation.x) * tiltDamping;
      mainOrb.pivot.rotation.y +=
        (targetTiltY - mainOrb.pivot.rotation.y) * tiltDamping;
    } else {
      mainOrb.pivot.position.set(pivotOffset.x, pivotOffset.y, 0);
      mainOrb.pivot.rotation.set(0, 0, 0);
    }
    mainOrb.pivot.scale.setScalar(pivotOffset.scale);

    if (!isOrbDragging) {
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

    let magnetPointerWorld: THREE.Vector3 | null = null;
    if (
      hasPointerInCanvas &&
      universeState === 'dark' &&
      satelliteOrbs.getState() === 'deployed'
    ) {
      raycaster.setFromCamera(pointerNdc, camera);
      if (raycaster.ray.intersectPlane(Z_ZERO_PLANE, pointerWorld)) {
        magnetPointerWorld = pointerWorld;
      }
    }

    electricAura.update(deltaTime, elapsedTime, reducedMotion);
    mainOrb.setHoverEnergy(electricAura.getEnergyLevel());
    mainOrb.update(elapsedTime, reducedMotion);
    darkAtmosphere.update(deltaTime, elapsedTime, reducedMotion);
    solarAtmosphere.update(deltaTime, elapsedTime, reducedMotion);
    satelliteOrbs.update(
      deltaTime,
      elapsedTime,
      camera.quaternion,
      magnetPointerWorld,
      reducedMotion,
    );
    updatePreviewBeam();
    puzzleBeams.update(
      (order, target) => satelliteOrbs.getPositionByOrder(order, target),
      elapsedTime,
    );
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
      transitionTimeline?.pause();
    } else {
      transitionTimeline?.resume();
      startLoop();
    }
  };

  const applyNavigationFocusLayout = (immediate: boolean): void => {
    const viewW = Math.max(container.clientWidth, 1);
    const viewH = Math.max(container.clientHeight, 1);
    const aspect = viewW / viewH;

    let target = { x: 0, y: 0, scale: 1 };
    if (isNavigationFocused) {
      if (aspect < 1) {
        target =
          viewW <= 640
            ? { x: 0, y: 1.75, scale: 0.54 }
            : { x: 0, y: 1.48, scale: 0.62 };
      } else if (viewH <= 520) {
        target = { x: -2.15, y: 0.1, scale: 0.58 };
      } else {
        target = { x: -1.85, y: 0.25, scale: 0.72 };
      }
    }

    if (immediate) {
      gsap.killTweensOf(pivotOffset);
      pivotOffset.x = target.x;
      pivotOffset.y = target.y;
      pivotOffset.scale = target.scale;
      return;
    }

    const reducedMotion = reducedMotionQuery.matches;
    gsap.to(pivotOffset, {
      x: target.x,
      y: target.y,
      scale: target.scale,
      duration: reducedMotion ? 0.2 : 0.75,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  const setNavigationFocus = (focused: boolean): void => {
    if (isDisposed || isNavigationFocused === focused) {
      return;
    }
    isNavigationFocused = focused;
    applyNavigationFocusLayout(false);
  };

  const resize = (): void => {
    if (isDisposed) {
      return;
    }
    const nextWidth = Math.max(container.clientWidth, 1);
    const nextHeight = Math.max(container.clientHeight, 1);
    const aspect = nextWidth / nextHeight;
    const metrics = computeViewportMetrics(nextWidth, nextHeight);

    camera.fov = metrics.fov;
    camera.aspect = aspect;
    camera.position.z = metrics.distance;
    camera.updateProjectionMatrix();
    darkAtmosphere.resize(camera);
    satelliteOrbs.setResponsiveLayout(
      metrics.orbitScaleX,
      metrics.orbitScaleY,
      metrics.medallionScale,
    );

    if (isNavigationFocused) {
      applyNavigationFocusLayout(true);
    }

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, perfBudget.maxPixelRatio),
    );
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

  const triggerDirectUnlock = (): void => {
    if (isDisposed || isPuzzleSolved || universeState !== 'dark') {
      return;
    }
    triggerSoberDirectUnlock();
  };

  const resetPuzzle = (): void => {
    if (isDisposed) {
      return;
    }
    isPuzzleSolved = false;
    isLinkingDrag = false;
    validatedCount = 0;
    errorCount = 0;
    hoverLight.color.setHex(0xc084fc);
    puzzleBeams.clearBeams(false);
    satelliteOrbs.setValidatedUpTo(0);
    syncCursorAndHover();
    emitSnapshot();
  };

  const setUnlockedTheme = (theme: UnlockedTheme): void => {
    if (isDisposed) {
      return;
    }
    const reducedMotion = reducedMotionQuery.matches;
    gsap.to(standMix, {
      value: theme === 'stand' ? 1 : 0,
      duration: reducedMotion ? 0.2 : 0.72,
      ease: 'power2.inOut',
      overwrite: 'auto',
      onUpdate: () => {
        applySolarProgress(solarTransition.value);
      },
    });
  };

  const returnToDarkUniverse = (): void => {
    if (isDisposed || universeState === 'dark') {
      return;
    }

    const reducedMotion = reducedMotionQuery.matches;
    isNavigationFocused = false;
    applyNavigationFocusLayout(false);
    transitionTimeline?.kill();
    setUniverseState('transitioning');
    solarAtmosphere.setActive(false, reducedMotion);

    const timeline = gsap.timeline({
      onComplete: () => {
        resetPuzzle();
        setUniverseState('dark');
      },
    });
    transitionTimeline = timeline;

    timeline.to(solarTransition, {
      value: 0,
      duration: reducedMotion ? 0.25 : 0.95,
      ease: 'power2.inOut',
      onUpdate: () => {
        applySolarProgress(solarTransition.value);
      },
    });
  };

  canvas.addEventListener('pointermove', handlePointerMove);
  canvas.addEventListener('pointerdown', handlePointerDown);
  canvas.addEventListener('pointerup', stopPointerInteraction);
  canvas.addEventListener('pointercancel', stopPointerInteraction);
  canvas.addEventListener('pointerleave', handlePointerLeave);
  canvas.addEventListener('webglcontextlost', handleContextLost);
  canvas.addEventListener('webglcontextrestored', handleContextRestored);
  document.addEventListener('visibilitychange', handleVisibilityChange);

  const resizeObserver = new ResizeObserver(() => {
    resize();
  });
  resizeObserver.observe(container);
  window.addEventListener('resize', resize);

  emitSnapshot();

  if (!document.hidden) {
    startLoop();
  } else {
    render();
  }

  return {
    resize,
    render,
    toggleSatellites: triggerOrbToggle,
    triggerDirectUnlock,
    resetPuzzle,
    setNavigationFocus,
    setUnlockedTheme,
    returnToDarkUniverse,
    dispose: () => {
      if (isDisposed) {
        return;
      }
      isDisposed = true;

      stopLoop();
      transitionTimeline?.kill();
      gsap.killTweensOf([
        hoverLight,
        mainOrb.mesh.scale,
        solarTransition,
        standMix,
        pivotOffset,
      ]);

      resizeObserver.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointerup', stopPointerInteraction);
      canvas.removeEventListener('pointercancel', stopPointerInteraction);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);

      scene.remove(
        lighting.group,
        darkAtmosphere.group,
        solarAtmosphere.group,
        mainOrb.pivot,
        satelliteOrbs.group,
        puzzleBeams.group,
      );
      hoverLight.dispose();
      electricAura.dispose();
      darkAtmosphere.dispose();
      solarAtmosphere.dispose();
      puzzleBeams.dispose();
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

interface ViewportMetrics {
  fov: number;
  distance: number;
  orbitScaleX: number;
  orbitScaleY: number;
  medallionScale: number;
}

/**
 * Calcule le FOV, la distance caméra et l'échelle de l'orbite des 9 médaillons
 * selon la taille d'écran (desktop, tablette, mobile portrait et paysage)
 * afin d'éviter tout chevauchement ou débordement.
 */
function computeViewportMetrics(
  width: number,
  height: number,
): ViewportMetrics {
  const aspect = width / Math.max(height, 1);
  const isMobilePortrait = width <= 640 && aspect < 1;
  const isMobileLandscape = height <= 520 && aspect >= 1;
  const isTablet = !isMobilePortrait && !isMobileLandscape && width <= 1024;

  const fov = isMobilePortrait
    ? CAMERA_FOV_MOBILE
    : isTablet || isMobileLandscape
      ? CAMERA_FOV_TABLET
      : CAMERA_FOV;

  const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(fov * 0.5));
  const desktopTan = Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV * 0.5));
  const normalizedBase = CAMERA_BASE_DISTANCE * (desktopTan / tanHalfFov);

  if (isMobilePortrait) {
    const orbitScaleX = 0.88;
    const orbitScaleY = 1.06;
    const requiredHalfWidth = 2.65;
    const distanceForWidth = requiredHalfWidth / (tanHalfFov * aspect);
    return {
      fov,
      distance: Math.max(normalizedBase, distanceForWidth),
      orbitScaleX,
      orbitScaleY,
      medallionScale: 0.94,
    };
  }

  if (isMobileLandscape) {
    return {
      fov,
      distance: normalizedBase * 1.06,
      orbitScaleX: 1.06,
      orbitScaleY: 0.9,
      medallionScale: 0.88,
    };
  }

  if (isTablet) {
    const distance =
      aspect >= 1
        ? normalizedBase
        : normalizedBase / Math.max(aspect * 1.05, 0.56);
    return {
      fov,
      distance,
      orbitScaleX: aspect < 1 ? 0.94 : 0.98,
      orbitScaleY: aspect < 1 ? 1.02 : 0.98,
      medallionScale: 0.96,
    };
  }

  const distance =
    aspect >= 1 ? normalizedBase : normalizedBase / Math.max(aspect, 0.52);
  return {
    fov,
    distance,
    orbitScaleX: 1,
    orbitScaleY: 1,
    medallionScale: 1,
  };
}
