import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export type StitchClipName = 'Idle' | 'Waving' | 'Happy' | 'LookingAround';

export const AUTO_ACTION_CYCLE: readonly StitchClipName[] = [
  'Waving',
  'Happy',
  'LookingAround',
];
export const AUTO_CYCLE_INTERVAL_MS = 30_000;

const MODEL_URL = '/models/stitch-animated.glb?v=3';
const MAX_YAW_RAD = THREE.MathUtils.degToRad(22);
const MAX_PITCH_RAD = THREE.MathUtils.degToRad(13);
const MAX_ROLL_RAD = THREE.MathUtils.degToRad(6);

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.06,
      size / 2,
      size / 2,
      size * 0.5,
    );
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.24)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export default function StitchCharacter() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);

  const [isLoaded, setIsLoaded] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeClip, setActiveClip] = useState<StitchClipName>('Idle');

  // Imperative animation trigger shared between click-to-wave and automatic 30s action cycle
  const playClipRef = useRef<((clip: StitchClipName) => void) | null>(null);
  const activeClipRef = useRef<StitchClipName>('Idle');

  // Normalized gaze target [-1, 1] updated passively without React re-renders
  const gazeTargetRef = useRef({ x: 0, y: 0 });
  const meshesRef = useRef<THREE.Object3D[]>([]);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const raycasterRef = useRef(new THREE.Raycaster());
  const pointerNdcRef = useRef(new THREE.Vector2());

  const triggerClip = useCallback((nextClip: StitchClipName) => {
    playClipRef.current?.(nextClip);
  }, []);

  useEffect(() => {
    const host = canvasHostRef.current;
    const stage = stageRef.current;
    if (!host || !stage) return undefined;

    let disposed = false;
    let rafId = 0;
    let autoTimerId: number | null = null;
    let autoCycleIndex = 0;
    let isInViewport = true;
    let isDocumentVisible = !document.hidden;

    const clearAutoTimer = () => {
      if (autoTimerId !== null) {
        window.clearTimeout(autoTimerId);
        autoTimerId = null;
      }
    };

    // Scene & Camera
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 25);
    // Stitch bounds: X=[-0.73, 0.73], Y=[0.0, 1.70], Z=[-0.55, 0.55]
    const lookTarget = new THREE.Vector3(0.06, 0.84, 0.0);
    camera.position.set(0.1, 0.9, 3.35);
    camera.lookAt(lookTarget);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    host.appendChild(renderer.domElement);

    // Lightweight prefiltered IBL environment for realistic fur normal response & glossy eye reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.52;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Balanced 3-point studio lighting + signature portfolio neon-lime rim highlight
    const hemiLight = new THREE.HemisphereLight(0xf3f7ff, 0x1a2016, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.85);
    keyLight.position.set(2.2, 2.8, 3.2);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xcfe2ff, 0.75);
    fillLight.position.set(-2.4, 1.5, 2.2);
    scene.add(fillLight);

    const limeRimLight = new THREE.DirectionalLight(0xc8ff24, 1.18);
    limeRimLight.position.set(-1.6, 2.2, -2.6);
    scene.add(limeRimLight);

    // Single-quad soft contact shadow on floor (zero shadow-map overhead)
    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(1.62, 1.3);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(-0.08, 0.002, -0.02);
    scene.add(shadowPlane);

    // Animation & bone references
    let mixer: THREE.AnimationMixer | null = null;
    let modelRoot: THREE.Group | null = null;
    let neckBone: THREE.Object3D | null = null; // Bone_021 (Neck / primary head pivot)
    let headBone: THREE.Object3D | null = null; // Bone_020 (Upper head & ears secondary follow)
    const actions: Partial<Record<StitchClipName, THREE.AnimationAction>> = {};
    let currentAction: THREE.AnimationAction | null = null;

    // Pre-allocated math scratch objects for zero-GC per-frame mouse tracking
    const currentGaze = { yaw: 0, pitch: 0, roll: 0 };
    const preGazeNeckQuat = new THREE.Quaternion();
    const preGazeHeadQuat = new THREE.Quaternion();
    let hasAppliedGaze = false;
    const worldXAxis = new THREE.Vector3(1, 0, 0);
    const worldYAxis = new THREE.Vector3(0, 1, 0);
    const worldZAxis = new THREE.Vector3(0, 0, 1);
    const qYaw = new THREE.Quaternion();
    const qPitch = new THREE.Quaternion();
    const qRoll = new THREE.Quaternion();
    const qDeltaWorld = new THREE.Quaternion();
    const qParentWorld = new THREE.Quaternion();
    const qBoneWorld = new THREE.Quaternion();

    const applyWorldGazeOffset = (
      bone: THREE.Object3D,
      yaw: number,
      pitch: number,
      roll: number,
    ) => {
      if (!bone.parent) return;
      qYaw.setFromAxisAngle(worldYAxis, yaw);
      qPitch.setFromAxisAngle(worldXAxis, pitch);
      qRoll.setFromAxisAngle(worldZAxis, roll);
      qDeltaWorld.copy(qYaw).multiply(qPitch).multiply(qRoll);

      bone.parent.getWorldQuaternion(qParentWorld);
      bone.getWorldQuaternion(qBoneWorld);

      bone.quaternion
        .copy(qParentWorld)
        .invert()
        .multiply(qDeltaWorld)
        .multiply(qBoneWorld)
        .normalize();
      bone.updateMatrixWorld(true);
    };

    // Responsive full-screen camera framing: fills the viewport dramatically on desktop & scales cleanly on mobile
    const updateSize = () => {
      if (disposed || !host) return;
      const width = Math.max(host.clientWidth, 1);
      const height = Math.max(host.clientHeight, 1);
      const aspect = width / height;

      camera.aspect = aspect;
      const vFovRad = THREE.MathUtils.degToRad(camera.fov);
      const tanHalfV = Math.tan(vFovRad / 2);
      const tanHalfH = tanHalfV * aspect;

      const isWideDesktop = window.innerWidth >= 1024 && width >= 1024 && aspect >= 1.15;
      const isTablet = !isWideDesktop && width >= 640;
      const requiredHeight = isWideDesktop ? 2.34 : 2.12;
      const requiredWidth = isWideDesktop ? 2.46 : 1.9;
      const distY = requiredHeight / 2 / tanHalfV;
      const distX = requiredWidth / 2 / Math.max(tanHalfH, 0.12);
      const distance = Math.max(distY, distX);

      // On desktop, keep Stitch slightly left in the full-screen backdrop;
      // on mobile/tablet, bias slightly right into the open upper background behind the text content
      const visibleHalfH = distance * tanHalfV;
      const groundedTargetY = THREE.MathUtils.clamp(
        visibleHalfH - (isWideDesktop ? 0.16 : 0.12),
        0.8,
        1.15,
      );
      const stageOffsetX = isWideDesktop ? 0.06 : isTablet ? -0.18 : -0.06;
      lookTarget.set(stageOffsetX, groundedTargetY, 0.0);

      camera.position.set(stageOffsetX + 0.04, groundedTargetY + 0.07, distance);
      camera.lookAt(lookTarget);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };

    updateSize();
    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(host);

    // Load animated Stitch GLB
    const loader = new GLTFLoader();
    loader.load(
      MODEL_URL,
      (gltf) => {
        if (disposed) return;

        modelRoot = gltf.scene;
        const interactiveMeshes: THREE.Object3D[] = [];

        modelRoot.traverse((obj) => {
          if (obj.name === 'Bone_021') neckBone = obj;
          if (obj.name === 'Bone_020') headBone = obj;
          if ((obj as THREE.Mesh).isMesh) {
            const mesh = obj as THREE.Mesh;
            // SkinnedMesh bounding sphere expansion so raycasting hits accurately in all poses
            mesh.frustumCulled = false;
            if (!mesh.geometry.boundingSphere) {
              mesh.geometry.computeBoundingSphere();
            }
            interactiveMeshes.push(mesh);
          }
        });
        meshesRef.current = interactiveMeshes;

        scene.add(modelRoot);

        mixer = new THREE.AnimationMixer(modelRoot);
        for (const clip of gltf.animations) {
          const name = clip.name as StitchClipName;
          if (
            name === 'Idle' ||
            name === 'Waving' ||
            name === 'Happy' ||
            name === 'LookingAround'
          ) {
            const action = mixer.clipAction(clip);
            if (name === 'Idle') {
              action.setLoop(THREE.LoopRepeat, Infinity);
              action.clampWhenFinished = false;
            } else {
              action.setLoop(THREE.LoopOnce, 1);
              action.clampWhenFinished = true;
            }
            actions[name] = action;
          }
        }

        const idleAction = actions.Idle;
        if (idleAction) {
          idleAction.reset().setEffectiveWeight(1).play();
          currentAction = idleAction;
          activeClipRef.current = 'Idle';
          setActiveClip('Idle');
        }

        const scheduleNextAutoAction = () => {
          clearAutoTimer();
          if (disposed) return;
          autoTimerId = window.setTimeout(() => {
            autoTimerId = null;
            if (disposed) return;
            if (!isInViewport || !isDocumentVisible || activeClipRef.current !== 'Idle') {
              scheduleNextAutoAction();
              return;
            }
            const nextClip = AUTO_ACTION_CYCLE[autoCycleIndex % AUTO_ACTION_CYCLE.length];
            autoCycleIndex = (autoCycleIndex + 1) % AUTO_ACTION_CYCLE.length;
            playClipRef.current?.(nextClip);
          }, AUTO_CYCLE_INTERVAL_MS);
        };

        const handleFinished = (event: { action: THREE.AnimationAction }) => {
          // Ignore stale finish events from already-fading previous clips
          if (event.action !== currentAction) return;
          const nextIdle = actions.Idle;
          if (!nextIdle || event.action === nextIdle) return;

          event.action.fadeOut(0.32);
          nextIdle
            .reset()
            .setEffectiveTimeScale(1)
            .setEffectiveWeight(1)
            .fadeIn(0.32)
            .play();
          currentAction = nextIdle;
          activeClipRef.current = 'Idle';
          setActiveClip('Idle');
          scheduleNextAutoAction();
        };

        mixer.addEventListener('finished', handleFinished);

        playClipRef.current = (requested: StitchClipName) => {
          const targetAction = actions[requested];
          if (!targetAction) return;

          // Prevent animation conflicts: ignore duplicate triggers of an already-active clip
          if (activeClipRef.current === requested) return;

          clearAutoTimer();

          const prevAction = currentAction;
          if (prevAction && prevAction !== targetAction) {
            prevAction.fadeOut(0.24);
          }

          targetAction
            .reset()
            .setEffectiveTimeScale(1)
            .setEffectiveWeight(1)
            .fadeIn(0.24)
            .play();

          currentAction = targetAction;
          activeClipRef.current = requested;
          setActiveClip(requested);

          if (requested === 'Idle') {
            scheduleNextAutoAction();
          }
        };

        setIsLoaded(true);
        setLoadProgress(100);
        scheduleNextAutoAction();
      },
      (progressEvent) => {
        if (disposed) return;
        if (progressEvent.total > 0) {
          setLoadProgress(
            Math.min(99, Math.round((progressEvent.loaded / progressEvent.total) * 100)),
          );
        }
      },
      (err) => {
        if (disposed) return;
        console.error('Failed to load Stitch animated GLB:', err);
        setLoadError('Unable to load 3D Stitch model.');
      },
    );

    // Render loop management (pauses completely when scrolled off-screen or tab hidden)
    let lastTime = performance.now();
    let loopRunning = false;

    const tick = (now: number) => {
      if (disposed || !isInViewport || !isDocumentVisible) {
        loopRunning = false;
        return;
      }
      rafId = window.requestAnimationFrame(tick);

      const dt = Math.min(Math.max((now - lastTime) / 1000, 0.0001), 0.05);
      lastTime = now;

      // Restore pure animation quaternions before mixer update so gaze offset never accumulates drift
      if (hasAppliedGaze && neckBone) {
        neckBone.quaternion.copy(preGazeNeckQuat);
        if (headBone) {
          headBone.quaternion.copy(preGazeHeadQuat);
        }
        hasAppliedGaze = false;
      }

      if (mixer) {
        mixer.update(dt);
      }

      if (modelRoot && neckBone) {
        // Reduce cursor tracking weight slightly during scripted LookingAround clip so both blend naturally
        const gazeWeight =
          activeClipRef.current === 'LookingAround'
            ? 0.3
            : activeClipRef.current === 'Waving'
              ? 0.8
              : 1.0;

        const targetYaw = gazeTargetRef.current.x * MAX_YAW_RAD * gazeWeight;
        const targetPitch = gazeTargetRef.current.y * MAX_PITCH_RAD * gazeWeight;
        const targetRoll = -gazeTargetRef.current.x * MAX_ROLL_RAD * gazeWeight;

        const smooth = 1 - Math.exp(-7.5 * dt);
        currentGaze.yaw += (targetYaw - currentGaze.yaw) * smooth;
        currentGaze.pitch += (targetPitch - currentGaze.pitch) * smooth;
        currentGaze.roll += (targetRoll - currentGaze.roll) * smooth;

        stage.dataset.headYaw = currentGaze.yaw.toFixed(3);
        stage.dataset.headPitch = currentGaze.pitch.toFixed(3);

        if (
          Math.abs(currentGaze.yaw) > 0.0004 ||
          Math.abs(currentGaze.pitch) > 0.0004 ||
          Math.abs(currentGaze.roll) > 0.0004
        ) {
          preGazeNeckQuat.copy(neckBone.quaternion);
          if (headBone) {
            preGazeHeadQuat.copy(headBone.quaternion);
          }
          hasAppliedGaze = true;

          modelRoot.updateMatrixWorld(true);
          applyWorldGazeOffset(
            neckBone,
            currentGaze.yaw,
            currentGaze.pitch,
            currentGaze.roll,
          );
          if (headBone) {
            applyWorldGazeOffset(
              headBone,
              currentGaze.yaw * 0.18,
              currentGaze.pitch * 0.15,
              currentGaze.roll * 0.22,
            );
          }
        }
      }

      renderer.render(scene, camera);
    };

    const ensureLoopState = () => {
      const shouldRun = !disposed && isInViewport && isDocumentVisible;
      if (shouldRun && !loopRunning) {
        loopRunning = true;
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      } else if (!shouldRun && loopRunning) {
        loopRunning = false;
        window.cancelAnimationFrame(rafId);
      }
    };

    // Global passive mouse tracking relative to Stitch's head center on screen
    const onWindowPointerMove = (event: PointerEvent) => {
      if (!isInViewport) return;
      const rect = stage.getBoundingClientRect();
      const isWideDesktop = rect.width >= 1024;
      const headCenterX = rect.left + rect.width * (isWideDesktop ? 0.48 : 0.49);
      const headCenterY = rect.top + rect.height * 0.44;
      const scaleX = Math.max(window.innerWidth * 0.45, 260);
      const scaleY = Math.max(window.innerHeight * 0.45, 260);

      const rawX = (event.clientX - headCenterX) / scaleX;
      const rawY = (event.clientY - headCenterY) / scaleY;

      gazeTargetRef.current.x = Math.tanh(rawX * 1.15);
      gazeTargetRef.current.y = Math.tanh(rawY * 1.15);
    };

    const onWindowPointerLeave = () => {
      gazeTargetRef.current.x = 0;
      gazeTargetRef.current.y = 0;
    };

    const onVisibilityChange = () => {
      isDocumentVisible = !document.hidden;
      ensureLoopState();
    };

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          isInViewport = entry.isIntersecting;
          ensureLoopState();
        }
      },
      { threshold: 0.02 },
    );
    intersectionObserver.observe(stage);

    window.addEventListener('pointermove', onWindowPointerMove, { passive: true });
    document.addEventListener('mouseleave', onWindowPointerLeave);
    document.addEventListener('visibilitychange', onVisibilityChange);

    ensureLoopState();

    return () => {
      disposed = true;
      clearAutoTimer();
      playClipRef.current = null;
      meshesRef.current = [];
      cameraRef.current = null;
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener('pointermove', onWindowPointerMove);
      document.removeEventListener('mouseleave', onWindowPointerLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);

      if (mixer) {
        mixer.stopAllAction();
      }
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  const hitTestStitch = useCallback((clientX: number, clientY: number): boolean => {
    const host = canvasHostRef.current;
    const camera = cameraRef.current;
    const meshes = meshesRef.current;
    if (!host || !camera || meshes.length === 0) return false;

    const rect = host.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;

    pointerNdcRef.current.set(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -(((clientY - rect.top) / rect.height) * 2 - 1),
    );
    raycasterRef.current.setFromCamera(pointerNdcRef.current, camera);
    const hits = raycasterRef.current.intersectObjects(meshes, true);
    return hits.length > 0;
  }, []);

  const handleCanvasClick = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!isLoaded) return;
      // Trigger wave when clicking on Stitch (or fallback to canvas area on touch/click)
      const hit = hitTestStitch(event.clientX, event.clientY);
      if (hit || event.pointerType === 'touch') {
        triggerClip('Waving');
      } else {
        triggerClip('Waving');
      }
    },
    [hitTestStitch, isLoaded, triggerClip],
  );

  return (
    <div
      ref={stageRef}
      data-testid="stitch-stage"
      data-model-loaded={isLoaded ? 'true' : 'false'}
      data-active-animation={activeClip}
      className="relative w-full h-full select-none flex flex-col cursor-default"
    >
      {/* Three.js full-screen transparent WebGL canvas integrated directly across the Hero background */}
      <div
        ref={canvasHostRef}
        role="button"
        tabIndex={0}
        aria-label="Interactive 3D Stitch character — click or press Enter to make Stitch wave"
        onClick={handleCanvasClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            triggerClip('Waving');
          }
        }}
        className="relative z-10 flex-1 w-full h-full cursor-default focus-visible:outline-2 focus-visible:outline-[#C8FF24] -outline-offset-2"
      />

      {/* Soft bottom vignette so Stitch's grounded silhouette melts cleanly into the Hero floor */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-10 lg:h-24 bg-gradient-to-t from-[#050505] via-[#050505]/45 to-transparent z-10"
      />

      {/* Minimal transparent loading & error state */}
      {!isLoaded && !loadError && (
        <div
          aria-live="polite"
          className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-2.5"
        >
          <div className="w-7 h-7 rounded-full border-2 border-[#C8FF24]/25 border-t-[#C8FF24] animate-spin" />
          <p className="text-[11px] font-mono text-[#9BA096]">
            Loading Stitch{loadProgress > 0 ? ` (${loadProgress}%)` : '...'}
          </p>
        </div>
      )}

      {loadError && (
        <div
          role="alert"
          className="absolute inset-0 z-20 flex items-center justify-center p-4 text-center"
        >
          <p className="text-xs text-red-300">{loadError}</p>
        </div>
      )}
    </div>
  );
}
