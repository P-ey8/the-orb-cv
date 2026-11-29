import { useEffect, useRef, useState } from 'react';
import {
  createOrbStage,
  type OrbStageController,
} from '../scene/OrbStageController';
import type {
  PuzzleProgressSnapshot,
  UniverseState,
  UnlockMode,
} from '../types/orb';

export interface OrbCanvasProps {
  onControllerReady?: (controller: OrbStageController | null) => void;
  onSnapshotChange?: (snapshot: PuzzleProgressSnapshot) => void;
  onPuzzleSolved?: (mode: UnlockMode) => void;
  onUniverseStateChange?: (state: UniverseState) => void;
}

function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }

  try {
    const testCanvas = document.createElement('canvas');
    const context =
      testCanvas.getContext('webgl2') ?? testCanvas.getContext('webgl');
    return context !== null;
  } catch {
    return false;
  }
}

function mountFallbackMessage(container: HTMLElement): () => void {
  const wrapper = document.createElement('div');
  wrapper.className = 'orb-fallback';
  wrapper.setAttribute('role', 'alert');

  const title = document.createElement('p');
  title.className = 'orb-fallback__title';
  title.textContent = 'THE ORB';

  const message = document.createElement('p');
  message.className = 'orb-fallback__message';
  message.textContent =
    "Votre navigateur ou appareil ne permet pas d'initialiser WebGL pour afficher la scène 3D.";

  wrapper.append(title, message);
  container.appendChild(wrapper);

  return () => {
    if (wrapper.parentElement === container) {
      container.removeChild(wrapper);
    }
  };
}

/**
 * Composant React encapsulant le cycle de vie du canvas WebGL plein écran.
 */
export function OrbCanvas({
  onControllerReady,
  onSnapshotChange,
  onPuzzleSolved,
  onUniverseStateChange,
}: OrbCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglSupported] = useState<boolean>(() => isWebGLAvailable());

  const callbacksRef = useRef({
    onControllerReady,
    onSnapshotChange,
    onPuzzleSolved,
    onUniverseStateChange,
  });

  useEffect(() => {
    callbacksRef.current = {
      onControllerReady,
      onSnapshotChange,
      onPuzzleSolved,
      onUniverseStateChange,
    };
  }, [
    onControllerReady,
    onSnapshotChange,
    onPuzzleSolved,
    onUniverseStateChange,
  ]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !webglSupported) {
      return;
    }

    try {
      const controller = createOrbStage(container, {
        onSnapshotChange: (snapshot) => {
          callbacksRef.current.onSnapshotChange?.(snapshot);
        },
        onPuzzleSolved: (mode) => {
          callbacksRef.current.onPuzzleSolved?.(mode);
        },
        onUniverseStateChange: (state) => {
          callbacksRef.current.onUniverseStateChange?.(state);
        },
      });

      callbacksRef.current.onControllerReady?.(controller);

      return () => {
        callbacksRef.current.onControllerReady?.(null);
        controller.dispose();
      };
    } catch {
      return mountFallbackMessage(container);
    }
  }, [webglSupported]);

  return (
    <div
      ref={containerRef}
      className="orb-stage"
      role="img"
      aria-label="Sphère centrale interactive THE ORB"
    >
      {!webglSupported ? (
        <div className="orb-fallback" role="alert">
          <p className="orb-fallback__title">THE ORB</p>
          <p className="orb-fallback__message">
            Votre navigateur ou appareil ne permet pas d&apos;initialiser WebGL
            pour afficher la scène 3D.
          </p>
        </div>
      ) : null}
    </div>
  );
}
