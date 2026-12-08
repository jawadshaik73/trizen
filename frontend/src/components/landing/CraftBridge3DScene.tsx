import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  applyPaletteToMaterials,
  buildCentralHubEmblem,
  buildStageTotem,
  CraftBridgeStageInfo,
  createThemeMaterials,
  DEFAULT_CRAFTBRIDGE_STAGES,
  disposeSceneResources,
  getMatteThemePalette,
  ThemeMaterials,
} from './craftBridge3dTheme';

export type { CraftBridgeStageInfo };

export interface CraftBridge3DSceneProps {
  activeStage: number;
  onSelectStage: (index: number) => void;
  theme: 'light' | 'dark';
  stages?: CraftBridgeStageInfo[];
  className?: string;
}

interface PedestalHandle {
  index: number;
  hitGroup: THREE.Group;
  liftGroup: THREE.Group;
  totemGroup: THREE.Group;
}

interface SceneRuntime {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  dioramaGroup: THREE.Group;
  hubGroup: THREE.Group;
  collarRing: THREE.Mesh;
  materials: ThemeMaterials;
  pedestals: PedestalHandle[];
  hemiLight: THREE.HemisphereLight;
  keyLight: THREE.DirectionalLight;
  fillLight: THREE.DirectionalLight;
  rimLight: THREE.DirectionalLight;
}

const STAGE_RADIUS = 1.82;
const BASE_PITCH = 0.04;
const MIN_PITCH = -0.26;
const MAX_PITCH = 0.36;

function clampStage(index: number, count: number): number {
  if (count <= 0) return 0;
  return Math.max(0, Math.min(count - 1, index));
}

function shortestAngleDelta(current: number, target: number): number {
  let diff = (target - current + Math.PI) % (Math.PI * 2);
  if (diff < 0) diff += Math.PI * 2;
  return diff - Math.PI;
}

function buildDioramaScene(initialTheme: 'light' | 'dark'): SceneRuntime {
  const palette = getMatteThemePalette(initialTheme);
  const materials = createThemeMaterials(palette);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(palette.sceneBg);

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
  camera.position.set(0, 4.35, 7.65);
  camera.lookAt(0, 0.38, 0);

  // Studio matte lighting: Hemisphere + Key (shadows) + Fill + Subtle Rim
  const hemiLight = new THREE.HemisphereLight(palette.hemiSky, palette.hemiGround, 1.05);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(palette.keyLight, 1.45);
  keyLight.position.set(4.5, 7.2, 5.4);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1.5;
  keyLight.shadow.camera.far = 20;
  keyLight.shadow.camera.left = -4.2;
  keyLight.shadow.camera.right = 4.2;
  keyLight.shadow.camera.top = 4.2;
  keyLight.shadow.camera.bottom = -4.2;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(palette.fillLight, 0.58);
  fillLight.position.set(-5.2, 3.6, -2.5);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(palette.rimLight, 0.35);
  rimLight.position.set(0.5, 2.8, -5.8);
  scene.add(rimLight);

  // Root diorama group (rotates smoothly for stage focus + orbit drag)
  const dioramaGroup = new THREE.Group();
  scene.add(dioramaGroup);

  // Stepped rounded base plinth
  const tier1 = new THREE.Mesh(
    new THREE.CylinderGeometry(2.74, 2.86, 0.22, 64),
    materials.plinthTier1,
  );
  tier1.position.y = -0.06;
  tier1.receiveShadow = true;
  tier1.castShadow = true;
  dioramaGroup.add(tier1);

  const tier1Rim = new THREE.Mesh(
    new THREE.TorusGeometry(2.74, 0.036, 14, 72),
    materials.radarGroove,
  );
  tier1Rim.rotation.x = Math.PI / 2;
  tier1Rim.position.y = 0.05;
  tier1Rim.receiveShadow = true;
  dioramaGroup.add(tier1Rim);

  const tier2 = new THREE.Mesh(
    new THREE.CylinderGeometry(2.46, 2.53, 0.16, 64),
    materials.plinthTier2,
  );
  tier2.position.y = 0.12;
  tier2.receiveShadow = true;
  tier2.castShadow = true;
  dioramaGroup.add(tier2);

  // Concentric service-radius radar rings flush on upper deck
  [0.98, 1.44, 2.28].forEach((radius) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(radius, 0.015, 10, 64),
      materials.radarGroove,
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.205;
    ring.receiveShadow = true;
    dioramaGroup.add(ring);
  });

  // 12 perimeter compass ticks
  const tickGeom = new RoundedBoxGeometry(0.055, 0.025, 0.14, 2, 0.01);
  for (let i = 0; i < 12; i++) {
    const theta = (i / 12) * Math.PI * 2;
    const tick = new THREE.Mesh(tickGeom, materials.radarGroove);
    tick.position.set(Math.sin(theta) * 2.34, 0.21, Math.cos(theta) * 2.34);
    tick.rotation.y = theta;
    tick.receiveShadow = true;
    dioramaGroup.add(tick);
  }

  // Central CraftBridge keystone & arch emblem
  const { hubGroup, collarRing } = buildCentralHubEmblem(materials);
  hubGroup.position.y = 0.2;
  dioramaGroup.add(hubGroup);

  // 4 radial connectors + 4 Stage Pedestals
  const pedestals: PedestalHandle[] = [];
  const trackFrameGeom = new RoundedBoxGeometry(0.24, 0.055, 0.78, 3, 0.022);
  const trackInlayGeom = new RoundedBoxGeometry(0.08, 0.068, 0.66, 2, 0.018);
  const pedBaseGeom = new THREE.CylinderGeometry(0.45, 0.51, 0.17, 40);
  const pedCapGeom = new THREE.CylinderGeometry(0.41, 0.43, 0.075, 40);
  const accentRingGeom = new THREE.TorusGeometry(0.455, 0.028, 14, 48);
  const pipGeom = new RoundedBoxGeometry(0.14, 0.045, 0.055, 2, 0.016);
  const hitProxyGeom = new THREE.CylinderGeometry(0.55, 0.55, 1.15, 16);
  const hitProxyMat = new THREE.MeshBasicMaterial({
    colorWrite: false,
    depthWrite: false,
  });

  for (let i = 0; i < 4; i++) {
    const angle = i * (Math.PI / 2);

    // Radial track from central hub to pedestal
    const trackGroup = new THREE.Group();
    trackGroup.rotation.y = angle;
    const trackOuter = new THREE.Mesh(trackFrameGeom, materials.plinthTier1);
    trackOuter.position.set(0, 0.21, 1.05);
    trackOuter.receiveShadow = true;
    trackGroup.add(trackOuter);

    const trackInlay = new THREE.Mesh(trackInlayGeom, materials.stageTracks[i]);
    trackInlay.position.set(0, 0.216, 1.05);
    trackInlay.receiveShadow = true;
    trackGroup.add(trackInlay);
    dioramaGroup.add(trackGroup);

    // Pedestal assembly
    const hitGroup = new THREE.Group();
    hitGroup.position.set(
      Math.sin(angle) * STAGE_RADIUS,
      0.2,
      Math.cos(angle) * STAGE_RADIUS,
    );
    hitGroup.rotation.y = angle;
    hitGroup.userData.stageIndex = i;

    const hitProxy = new THREE.Mesh(hitProxyGeom, hitProxyMat);
    hitProxy.position.y = 0.52;
    hitProxy.userData.stageIndex = i;
    hitGroup.add(hitProxy);

    const liftGroup = new THREE.Group();
    hitGroup.add(liftGroup);

    const pedBase = new THREE.Mesh(pedBaseGeom, materials.pedestalBase);
    pedBase.position.y = 0.085;
    pedBase.castShadow = true;
    pedBase.receiveShadow = true;
    liftGroup.add(pedBase);

    const pedCap = new THREE.Mesh(pedCapGeom, materials.pedestalCap);
    pedCap.position.y = 0.205;
    pedCap.castShadow = true;
    pedCap.receiveShadow = true;
    liftGroup.add(pedCap);

    const accentRing = new THREE.Mesh(accentRingGeom, materials.stageRings[i]);
    accentRing.rotation.x = Math.PI / 2;
    accentRing.position.y = 0.175;
    liftGroup.add(accentRing);

    const frontPip = new THREE.Mesh(pipGeom, materials.stagePips[i]);
    frontPip.position.set(0, 0.145, 0.45);
    liftGroup.add(frontPip);

    const totemGroup = buildStageTotem(i, materials);
    totemGroup.position.y = 0.24;
    liftGroup.add(totemGroup);

    // Tag all child meshes for raycasting fallback
    hitGroup.traverse((child) => {
      child.userData.stageIndex = i;
    });

    dioramaGroup.add(hitGroup);
    pedestals.push({
      index: i,
      hitGroup,
      liftGroup,
      totemGroup,
    });
  }

  return {
    renderer: undefined as unknown as THREE.WebGLRenderer,
    scene,
    camera,
    dioramaGroup,
    hubGroup,
    collarRing,
    materials,
    pedestals,
    hemiLight,
    keyLight,
    fillLight,
    rimLight,
  };
}

export const CraftBridge3DScene: React.FC<CraftBridge3DSceneProps> = ({
  activeStage,
  onSelectStage,
  theme,
  stages = DEFAULT_CRAFTBRIDGE_STAGES,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const runtimeRef = useRef<SceneRuntime | null>(null);

  const safeStages = stages.length > 0 ? stages : DEFAULT_CRAFTBRIDGE_STAGES;
  const clampedActive = clampStage(activeStage, safeStages.length);
  const currentStage = safeStages[clampedActive] ?? DEFAULT_CRAFTBRIDGE_STAGES[0];

  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [hoveredStage, setHoveredStage] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Refs read inside the animation loop without tearing down WebGL
  const activeStageRef = useRef(clampedActive);
  const themeRef = useRef(theme);
  const hoveredStageRef = useRef<number | null>(null);
  const reducedMotionRef = useRef(false);
  const onSelectStageRef = useRef(onSelectStage);

  activeStageRef.current = clampedActive;
  themeRef.current = theme;
  onSelectStageRef.current = onSelectStage;

  // Orbit & hover parallax refs
  const targetUserYawRef = useRef(0);
  const targetUserPitchRef = useRef(BASE_PITCH);
  const currentUserYawRef = useRef(0);
  const currentUserPitchRef = useRef(BASE_PITCH);
  const currentFocusYawRef = useRef(-clampedActive * (Math.PI / 2));
  const hoverParallaxRef = useRef({ x: 0, y: 0 });
  const prevActiveRef = useRef(clampedActive);

  // Reset manual orbit yaw smoothly whenever activeStage changes externally/via click
  useEffect(() => {
    if (prevActiveRef.current !== clampedActive) {
      prevActiveRef.current = clampedActive;
      targetUserYawRef.current = 0;
    }
  }, [clampedActive]);

  // Listen to prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      reducedMotionRef.current = mq.matches;
      setPrefersReducedMotion(mq.matches);
    };
    sync();
    if (mq.addEventListener) {
      mq.addEventListener('change', sync);
      return () => mq.removeEventListener('change', sync);
    }
    mq.addListener(sync);
    return () => mq.removeListener(sync);
  }, []);

  // Update theme palette dynamically on existing WebGL scene
  useEffect(() => {
    const runtime = runtimeRef.current;
    if (!runtime) return;
    const palette = getMatteThemePalette(theme);
    runtime.scene.background = new THREE.Color(palette.sceneBg);
    runtime.hemiLight.color.setHex(palette.hemiSky);
    runtime.hemiLight.groundColor.setHex(palette.hemiGround);
    runtime.keyLight.color.setHex(palette.keyLight);
    runtime.fillLight.color.setHex(palette.fillLight);
    runtime.rimLight.color.setHex(palette.rimLight);
    applyPaletteToMaterials(runtime.materials, palette);
  }, [theme]);

  const handleSelectStage = useCallback((idx: number) => {
    targetUserYawRef.current = 0;
    onSelectStageRef.current(idx);
  }, []);

  const handleResetView = useCallback(() => {
    targetUserYawRef.current = 0;
    targetUserPitchRef.current = BASE_PITCH;
    hoverParallaxRef.current = { x: 0, y: 0 };
  }, []);

  // Initialize WebGL renderer, ResizeObserver, pointer drag orbit, raycasting & cleanup
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      const gl =
        canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }) ||
        canvas.getContext('webgl', { antialias: true, alpha: false });
      if (!gl) {
        setWebglUnavailable(true);
        return;
      }
      renderer = new THREE.WebGLRenderer({
        canvas,
        context: gl,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;

    const runtime = buildDioramaScene(themeRef.current);
    runtime.renderer = renderer;
    runtimeRef.current = runtime;

    // Set initial rotation immediately so initial render frames activeStage cleanly
    currentFocusYawRef.current = -activeStageRef.current * (Math.PI / 2);
    runtime.dioramaGroup.rotation.y = currentFocusYawRef.current;

    const updateSize = () => {
      const width = Math.max(container.clientWidth, 1);
      const height = Math.max(container.clientHeight, 1);
      const aspect = width / height;
      const zoomFactor = aspect < 1.18 ? 1.18 / Math.max(aspect, 0.7) : 1;
      runtime.camera.aspect = aspect;
      runtime.camera.position.set(0, 4.35 * zoomFactor, 7.65 * zoomFactor);
      runtime.camera.lookAt(0, 0.38, 0);
      runtime.camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
    };
    updateSize();

    const resizeObserver = new ResizeObserver(() => {
      updateSize();
    });
    resizeObserver.observe(container);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);

    // Raycasting & Pointer orbit state
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const hitTargets = runtime.pedestals.map((p) => p.hitGroup);

    let pointerDown = false;
    let activePointerId: number | null = null;
    let lastClientX = 0;
    let lastClientY = 0;
    let totalDragDist = 0;

    const pickStageIndex = (clientX: number, clientY: number): number | null => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, runtime.camera);
      const hits = raycaster.intersectObjects(hitTargets, true);
      for (const hit of hits) {
        const idx = hit.object.userData.stageIndex;
        if (typeof idx === 'number') {
          return idx;
        }
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      pointerDown = true;
      activePointerId = e.pointerId;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      totalDragDist = 0;
      setIsDragging(true);
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unsupported
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        hoverParallaxRef.current = { x: nx, y: ny };
      }

      if (pointerDown && e.pointerId === activePointerId) {
        const dx = e.clientX - lastClientX;
        const dy = e.clientY - lastClientY;
        lastClientX = e.clientX;
        lastClientY = e.clientY;
        totalDragDist += Math.hypot(dx, dy);

        targetUserYawRef.current += dx * 0.0085;
        targetUserPitchRef.current = Math.max(
          MIN_PITCH,
          Math.min(MAX_PITCH, targetUserPitchRef.current + dy * 0.006),
        );
        return;
      }

      const hitIdx = pickStageIndex(e.clientX, e.clientY);
      if (hoveredStageRef.current !== hitIdx) {
        hoveredStageRef.current = hitIdx;
        setHoveredStage(hitIdx);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!pointerDown || e.pointerId !== activePointerId) return;
      pointerDown = false;
      activePointerId = null;
      setIsDragging(false);
      try {
        if (canvas.hasPointerCapture(e.pointerId)) {
          canvas.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }

      if (totalDragDist < 6) {
        const hitIdx = pickStageIndex(e.clientX, e.clientY);
        if (hitIdx !== null) {
          handleSelectStage(hitIdx);
        }
      }
    };

    const onPointerLeave = () => {
      hoverParallaxRef.current = { x: 0, y: 0 };
      if (!pointerDown) {
        hoveredStageRef.current = null;
        setHoveredStage(null);
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('pointerleave', onPointerLeave);

    // Pre-allocated color helpers for smooth material lerping
    const tempColorA = new THREE.Color();
    const tempColorB = new THREE.Color();
    const tempEmissive = new THREE.Color();

    let rafId = 0;
    let prevTime = performance.now();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - prevTime) / 1000, 0.05);
      prevTime = now;
      const elapsed = now * 0.001;

      const reduced = reducedMotionRef.current;
      const lerpFactor = reduced ? 1 : 1 - Math.exp(-9 * dt);
      const fastLerp = reduced ? 1 : 1 - Math.exp(-12 * dt);

      const activeIdx = activeStageRef.current;
      const hoveredIdx = hoveredStageRef.current;
      const palette = getMatteThemePalette(themeRef.current);

      // Smooth shortest-angle focus toward activeStage + damped user orbit
      const desiredFocusYaw = -activeIdx * (Math.PI / 2);
      const focusDelta = shortestAngleDelta(currentFocusYawRef.current, desiredFocusYaw);
      currentFocusYawRef.current += focusDelta * lerpFactor;

      currentUserYawRef.current +=
        (targetUserYawRef.current - currentUserYawRef.current) * lerpFactor;
      currentUserPitchRef.current +=
        (targetUserPitchRef.current - currentUserPitchRef.current) * lerpFactor;

      const parallaxYaw = reduced ? 0 : hoverParallaxRef.current.x * 0.032;
      const parallaxPitch = reduced ? 0 : hoverParallaxRef.current.y * 0.024;
      const idleSway = reduced ? 0 : Math.sin(elapsed * 0.65) * 0.022;

      runtime.dioramaGroup.rotation.y =
        currentFocusYawRef.current + currentUserYawRef.current + parallaxYaw + idleSway;
      runtime.dioramaGroup.rotation.x = currentUserPitchRef.current + parallaxPitch;

      // Subtle hub collar rotation & gentle emblem lift
      if (!reduced) {
        runtime.collarRing.rotation.z = elapsed * 0.22;
        runtime.hubGroup.position.y = 0.2 + Math.sin(elapsed * 1.4) * 0.012;
      } else {
        runtime.hubGroup.position.y = 0.2;
      }

      // Per-pedestal elevation, subtle float, and matte accent ring/track tinting
      for (const ped of runtime.pedestals) {
        const isActive = ped.index === activeIdx;
        const isHovered = ped.index === hoveredIdx;

        const targetLift = isActive ? 0.11 : isHovered ? 0.055 : 0;
        ped.liftGroup.position.y += (targetLift - ped.liftGroup.position.y) * fastLerp;

        const targetScale = isActive ? 1.04 : isHovered ? 1.02 : 1;
        ped.liftGroup.scale.x += (targetScale - ped.liftGroup.scale.x) * fastLerp;
        ped.liftGroup.scale.y += (targetScale - ped.liftGroup.scale.y) * fastLerp;
        ped.liftGroup.scale.z += (targetScale - ped.liftGroup.scale.z) * fastLerp;

        const totemFloat = !reduced && isActive ? Math.sin(elapsed * 2.1) * 0.024 : 0;
        const targetTotemY = 0.24 + totemFloat;
        ped.totemGroup.position.y += (targetTotemY - ped.totemGroup.position.y) * fastLerp;

        const targetTotemRotY = !reduced && isActive ? Math.sin(elapsed * 1.05) * 0.1 : 0;
        ped.totemGroup.rotation.y += (targetTotemRotY - ped.totemGroup.rotation.y) * fastLerp;

        // Ring & connector track tinting (Spruce active, Terracotta hover, neutral inactive)
        const ringTargetHex = isActive
          ? palette.spruce
          : isHovered
            ? palette.terracotta
            : palette.radarGroove;
        tempColorA.setHex(ringTargetHex);
        runtime.materials.stageRings[ped.index].color.lerp(tempColorA, fastLerp);

        const emissiveHex = isActive ? palette.spruce : isHovered ? palette.terracotta : 0x000000;
        tempEmissive.setHex(emissiveHex);
        runtime.materials.stageRings[ped.index].emissive.lerp(tempEmissive, fastLerp);
        const targetEmissiveIntensity = isActive ? 0.09 : isHovered ? 0.06 : 0;
        runtime.materials.stageRings[ped.index].emissiveIntensity +=
          (targetEmissiveIntensity - runtime.materials.stageRings[ped.index].emissiveIntensity) *
          fastLerp;

        const trackTargetHex = isActive
          ? palette.spruce
          : isHovered
            ? palette.terracotta
            : palette.trackInactive;
        tempColorB.setHex(trackTargetHex);
        runtime.materials.stageTracks[ped.index].color.lerp(tempColorB, fastLerp);

        const pipTargetHex = isActive
          ? palette.terracotta
          : isHovered
            ? palette.coral
            : palette.radarGroove;
        tempColorA.setHex(pipTargetHex);
        runtime.materials.stagePips[ped.index].color.lerp(tempColorA, fastLerp);
      }

      renderer.render(runtime.scene, runtime.camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      disposeSceneResources(runtime.scene);
      renderer.dispose();
      runtimeRef.current = null;
    };
  }, [handleSelectStage]);

  const stageButtons = useMemo(
    () => safeStages.slice(0, 4),
    [safeStages],
  );

  const cursorClass = isDragging
    ? 'cursor-grabbing'
    : hoveredStage !== null
      ? 'cursor-pointer'
      : 'cursor-grab';

  return (
    <div
      ref={containerRef}
      className={`relative h-[380px] w-full overflow-hidden rounded-3xl border border-stoneborder-light bg-sand-light shadow-card dark:border-stoneborder-dark dark:bg-canvas-dark sm:h-[430px] ${className}`}
      data-testid="craftbridge-3d-scene"
    >
      {webglUnavailable ? (
        <StaticMatteFallback
          stages={stageButtons}
          activeStage={clampedActive}
          onSelectStage={onSelectStage}
          theme={theme}
        />
      ) : (
        <canvas
          ref={canvasRef}
          className={`block h-full w-full touch-none select-none ${cursorClass}`}
          aria-label={`Interactive 3D verification hub showing stage ${currentStage.stepNumber}: ${currentStage.title}`}
        />
      )}

      {/* Top HUD Overlay */}
      <div className="pointer-events-none absolute inset-x-3.5 top-3.5 flex items-start justify-between gap-2 sm:inset-x-4 sm:top-4">
        <div className="pointer-events-auto inline-flex max-w-[68%] items-center gap-2 rounded-2xl border border-stoneborder-light bg-surface-light/95 px-3 py-1.5 text-xs font-semibold text-[#1C1917] shadow-soft dark:border-stoneborder-dark dark:bg-surface-dark/95 dark:text-[#F5F2EC]">
          <span
            className="h-2 w-2 shrink-0 rounded-full bg-spruce dark:bg-spruce-mint"
            aria-hidden="true"
          />
          <span className="truncate font-display">
            0{currentStage.stepNumber} &middot; {currentStage.shortLabel}
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          {!webglUnavailable && (
            <span
              className="hidden items-center gap-1.5 rounded-xl border border-stoneborder-light bg-surface-light/90 px-2.5 py-1.5 text-[11px] font-medium text-[#57534E] dark:border-stoneborder-dark dark:bg-surface-dark/90 dark:text-[#A8A29E] sm:inline-flex"
              aria-hidden="true"
            >
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.4" strokeDasharray="2.5 2" />
                <circle cx="8" cy="8" r="1.8" fill="currentColor" />
              </svg>
              Drag to orbit
            </span>
          )}
          {!webglUnavailable && (
            <button
              type="button"
              onClick={handleResetView}
              className="rounded-xl border border-stoneborder-light bg-surface-light/95 px-2.5 py-1.5 text-[11px] font-semibold text-[#1C1917] shadow-soft transition-colors hover:border-spruce hover:bg-sand-light dark:border-stoneborder-dark dark:bg-surface-dark/95 dark:text-[#F5F2EC] dark:hover:border-spruce-mint dark:hover:bg-sand-dark"
            >
              Reset View
            </button>
          )}
        </div>
      </div>

      {/* Bottom HUD Overlay: Stage Pills 1..4 + Active Metric */}
      <div className="pointer-events-none absolute inset-x-3.5 bottom-3.5 flex flex-wrap items-center justify-between gap-2 sm:inset-x-4 sm:bottom-4">
        <div
          className="pointer-events-auto inline-flex items-center gap-1 rounded-2xl border border-stoneborder-light bg-surface-light/95 p-1 shadow-soft dark:border-stoneborder-dark dark:bg-surface-dark/95"
          role="group"
          aria-label="Verification workflow stages"
        >
          {stageButtons.map((stage, idx) => {
            const isActive = idx === clampedActive;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => handleSelectStage(idx)}
                aria-pressed={isActive}
                aria-label={`Stage ${stage.stepNumber}: ${stage.title}`}
                title={`${stage.stepNumber}. ${stage.title}`}
                className={`inline-flex h-8 min-w-[2.15rem] items-center justify-center rounded-xl px-2.5 font-mono text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-spruce text-[#FAF8F5] shadow-soft dark:bg-spruce-mint dark:text-[#0B1F17]'
                    : 'text-[#57534E] hover:bg-sand-light hover:text-[#1C1917] dark:text-[#A8A29E] dark:hover:bg-sand-dark dark:hover:text-[#F5F2EC]'
                }`}
              >
                {stage.stepNumber}
              </button>
            );
          })}
        </div>

        <div className="pointer-events-auto inline-flex items-center gap-2 rounded-2xl border border-stoneborder-light bg-surface-light/95 px-3 py-1.5 text-[11px] font-semibold text-terracotta shadow-soft dark:border-stoneborder-dark dark:bg-surface-dark/95 dark:text-terracotta-coral">
          <span>{currentStage.metricLabel}</span>
          {prefersReducedMotion && (
            <span className="border-l border-stoneborder-light pl-2 text-[10px] text-[#57534E] dark:border-stoneborder-dark dark:text-[#A8A29E]">
              Reduced motion
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

interface StaticMatteFallbackProps {
  stages: CraftBridgeStageInfo[];
  activeStage: number;
  onSelectStage: (index: number) => void;
  theme: 'light' | 'dark';
}

const StaticMatteFallback: React.FC<StaticMatteFallbackProps> = ({
  stages,
  activeStage,
  onSelectStage,
  theme,
}) => {
  const isDark = theme === 'dark';
  const ringStroke = isDark ? '#3A342E' : '#D5CCC0';
  const deckFill = isDark ? '#262320' : '#FAF8F5';
  const baseFill = isDark ? '#1C1A18' : '#E4DDD2';
  const spruceFill = isDark ? '#2DA082' : '#165B4A';
  const terraFill = isDark ? '#E06A46' : '#C24E2B';

  const active = stages[activeStage] ?? stages[0];

  return (
    <div className="flex h-full w-full flex-col items-center justify-center p-6 pb-16 pt-14 text-center">
      <svg
        viewBox="0 0 320 200"
        className="h-48 w-full max-w-[300px]"
        role="img"
        aria-label={`CraftBridge verification hub diagram highlighting ${active?.title ?? 'Stage 1'}`}
      >
        <ellipse cx="160" cy="116" rx="126" ry="58" fill={baseFill} />
        <ellipse cx="160" cy="108" rx="112" ry="50" fill={deckFill} stroke={ringStroke} strokeWidth="2" />
        <ellipse cx="160" cy="108" rx="76" ry="34" fill="none" stroke={ringStroke} strokeWidth="1.5" strokeDasharray="5 4" />
        <rect x="134" y="84" width="52" height="38" rx="14" fill={spruceFill} />
        <path d="M148 104L156 112L173 95" stroke="#FAF8F5" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />

        {stages.slice(0, 4).map((stage, idx) => {
          const coords: [number, number][] = [
            [160, 152],
            [252, 108],
            [160, 62],
            [68, 108],
          ];
          const [cx, cy] = coords[idx] ?? [160, 108];
          const isSelected = idx === activeStage;
          return (
            <g
              key={stage.id}
              onClick={() => onSelectStage(idx)}
              className="cursor-pointer"
            >
              <circle
                cx={cx}
                cy={cy}
                r={isSelected ? 19 : 15}
                fill={isSelected ? terraFill : baseFill}
                stroke={isSelected ? spruceFill : ringStroke}
                strokeWidth="2.5"
              />
              <text
                x={cx}
                y={cy + 4}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill={isSelected ? '#FAF8F5' : isDark ? '#F5F2EC' : '#1C1917'}
              >
                {stage.stepNumber}
              </text>
            </g>
          );
        })}
      </svg>

      {active && (
        <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
          {active.desc}
        </p>
      )}
    </div>
  );
};
