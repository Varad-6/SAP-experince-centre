'use client';

import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { ArchitectureTopologyData, TopologyNodeData } from '@/lib/schema';

export type CameraPreset = 'overview' | 'tier1' | 'tier2' | 'tier3';

export interface Architecture3DSceneProps {
  topology: ArchitectureTopologyData;
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
  activeNodeIds: string[];
  activePreset: CameraPreset;
  isExploded: boolean;
  isFlowPaused: boolean;
  onFallbackTo2D?: () => void;
}

interface NodePosition3D {
  node: TopologyNodeData;
  x: number;
  z: number;
}

const COMPACT_SPREAD = 1.45;
const EXPLODED_SPREAD = 2.45;

function getTierY(tier: 1 | 2 | 3, spread: number): number {
  if (tier === 1) return spread;
  if (tier === 2) return 0;
  return -spread;
}

function getCameraGoal(preset: CameraPreset, spread: number): { pos: THREE.Vector3; target: THREE.Vector3 } {
  switch (preset) {
    case 'tier1':
      return { pos: new THREE.Vector3(5.6, spread + 2.3, 6.2), target: new THREE.Vector3(0, spread, 0) };
    case 'tier2':
      return { pos: new THREE.Vector3(5.8, 2.2, 6.4), target: new THREE.Vector3(0, 0, 0) };
    case 'tier3':
      return { pos: new THREE.Vector3(5.6, -spread + 2.4, 6.2), target: new THREE.Vector3(0, -spread, 0) };
    case 'overview':
    default:
      return { pos: new THREE.Vector3(7.4, spread * 0.65 + 3.5, 9.3), target: new THREE.Vector3(0, -0.05, 0) };
  }
}

export const Architecture3DScene: React.FC<Architecture3DSceneProps> = ({
  topology,
  selectedNodeId,
  onSelectNode,
  activeNodeIds,
  activePreset,
  isExploded,
  isFlowPaused,
  onFallbackTo2D,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const pinRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const boundaryRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Refs synced cleanly into the RAF loop without re-creating the WebGL context
  const selectedRef = useRef(selectedNodeId);
  const activeNodesRef = useRef(activeNodeIds);
  const hoveredRef = useRef(hoveredId);
  const explodedRef = useRef(isExploded);
  const pausedRef = useRef(isFlowPaused);
  const presetTriggerRef = useRef<{ preset: CameraPreset; version: number }>({
    preset: activePreset,
    version: 0,
  });

  useEffect(() => {
    selectedRef.current = selectedNodeId;
  }, [selectedNodeId]);

  useEffect(() => {
    activeNodesRef.current = activeNodeIds;
  }, [activeNodeIds]);

  useEffect(() => {
    hoveredRef.current = hoveredId;
  }, [hoveredId]);

  useEffect(() => {
    explodedRef.current = isExploded;
  }, [isExploded]);

  useEffect(() => {
    pausedRef.current = isFlowPaused;
  }, [isFlowPaused]);

  useEffect(() => {
    presetTriggerRef.current = {
      preset: activePreset,
      version: presetTriggerRef.current.version + 1,
    };
  }, [activePreset]);

  const onSelectNodeRef = useRef(onSelectNode);
  useEffect(() => {
    onSelectNodeRef.current = onSelectNode;
  }, [onSelectNode]);

  // Deterministic X/Z layout per tier so 2-4 nodes sit cleanly balanced on each plane
  const nodeLayout = useMemo<NodePosition3D[]>(() => {
    const byTier: Record<1 | 2 | 3, TopologyNodeData[]> = { 1: [], 2: [], 3: [] };
    topology.nodes.forEach((n) => byTier[n.tier].push(n));

    const result: NodePosition3D[] = [];
    ([1, 2, 3] as const).forEach((tier) => {
      const list = byTier[tier];
      const count = list.length;
      const span = count <= 2 ? 3.8 : 6.4;
      list.forEach((node, idx) => {
        const x = count === 1 ? 0 : -span / 2 + (idx * span) / (count - 1);
        // Orthogonal depth stagger per tier separates screen projections of vertical neighbors
        const z =
          tier === 2
            ? idx % 2 === 0
              ? 0.72
              : -0.68
            : tier === 1
              ? idx === 1
                ? -0.62
                : 0.48
              : idx === 1
                ? 0.58
                : -0.46;
        result.push({ node, x, z });
      });
    });
    return result;
  }, [topology.nodes]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('WebGL 3D context is unavailable in this browser environment.');
      return;
    }

    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 260);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('3D WebGL context was interrupted.');
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#F4F7FB');

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    const initialSpread = explodedRef.current ? EXPLODED_SPREAD : COMPACT_SPREAD;
    const initGoal = getCameraGoal(presetTriggerRef.current.preset, initialSpread);
    camera.position.copy(initGoal.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !prefersReducedMotion;
    controls.dampingFactor = 0.08;
    controls.target.copy(initGoal.target);
    controls.minDistance = 4.6;
    controls.maxDistance = 15.5;
    controls.maxPolarAngle = Math.PI * 0.58;
    controls.minPolarAngle = Math.PI * 0.12;
    controls.update();

    let userInteracting = false;
    let lastHandledPresetVersion = presetTriggerRef.current.version;
    let cameraAnimating = false;
    const desiredCamPos = initGoal.pos.clone();
    const desiredTarget = initGoal.target.clone();

    const onControlStart = () => {
      userInteracting = true;
      cameraAnimating = false;
    };
    const onControlEnd = () => {
      userInteracting = false;
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('end', onControlEnd);

    // Balanced studio lighting for Editorial Quartz surfaces
    const hemiLight = new THREE.HemisphereLight('#FFFFFF', '#CBD5E1', 1.35);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFFFFF', 1.1);
    keyLight.position.set(7, 12, 8);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#D2E7FD', 0.55);
    fillLight.position.set(-7, 4, -6);
    scene.add(fillLight);

    // Disposables registry
    const disposables: Array<{ dispose: () => void }> = [];
    const register = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    // Build 3 architectural tier slabs
    const tierGroups: Record<1 | 2 | 3, THREE.Group> = {
      1: new THREE.Group(),
      2: new THREE.Group(),
      3: new THREE.Group(),
    };
    ([1, 2, 3] as const).forEach((t) => {
      tierGroups[t].position.y = getTierY(t, initialSpread);
      scene.add(tierGroups[t]);
    });

    const slabGeo = register(new RoundedBoxGeometry(8.8, 0.14, 3.6, 3, 0.05));
    const slabConfigs: Record<1 | 2 | 3, { fill: string; edge: string }> = {
      1: { fill: '#FFF7ED', edge: '#B25900' },
      2: { fill: '#EBF4FE', edge: '#0070F2' },
      3: { fill: '#ECFDF5', edge: '#107E3E' },
    };

    ([1, 2, 3] as const).forEach((tier) => {
      const cfg = slabConfigs[tier];
      const mat = register(
        new THREE.MeshStandardMaterial({
          color: cfg.fill,
          roughness: 0.72,
          metalness: 0.05,
        })
      );
      const slabMesh = new THREE.Mesh(slabGeo, mat);
      tierGroups[tier].add(slabMesh);

      const edgesGeo = register(new THREE.EdgesGeometry(slabGeo, 35));
      const edgeMat = register(
        new THREE.LineBasicMaterial({
          color: cfg.edge,
          transparent: true,
          opacity: tier === 2 ? 0.55 : 0.45,
        })
      );
      const wireframe = new THREE.LineSegments(edgesGeo, edgeMat);
      tierGroups[tier].add(wireframe);
    });

    // Clean Core Boundary marker plane between Tier 2 and Tier 3
    const boundaryGroup = new THREE.Group();
    boundaryGroup.position.y = -initialSpread / 2;
    scene.add(boundaryGroup);

    const boundaryPlaneGeo = register(new THREE.PlaneGeometry(9.0, 3.8));
    const boundaryPlaneMat = register(
      new THREE.MeshBasicMaterial({
        color: '#107E3E',
        transparent: true,
        opacity: 0.045,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const boundaryPlane = new THREE.Mesh(boundaryPlaneGeo, boundaryPlaneMat);
    boundaryPlane.rotation.x = -Math.PI / 2;
    boundaryGroup.add(boundaryPlane);

    const boundaryRectPts = [
      new THREE.Vector3(-4.5, 0, -1.9),
      new THREE.Vector3(4.5, 0, -1.9),
      new THREE.Vector3(4.5, 0, 1.9),
      new THREE.Vector3(-4.5, 0, 1.9),
      new THREE.Vector3(-4.5, 0, -1.9),
    ];
    const boundaryLineGeo = register(new THREE.BufferGeometry().setFromPoints(boundaryRectPts));
    const boundaryLineMat = register(
      new THREE.LineDashedMaterial({
        color: '#107E3E',
        dashSize: 0.25,
        gapSize: 0.14,
        transparent: true,
        opacity: 0.55,
      })
    );
    const boundaryOutline = new THREE.Line(boundaryLineGeo, boundaryLineMat);
    boundaryOutline.computeLineDistances();
    boundaryGroup.add(boundaryOutline);

    // Build interactive 3D node blocks
    const nodeGeo = register(new RoundedBoxGeometry(1.55, 0.42, 1.05, 3, 0.06));
    const nodeMeshes: Array<{
      id: string;
      tier: 1 | 2 | 3;
      baseX: number;
      baseZ: number;
      mesh: THREE.Mesh;
      mat: THREE.MeshStandardMaterial;
      edgeMat: THREE.LineBasicMaterial;
    }> = [];

    const interactiveMeshTargets: THREE.Mesh[] = [];
    const nodePosMap: Record<string, NodePosition3D> = {};

    nodeLayout.forEach((item) => {
      nodePosMap[item.node.id] = item;
      const defaultColor =
        item.node.tier === 2 ? '#0070F2' : item.node.tier === 1 ? '#B25900' : '#107E3E';
      const mat = register(
        new THREE.MeshStandardMaterial({
          color: defaultColor,
          roughness: 0.38,
          metalness: 0.12,
        })
      );
      const mesh = new THREE.Mesh(nodeGeo, mat);
      mesh.position.set(item.x, 0.28, item.z);
      mesh.userData = { nodeId: item.node.id };

      const nodeEdgeGeo = register(new THREE.EdgesGeometry(nodeGeo, 35));
      const edgeMat = register(
        new THREE.LineBasicMaterial({
          color: '#FFFFFF',
          transparent: true,
          opacity: 0.4,
        })
      );
      const nodeWire = new THREE.LineSegments(nodeEdgeGeo, edgeMat);
      mesh.add(nodeWire);

      tierGroups[item.node.tier].add(mesh);
      interactiveMeshTargets.push(mesh);
      nodeMeshes.push({
        id: item.node.id,
        tier: item.node.tier,
        baseX: item.x,
        baseZ: item.z,
        mesh,
        mat,
        edgeMat,
      });
    });

    // Edge conduits & flowing signal dots
    const conduitGroup = new THREE.Group();
    scene.add(conduitGroup);

    interface ConduitRecord {
      from: string;
      to: string;
      mesh: THREE.Mesh;
      mat: THREE.MeshStandardMaterial;
      pulse: THREE.Mesh;
      pulseMat: THREE.MeshBasicMaterial;
      curve: THREE.CatmullRomCurve3 | null;
      offset: number;
    }

    const pulseGeo = register(new THREE.SphereGeometry(0.065, 12, 12));
    const conduits: ConduitRecord[] = topology.edges.map((edge, idx) => {
      const mat = register(
        new THREE.MeshStandardMaterial({
          color: '#94A3B8',
          roughness: 0.4,
          transparent: true,
          opacity: 0.32,
        })
      );
      const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat);
      conduitGroup.add(mesh);

      const pulseMat = register(
        new THREE.MeshBasicMaterial({
          color: '#0070F2',
          transparent: true,
          opacity: 0,
        })
      );
      const pulse = new THREE.Mesh(pulseGeo, pulseMat);
      pulse.visible = false;
      conduitGroup.add(pulse);

      return {
        from: edge.from,
        to: edge.to,
        mesh,
        mat,
        pulse,
        pulseMat,
        curve: null,
        offset: (idx * 0.23) % 1,
      };
    });

    const rebuildConduits = (spread: number) => {
      conduits.forEach((c) => {
        const a = nodePosMap[c.from];
        const b = nodePosMap[c.to];
        if (!a || !b) return;

        const p1 = new THREE.Vector3(a.x, getTierY(a.node.tier, spread) + 0.28, a.z);
        const p2 = new THREE.Vector3(b.x, getTierY(b.node.tier, spread) + 0.28, b.z);
        const mid = p1.clone().add(p2).multiplyScalar(0.5);
        // Gentle lateral/forward bow so multi-tier pipes stay separated cleanly
        if (a.node.tier !== b.node.tier) {
          mid.z += 0.35;
        } else {
          mid.y += 0.42;
        }
        const curve = new THREE.CatmullRomCurve3([p1, mid, p2]);
        c.curve = curve;

        const oldGeo = c.mesh.geometry;
        c.mesh.geometry = new THREE.TubeGeometry(curve, 24, 0.026, 8, false);
        oldGeo.dispose();
      });
    };

    rebuildConduits(initialSpread);

    // Raycaster for direct 3D block picking + hover cursor
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const updatePointer = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const handlePointerMove = (e: PointerEvent) => {
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveMeshTargets, false);
      const hitId = hits.length > 0 ? (hits[0].object.userData.nodeId as string) : null;
      if (hitId !== hoveredRef.current) {
        hoveredRef.current = hitId;
        setHoveredId(hitId);
      }
      renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return; // Ignore orbit drag releases
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveMeshTargets, false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.nodeId as string;
        onSelectNodeRef.current(hitId);
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    // ResizeObserver keeps 3D aspect ratio exact inside modal
    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 300);
      const h = Math.max(container.clientHeight, 260);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // Animation loop
    let currentSpread = initialSpread;
    let rafId = 0;
    let lastTime = performance.now();
    let flowClock = 0;
    const tempVec = new THREE.Vector3();

    const colorSelected = new THREE.Color('#0F172A');
    const colorActiveT2 = new THREE.Color('#0058C2');
    const colorActiveT13 = new THREE.Color('#0F172A');
    const colorDimmed = new THREE.Color('#CBD5E1');
    const colorDefaultT1 = new THREE.Color('#B25900');
    const colorDefaultT2 = new THREE.Color('#0070F2');
    const colorDefaultT3 = new THREE.Color('#107E3E');
    const colorHover = new THREE.Color('#0084FF');
    const conduitInactive = new THREE.Color('#94A3B8');
    const conduitActive = new THREE.Color('#0070F2');

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      // 1. Explode/Collapse spread interpolation
      const targetSpread = explodedRef.current ? EXPLODED_SPREAD : COMPACT_SPREAD;
      if (Math.abs(currentSpread - targetSpread) > 0.004) {
        currentSpread = prefersReducedMotion
          ? targetSpread
          : THREE.MathUtils.lerp(currentSpread, targetSpread, 0.14);
        ([1, 2, 3] as const).forEach((t) => {
          tierGroups[t].position.y = getTierY(t, currentSpread);
        });
        boundaryGroup.position.y = -currentSpread / 2;
        rebuildConduits(currentSpread);
      }

      // 2. Smooth camera preset glide (unless user grabbed orbit)
      if (presetTriggerRef.current.version !== lastHandledPresetVersion) {
        lastHandledPresetVersion = presetTriggerRef.current.version;
        const goal = getCameraGoal(presetTriggerRef.current.preset, targetSpread);
        desiredCamPos.copy(goal.pos);
        desiredTarget.copy(goal.target);
        cameraAnimating = !userInteracting;
      }
      if (cameraAnimating && !userInteracting) {
        if (prefersReducedMotion) {
          camera.position.copy(desiredCamPos);
          controls.target.copy(desiredTarget);
          cameraAnimating = false;
        } else {
          camera.position.lerp(desiredCamPos, 0.1);
          controls.target.lerp(desiredTarget, 0.1);
          if (camera.position.distanceTo(desiredCamPos) < 0.03) {
            cameraAnimating = false;
          }
        }
      }

      controls.update();

      // 3. Node visual hierarchy state
      const activeSet = new Set(activeNodesRef.current);
      const hasFlowFilter = activeSet.size > 0;
      const selId = selectedRef.current;
      const hovId = hoveredRef.current;

      nodeMeshes.forEach((n) => {
        const isSel = n.id === selId;
        const isHov = n.id === hovId;
        const isInFlow = activeSet.has(n.id);

        const targetY = isSel ? 0.42 : isHov ? 0.35 : 0.28;
        n.mesh.position.y = prefersReducedMotion
          ? targetY
          : THREE.MathUtils.lerp(n.mesh.position.y, targetY, 0.18);

        let targetColor =
          n.tier === 2 ? colorDefaultT2 : n.tier === 1 ? colorDefaultT1 : colorDefaultT3;
        if (isSel) {
          targetColor = colorSelected;
        } else if (isHov) {
          targetColor = colorHover;
        } else if (hasFlowFilter) {
          targetColor = isInFlow
            ? n.tier === 2
              ? colorActiveT2
              : colorActiveT13
            : colorDimmed;
        }
        n.mat.color.lerp(targetColor, prefersReducedMotion ? 1 : 0.18);
        n.edgeMat.opacity = isSel ? 0.95 : isInFlow ? 0.75 : hasFlowFilter ? 0.2 : 0.45;
      });

      // 4. Conduit highlight + animated flow signals
      if (!pausedRef.current && !prefersReducedMotion) {
        flowClock = (flowClock + dt * 0.42) % 1000;
      }

      conduits.forEach((c) => {
        const edgeHighlighted = hasFlowFilter
          ? activeSet.has(c.from) && activeSet.has(c.to)
          : selId
            ? c.from === selId || c.to === selId
            : false;

        c.mat.color.copy(edgeHighlighted ? conduitActive : conduitInactive);
        c.mat.opacity = edgeHighlighted ? 0.88 : hasFlowFilter || selId ? 0.14 : 0.34;

        if (edgeHighlighted && c.curve && !prefersReducedMotion) {
          c.pulse.visible = true;
          c.pulseMat.opacity = 0.95;
          const t = (flowClock + c.offset) % 1;
          c.curve.getPointAt(t, c.pulse.position);
        } else {
          c.pulse.visible = false;
        }
      });

      renderer.render(scene, camera);

      // 5. Project 3D node centers to crisp HTML buttons directly via DOM refs (no React re-render)
      const w = container.clientWidth;
      const h = container.clientHeight;
      nodeMeshes.forEach((n) => {
        const btn = pinRefs.current[n.id];
        if (!btn) return;
        tempVec.set(
          n.baseX,
          getTierY(n.tier, currentSpread) + n.mesh.position.y + 0.3,
          n.baseZ
        );
        tempVec.project(camera);
        if (tempVec.z > 1) {
          btn.style.opacity = '0';
          btn.style.pointerEvents = 'none';
          return;
        }
        const px = (tempVec.x * 0.5 + 0.5) * w;
        const py = (-tempVec.y * 0.5 + 0.5) * h;
        btn.style.opacity = '1';
        btn.style.pointerEvents = 'auto';
        btn.style.transform = `translate3d(${Math.round(px)}px, ${Math.round(py)}px, 0) translate(-50%, -100%)`;
      });

      if (boundaryRef.current) {
        tempVec.set(3.9, -currentSpread / 2, 1.65);
        tempVec.project(camera);
        if (tempVec.z <= 1) {
          const bx = (tempVec.x * 0.5 + 0.5) * w;
          const by = (-tempVec.y * 0.5 + 0.5) * h;
          boundaryRef.current.style.opacity = '1';
          boundaryRef.current.style.transform = `translate3d(${Math.round(bx)}px, ${Math.round(by)}px, 0) translate(-100%, -50%)`;
        } else {
          boundaryRef.current.style.opacity = '0';
        }
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('end', onControlEnd);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      conduits.forEach((c) => c.mesh.geometry.dispose());
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [nodeLayout, topology.edges]);

  if (webglError) {
    return (
      <div className="w-full h-full min-h-[300px] rounded-xl border border-slate-200 bg-slate-50 flex flex-col items-center justify-center p-6 text-center gap-3">
        <p className="text-sm font-semibold text-[var(--navy)]">
          3D Topology Renderer Unavailable
        </p>
        <p className="text-xs text-[var(--text-dim)] max-w-md">
          {webglError} Switch to the Structured View to inspect all 3 Clean Core architecture tiers and provisioned SAP cloud services.
        </p>
        {onFallbackTo2D && (
          <button
            type="button"
            onClick={onFallbackTo2D}
            className="btn btn-primary text-xs min-h-[44px] px-4"
          >
            Open Structured View
          </button>
        )}
      </div>
    );
  }

  const activeSet = new Set(activeNodeIds);

  return (
    <div className="relative w-full h-full min-h-[260px] rounded-xl border border-slate-200 bg-[#F4F7FB] overflow-hidden select-none">
      {/* Three.js WebGL Mount */}
      <div
        ref={mountRef}
        className="w-full h-full touch-none"
        aria-label="Interactive 3D 3-tier Clean Core architecture topology. Drag to rotate, scroll to zoom, or tab to nodes."
      />

      {/* Projected Accessible HTML Node Pins */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {topology.nodes.map((node) => {
          const isSelected = selectedNodeId === node.id;
          const isActive = activeSet.has(node.id);
          const isDimmed = activeSet.size > 0 && !isActive && !isSelected;

          return (
            <button
              key={node.id}
              ref={(el) => {
                pinRefs.current[node.id] = el;
              }}
              type="button"
              onClick={() => onSelectNode(node.id)}
              onMouseEnter={() => setHoveredId(node.id)}
              onMouseLeave={() => setHoveredId((prev) => (prev === node.id ? null : prev))}
              aria-pressed={isSelected}
              aria-label={`Tier ${node.tier}: ${node.label} (${node.sublabel})`}
              className={`pointer-events-auto absolute top-0 left-0 px-2 py-0.5 rounded-md border text-[10.5px] font-semibold whitespace-nowrap shadow-xs transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--brand)] ${
                isSelected
                  ? 'bg-[var(--brand)] text-white border-[var(--brand-600)] z-20'
                  : isActive
                    ? 'bg-white text-[var(--navy)] border-[var(--brand)] z-10'
                    : isDimmed
                      ? 'bg-white/75 text-slate-400 border-slate-200/80 z-0'
                      : 'bg-white/95 text-[var(--navy)] border-slate-300 hover:border-[var(--brand)] z-10'
              }`}
            >
              <span>{node.label}</span>
            </button>
          );
        })}

        {/* Projected Clean Core Boundary Marker */}
        <div
          ref={boundaryRef}
          aria-hidden="true"
          className="absolute top-0 left-0 px-2 py-0.5 rounded-md bg-[#E6F7ED]/95 border border-[#A6E9BD] text-[10px] font-semibold text-[#107E3E] whitespace-nowrap pointer-events-none shadow-2xs"
        >
          Clean Core Boundary
        </div>
      </div>

      {/* Subtle Bottom-Left Controls Hint */}
      <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-md bg-white/90 border border-slate-200 text-[11px] font-medium text-slate-600 pointer-events-none">
        Drag to orbit · Scroll to zoom · Click any node to inspect
      </div>
    </div>
  );
};
