'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import dynamic from 'next/dynamic';
import {
  AlertCircle,
  ArrowRight,
  Box,
  Cpu,
  Database,
  Expand,
  Layers,
  LayoutGrid,
  ListTree,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  X,
  ZoomIn,
} from 'lucide-react';
import type { ArchitectureData, TopologyNodeData } from '@/lib/schema';
import type { CameraPreset } from './Architecture3DScene';

const Architecture3DScene = dynamic(
  () => import('./Architecture3DScene').then((mod) => mod.Architecture3DScene),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#F8FAFC] p-6 text-center">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#E2E8F0] border-t-[#0070F2]" />
        <p className="text-[13px] font-medium text-[#475569]">
          Initializing 3D Clean Core topology scene...
        </p>
      </div>
    ),
  }
);

export interface ArchitectureDialogProps {
  isOpen: boolean;
  onClose: () => void;
  solutionTitle: string;
  architecture?: ArchitectureData;
}

const TIER_META: Record<
  1 | 2 | 3,
  { label: string; shortLabel: string; badgeBg: string; badgeText: string; border: string }
> = {
  1: {
    label: 'Tier 1: Experience & Channels',
    shortLabel: 'Tier 1: Channels',
    badgeBg: 'bg-[#FFF1D6]',
    badgeText: 'text-[#B25900]',
    border: 'border-[#FFD599]',
  },
  2: {
    label: 'Tier 2: SAP BTP / BDC',
    shortLabel: 'Tier 2: BTP / BDC',
    badgeBg: 'bg-[#E8F2FF]',
    badgeText: 'text-[#0064D9]',
    border: 'border-[#B8D7FF]',
  },
  3: {
    label: 'Tier 3: SAP S/4HANA Core',
    shortLabel: 'Tier 3: Core',
    badgeBg: 'bg-[#E6F7ED]',
    badgeText: 'text-[#107E3E]',
    border: 'border-[#A6E9BD]',
  },
};

const PRESET_OPTIONS: { id: CameraPreset; label: string; keyHint: string }[] = [
  { id: 'overview', label: 'Overview', keyHint: '0' },
  { id: 'tier1', label: 'Tier 1: Channels', keyHint: '1' },
  { id: 'tier2', label: 'Tier 2: BTP', keyHint: '2' },
  { id: 'tier3', label: 'Tier 3: Core', keyHint: '3' },
];

function getTierIcon(tier: 1 | 2 | 3) {
  if (tier === 1) return <LayoutGrid className="h-3.5 w-3.5" />;
  if (tier === 2) return <Cpu className="h-3.5 w-3.5" />;
  return <Database className="h-3.5 w-3.5" />;
}

export function ArchitectureDialog({
  isOpen,
  onClose,
  solutionTitle,
  architecture,
}: ArchitectureDialogProps) {
  const topology = architecture?.topology;
  const flowSteps = useMemo(() => topology?.flowSteps ?? [], [topology]);
  const hasTopology = Boolean(topology && topology.nodes.length > 0);

  const [mounted, setMounted] = useState(false);
  const [viewMode, setViewMode] = useState<'3d' | 'structured'>(hasTopology ? '3d' : 'structured');
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [activeStepIndex, setActiveStepIndex] = useState<number | null>(null);
  const [activePreset, setActivePreset] = useState<CameraPreset>('overview');
  const [isExploded, setIsExploded] = useState(false);
  const [isFlowPaused, setIsFlowPaused] = useState(false);
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Reset modal controls cleanly on open or solution change
  useEffect(() => {
    if (!isOpen) return;
    setViewMode(hasTopology ? '3d' : 'structured');
    setWebglUnavailable(false);
    setSelectedNodeId(null);
    setActiveStepIndex(null);
    setActivePreset('overview');
    setIsExploded(false);
    setIsFlowPaused(false);
    setIsZoomOpen(false);
  }, [isOpen, hasTopology, solutionTitle]);

  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      const timer = setTimeout(() => closeButtonRef.current?.focus(), 60);
      return () => clearTimeout(timer);
    } else {
      previousFocusRef.current?.focus();
    }
  }, [isOpen]);

  // Lock body scroll and wire Escape + camera keyboard shortcuts
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isZoomOpen) {
          setIsZoomOpen(false);
        } else {
          onClose();
        }
        return;
      }

      if (viewMode === '3d' && !isZoomOpen) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        if (e.key === '0') setActivePreset('overview');
        else if (e.key === '1') setActivePreset('tier1');
        else if (e.key === '2') setActivePreset('tier2');
        else if (e.key === '3') setActivePreset('tier3');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, isZoomOpen, viewMode, onClose]);

  const selectedNode: TopologyNodeData | null = useMemo(() => {
    if (!topology || !selectedNodeId) return null;
    return topology.nodes.find((n) => n.id === selectedNodeId) ?? null;
  }, [topology, selectedNodeId]);

  const sapArtifactTokens = useMemo(() => {
    if (!selectedNode?.sapArtifact) return [];
    return selectedNode.sapArtifact
      .split(/[,;|]/)
      .map((s) => s.trim())
      .filter(Boolean);
  }, [selectedNode]);

  const connectedEdges = useMemo(() => {
    if (!topology || !selectedNodeId) return { inbound: [], outbound: [] };
    const nodeById = new Map(topology.nodes.map((n) => [n.id, n]));
    const inbound = topology.edges
      .filter((e) => e.to === selectedNodeId)
      .map((e) => ({ edge: e, peer: nodeById.get(e.from) }));
    const outbound = topology.edges
      .filter((e) => e.from === selectedNodeId)
      .map((e) => ({ edge: e, peer: nodeById.get(e.to) }));
    return { inbound, outbound };
  }, [topology, selectedNodeId]);

  const activeNodeIds: string[] = useMemo(() => {
    if (activeStepIndex !== null && flowSteps[activeStepIndex]) {
      return flowSteps[activeStepIndex].activeNodes;
    }
    return [];
  }, [flowSteps, activeStepIndex]);

  const activeFlowStep =
    activeStepIndex !== null ? flowSteps[activeStepIndex] ?? null : null;

  const handleSelectFlowStep = (idx: number) => {
    if (!topology) return;
    const step = flowSteps[idx];
    if (!step) return;
    if (activeStepIndex === idx) {
      setActiveStepIndex(null);
      return;
    }
    setActiveStepIndex(idx);
    if (step.activeNodes.length > 0) {
      setSelectedNodeId(step.activeNodes[0]);
      const firstNode = topology.nodes.find((n) => n.id === step.activeNodes[0]);
      if (firstNode) {
        setActivePreset(
          firstNode.tier === 1 ? 'tier1' : firstNode.tier === 2 ? 'tier2' : 'tier3'
        );
      }
    }
  };

  const handleResetView = () => {
    setSelectedNodeId(null);
    setActiveStepIndex(null);
    setActivePreset('overview');
    setIsExploded(false);
    setIsFlowPaused(false);
  };

  const handleFallbackTo2D = () => {
    setWebglUnavailable(true);
    setViewMode('structured');
  };

  if (!isOpen || !mounted) return null;

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0F172A]/60 p-2 backdrop-blur-sm sm:p-4 lg:p-6"
        role="dialog"
        aria-modal="true"
        aria-labelledby="architecture-modal-title"
        onClick={onClose}
      >
        <div
          className="relative flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Dialog Header */}
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#0070F2] shadow-xs">
                <Layers className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <span className="inline-block rounded border border-[#B8D7FF] bg-[#E8F2FF] px-2 py-0.5 text-[11px] font-semibold text-[#0064D9]">
                  {architecture?.badge || 'Clean Core Architecture'}
                </span>
                <h2
                  id="architecture-modal-title"
                  className="mt-0.5 truncate text-[16px] font-semibold text-[#0F172A] sm:text-[18px]"
                >
                  {architecture?.title || solutionTitle}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {hasTopology && (
                <div
                  role="tablist"
                  aria-label="Architecture view mode"
                  className="inline-flex rounded-lg border border-[#E2E8F0] bg-white p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewMode === '3d'}
                    onClick={() => {
                      setWebglUnavailable(false);
                      setViewMode('3d');
                    }}
                    className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-md px-3 text-[12px] font-semibold transition-colors sm:min-h-[36px] ${
                      viewMode === '3d'
                        ? 'bg-[#0070F2] text-white'
                        : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
                    }`}
                  >
                    <Box className="h-3.5 w-3.5" />
                    <span>3D Topology</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewMode === 'structured'}
                    onClick={() => setViewMode('structured')}
                    className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-md px-3 text-[12px] font-semibold transition-colors sm:min-h-[36px] ${
                      viewMode === 'structured'
                        ? 'bg-[#0070F2] text-white'
                        : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
                    }`}
                  >
                    <ListTree className="h-3.5 w-3.5" />
                    <span>Structured View</span>
                  </button>
                </div>
              )}

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close architecture modal"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#475569] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0070F2] sm:h-10 sm:w-10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* WebGL Fallback Notice */}
          {webglUnavailable && (
            <div className="flex items-center gap-2 border-b border-[#FFD599] bg-[#FFFBEB] px-4 py-2 text-[12px] text-[#B25900] sm:px-6">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>
                Hardware WebGL acceleration is unavailable in this browser session. Displaying Structured View instead.
              </span>
            </div>
          )}

          {/* Body */}
          {viewMode === '3d' && topology ? (
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
              {/* Interactive 3D Workspace */}
              <div className="grid grid-cols-1 lg:min-h-[300px] lg:flex-1 lg:grid-cols-12">
                {/* 3D Canvas Viewport */}
                <div className="relative flex min-h-[310px] flex-col border-b border-[#E2E8F0] lg:col-span-8 lg:min-h-0 lg:border-r lg:border-b-0">
                  {/* Camera Preset & Control Toolbar */}
                  <div className="flex shrink-0 flex-wrap items-center justify-between gap-1.5 border-b border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 sm:px-4">
                    <div className="flex flex-wrap items-center gap-1">
                      {PRESET_OPTIONS.map((preset) => {
                        const active = activePreset === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => setActivePreset(preset.id)}
                            aria-pressed={active}
                            title={`Press ${preset.keyHint} for ${preset.label}`}
                            className={`inline-flex min-h-[44px] items-center gap-1 rounded-md border px-2 text-[11.5px] font-medium whitespace-nowrap transition-colors sm:min-h-[32px] ${
                              active
                                ? 'border-[#0070F2] bg-[#E8F2FF] font-semibold text-[#0064D9]'
                                : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#CBD5E1] hover:text-[#0F172A]'
                            }`}
                          >
                            <span>{preset.label}</span>
                            <kbd className="hidden rounded border border-[#CBD5E1] bg-white px-1 text-[10px] font-semibold text-[#64748B] sm:inline">
                              {preset.keyHint}
                            </kbd>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setIsExploded((prev) => !prev)}
                        aria-pressed={isExploded}
                        title={isExploded ? 'Compact Tiers' : 'Explode Tiers'}
                        className={`inline-flex min-h-[44px] items-center gap-1 rounded-md border px-2 text-[11.5px] font-medium whitespace-nowrap transition-colors sm:min-h-[32px] ${
                          isExploded
                            ? 'border-[#0070F2] bg-[#E8F2FF] font-semibold text-[#0064D9]'
                            : 'border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]'
                        }`}
                      >
                        {isExploded ? (
                          <Minimize2 className="h-3.5 w-3.5" />
                        ) : (
                          <Expand className="h-3.5 w-3.5" />
                        )}
                        <span>{isExploded ? 'Compact' : 'Explode'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsFlowPaused((prev) => !prev)}
                        aria-pressed={isFlowPaused}
                        title={isFlowPaused ? 'Resume animated pulses' : 'Pause animated pulses'}
                        className="inline-flex min-h-[44px] items-center gap-1 rounded-md border border-[#E2E8F0] bg-white px-2 text-[11.5px] font-medium whitespace-nowrap text-[#475569] transition-colors hover:bg-[#F8FAFC] sm:min-h-[32px]"
                      >
                        {isFlowPaused ? (
                          <>
                            <Play className="h-3.5 w-3.5 text-[#107E3E]" />
                            <span>Resume</span>
                          </>
                        ) : (
                          <>
                            <Pause className="h-3.5 w-3.5" />
                            <span>Pause</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleResetView}
                        className="inline-flex min-h-[44px] items-center gap-1 rounded-md border border-[#E2E8F0] bg-white px-2 text-[11.5px] font-medium whitespace-nowrap text-[#475569] transition-colors hover:bg-[#F8FAFC] sm:min-h-[32px]"
                        title="Reset camera and selection"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Reset</span>
                      </button>
                    </div>
                  </div>

                  {/* Three.js Mount Area */}
                  <div className="relative h-[300px] w-full flex-1 lg:h-full lg:min-h-0">
                    <Architecture3DScene
                      topology={topology}
                      selectedNodeId={selectedNodeId}
                      onSelectNode={(id) => setSelectedNodeId(id)}
                      activeNodeIds={activeNodeIds}
                      activePreset={activePreset}
                      isExploded={isExploded}
                      isFlowPaused={isFlowPaused}
                      onFallbackTo2D={handleFallbackTo2D}
                    />
                  </div>
                </div>

                {/* Right HTML Node Inspector */}
                <aside
                  aria-label="Architecture node inspector"
                  className="flex flex-col bg-[#FFFFFF] p-3.5 sm:p-4 lg:col-span-4 lg:min-h-0 lg:overflow-y-auto"
                >
                  {selectedNode ? (
                    <div className="flex flex-1 flex-col gap-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${TIER_META[selectedNode.tier].badgeBg} ${TIER_META[selectedNode.tier].badgeText} ${TIER_META[selectedNode.tier].border}`}
                          >
                            {getTierIcon(selectedNode.tier)}
                            <span>{TIER_META[selectedNode.tier].shortLabel}</span>
                          </span>
                          <h3 className="mt-2 text-[16px] font-semibold text-[#0F172A]">
                            {selectedNode.label}
                          </h3>
                          <p className="text-[12px] font-medium text-[#475569]">
                            {selectedNode.sublabel}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => setSelectedNodeId(null)}
                          className="min-h-[44px] rounded-md border border-[#E2E8F0] px-2.5 text-[11px] font-medium text-[#475569] hover:bg-[#F8FAFC] sm:min-h-[32px]"
                        >
                          Clear
                        </button>
                      </div>

                      <p className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-[13px] leading-relaxed text-[#334155]">
                        {selectedNode.detail}
                      </p>

                      {sapArtifactTokens.length > 0 && (
                        <div>
                          <h4 className="mb-1.5 text-[11px] font-semibold text-[#64748B]">
                            Verified SAP Artifacts & Interfaces
                          </h4>
                          <div className="flex flex-wrap gap-1.5">
                            {sapArtifactTokens.map((artifact) => (
                              <span
                                key={artifact}
                                className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1 font-mono text-[11px] font-medium text-[#0F172A]"
                              >
                                {artifact}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {(connectedEdges.inbound.length > 0 || connectedEdges.outbound.length > 0) && (
                        <div className="border-t border-[#E2E8F0] pt-3">
                          <h4 className="mb-2 text-[11px] font-semibold text-[#64748B]">
                            Connected Interfaces
                          </h4>
                          <div className="space-y-1.5">
                            {connectedEdges.inbound.map(({ edge, peer }, idx) => (
                              <div
                                key={`in-${edge.from}-${idx}`}
                                className="flex items-center justify-between gap-2 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-[11px]"
                              >
                                <span className="truncate text-[#334155]">
                                  From{' '}
                                  <strong className="font-semibold text-[#0F172A]">
                                    {peer?.label ?? edge.from}
                                  </strong>
                                </span>
                                <span className="shrink-0 rounded bg-[#E8F2FF] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#0064D9]">
                                  {edge.protocol}
                                </span>
                              </div>
                            ))}
                            {connectedEdges.outbound.map(({ edge, peer }, idx) => (
                              <div
                                key={`out-${edge.to}-${idx}`}
                                className="flex items-center justify-between gap-2 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-[11px]"
                              >
                                <span className="truncate text-[#334155]">
                                  To{' '}
                                  <strong className="font-semibold text-[#0F172A]">
                                    {peer?.label ?? edge.to}
                                  </strong>
                                </span>
                                <span className="shrink-0 rounded bg-[#E6F7ED] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#107E3E]">
                                  {edge.protocol}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-1 flex-col gap-3">
                      <div>
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-[#A6E9BD] bg-[#E6F7ED] px-2 py-0.5 text-[11px] font-semibold text-[#107E3E]">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          <span>Clean Core Boundary</span>
                        </span>
                        <h3 className="mt-2 text-[14px] font-semibold text-[#0F172A]">
                          Inspect any node in the 3D scene
                        </h3>
                        <p className="mt-1 text-[12px] leading-relaxed text-[#475569]">
                          {topology.boundaryNote}
                        </p>
                      </div>

                      {activeFlowStep ? (
                        <div className="rounded-lg border border-[#B8D7FF] bg-[#E8F2FF] p-2.5">
                          <p className="text-[11px] font-semibold text-[#0064D9]">
                            Step {activeFlowStep.step} Trace
                            {activeFlowStep.protocol ? ` (${activeFlowStep.protocol})` : ''}
                          </p>
                          <p className="mt-0.5 text-[13px] font-semibold text-[#0F172A]">
                            {activeFlowStep.title}
                          </p>
                          <p className="mt-1 text-[12px] leading-relaxed text-[#334155]">
                            {activeFlowStep.summary}
                          </p>
                        </div>
                      ) : (
                        <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
                          <h4 className="text-[11px] font-semibold text-[#64748B]">
                            3D Tier Legend
                          </h4>
                          <ul className="mt-1.5 space-y-1 text-[12px] text-[#334155]">
                            <li className="flex items-center gap-2">
                              <span className="h-2.5 w-2.5 rounded-xs bg-[#B25900]" />
                              <span>Tier 1: User Channels & Experience UI</span>
                            </li>
                            <li className="flex items-center gap-2">
                              <span className="h-2.5 w-2.5 rounded-xs bg-[#0070F2]" />
                              <span>Tier 2: SAP BTP / BDC Extension Mesh</span>
                            </li>
                            <li className="flex items-center gap-2">
                              <span className="h-2.5 w-2.5 rounded-xs bg-[#107E3E]" />
                              <span>Tier 3: SAP S/4HANA Core (Zero modifications)</span>
                            </li>
                          </ul>
                        </div>
                      )}

                      <div>
                        <p className="mb-1.5 text-[11px] font-semibold text-[#64748B]">
                          Quick Node Jump ({topology.nodes.length} Components)
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {topology.nodes.map((node) => (
                            <button
                              key={node.id}
                              type="button"
                              onClick={() => setSelectedNodeId(node.id)}
                              className="min-h-[44px] rounded-md border border-[#E2E8F0] bg-white px-2.5 text-[11px] font-medium text-[#334155] transition-colors hover:border-[#0070F2] hover:bg-[#F8FAFC] hover:text-[#0064D9] sm:min-h-[28px] sm:px-2"
                            >
                              {node.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </aside>
              </div>

              {/* Bottom Transaction Flow Stepper */}
              {flowSteps.length > 0 && (
                <div className="shrink-0 border-t border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 sm:px-6">
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[12px] font-semibold text-[#0F172A]">
                        End-to-End Transaction Flow
                      </span>
                      <span className="text-[12px] text-[#64748B]">
                        Select a step to isolate active nodes in the 3D topology
                      </span>
                    </div>
                    {activeStepIndex !== null && (
                      <button
                        type="button"
                        onClick={() => setActiveStepIndex(null)}
                        className="min-h-[44px] text-[12px] font-semibold text-[#0070F2] hover:underline sm:min-h-[28px]"
                      >
                        Show all connections
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                    {flowSteps.map((step, idx) => {
                      const isActive = activeStepIndex === idx;
                      return (
                        <button
                          key={`${step.step}-${step.title}`}
                          type="button"
                          onClick={() => handleSelectFlowStep(idx)}
                          aria-pressed={isActive}
                          className={`group flex min-h-[56px] items-start gap-2.5 rounded-lg border p-2.5 text-left transition-all ${
                            isActive
                              ? 'border-[#0070F2] bg-[#E8F2FF] shadow-xs'
                              : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1] hover:bg-[#FFFFFF]'
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                              isActive
                                ? 'bg-[#0070F2] text-white'
                                : 'bg-[#F1F5F9] text-[#475569] group-hover:bg-[#E2E8F0]'
                            }`}
                          >
                            {step.step}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <span
                                className={`truncate text-[12px] font-semibold ${
                                  isActive ? 'text-[#0064D9]' : 'text-[#0F172A]'
                                }`}
                              >
                                {step.title}
                              </span>
                              <ArrowRight
                                className={`h-3 w-3 shrink-0 transition-transform ${
                                  isActive
                                    ? 'translate-x-0.5 text-[#0064D9]'
                                    : 'text-[#94A3B8] group-hover:translate-x-0.5'
                                }`}
                              />
                            </div>
                            <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[#475569]">
                              {step.summary}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Structured 2D Reference View */
            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              {architecture ? (
                <div className="flex flex-col gap-6">
                  {architecture.subtitle && (
                    <p className="text-[13px] leading-relaxed text-[#475569]">
                      {architecture.subtitle}
                    </p>
                  )}

                  {architecture.diagram && (
                    <div
                      onClick={() => setIsZoomOpen(true)}
                      className="group relative flex cursor-zoom-in flex-col items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 transition-all hover:border-[#0070F2]"
                    >
                      <div className="mb-2 flex w-full items-center justify-between text-[12px] font-semibold text-[#475569]">
                        <span>Reference Solution Diagram</span>
                        <span className="inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] bg-white px-2 py-0.5 text-[11px] text-[#0070F2] shadow-xs group-hover:bg-[#E8F2FF]">
                          <ZoomIn className="h-3.5 w-3.5" />
                          <span>Click to enlarge</span>
                        </span>
                      </div>
                      <img
                        src={architecture.diagram}
                        alt={`${solutionTitle} architecture diagram`}
                        className="h-auto max-h-[380px] w-full rounded-lg border border-[#E2E8F0] bg-white object-contain"
                      />
                    </div>
                  )}

                  <div>
                    <h3 className="mb-3 text-[12px] font-semibold text-[#64748B]">
                      3-Tier Clean Core Architecture Flow
                    </h3>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                      {architecture.tiers.map((tier, idx) => {
                        const isBlue = tier.tint === 'blue' || tier.tier === 2;
                        const borderClass = isBlue
                          ? 'border-[#B8D7FF] bg-[#F0F7FF]'
                          : tier.tier === 1
                            ? 'border-[#A6E9BD] bg-[#F0FDF4]'
                            : 'border-[#E2E8F0] bg-[#F8FAFC]';
                        const badgeClass = isBlue
                          ? 'bg-[#0070F2] text-white'
                          : tier.tier === 1
                            ? 'bg-[#107E3E] text-white'
                            : 'bg-[#0F172A] text-white';
                        const titleClass = isBlue
                          ? 'text-[#0064D9]'
                          : tier.tier === 1
                            ? 'text-[#107E3E]'
                            : 'text-[#0F172A]';

                        return (
                          <div
                            key={tier.tier ?? idx}
                            className={`flex flex-col rounded-xl border p-4 shadow-xs ${borderClass}`}
                          >
                            <div className="mb-2 flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${badgeClass}`}
                                >
                                  {tier.tier}
                                </span>
                                <span className={`text-[13px] font-bold ${titleClass}`}>
                                  {tier.name}
                                </span>
                              </div>
                              {tier.tag && (
                                <span className="rounded border border-[#E2E8F0] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#475569]">
                                  {tier.tag}
                                </span>
                              )}
                            </div>

                            {tier.text && (
                              <p className="mb-3 text-[13px] leading-relaxed text-[#334155]">
                                {tier.text}
                              </p>
                            )}

                            {tier.items && tier.items.length > 0 && (
                              <ul className="mt-auto space-y-1.5 border-t border-[#E2E8F0]/80 pt-3">
                                {tier.items.map((item, i) => (
                                  <li
                                    key={i}
                                    className="flex items-start gap-2 text-[12px] text-[#475569]"
                                  >
                                    <span
                                      className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${badgeClass}`}
                                    />
                                    <span>
                                      <strong className="font-semibold text-[#0F172A]">
                                        {item.name}
                                      </strong>
                                      {item.text ? `: ${item.text}` : ''}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            )}

                            {tier.components && tier.components.length > 0 && (
                              <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#E2E8F0]/80 pt-3">
                                {tier.components.map((comp, i) => (
                                  <span
                                    key={i}
                                    className="rounded border border-[#E2E8F0] bg-white px-2 py-0.5 text-[11px] font-medium text-[#334155]"
                                  >
                                    {comp}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {((architecture.chips && architecture.chips.length > 0) ||
                    (architecture.benefits && architecture.benefits.length > 0)) && (
                    <div className="grid grid-cols-1 gap-4 border-t border-[#E2E8F0] pt-5 md:grid-cols-2">
                      {architecture.chips && architecture.chips.length > 0 && (
                        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                          <h4 className="mb-3 text-[12px] font-semibold text-[#64748B]">
                            {architecture.chipsTitle || 'BTP & Clean Core Components'}
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {architecture.chips.map((chip, idx) => (
                              <span
                                key={idx}
                                className="inline-flex items-center rounded-md border border-[#B8D7FF] bg-white px-2.5 py-1 text-[12px] font-medium text-[#0064D9]"
                              >
                                {chip}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {architecture.benefits && architecture.benefits.length > 0 && (
                        <div className="rounded-xl border border-[#A6E9BD] bg-[#F0FDF4] p-4">
                          <h4 className="mb-3 flex items-center gap-1.5 text-[12px] font-semibold text-[#107E3E]">
                            <ShieldCheck className="h-4 w-4" />
                            <span>
                              {architecture.benefitsTitle || 'SAP Clean Core Guarantees'}
                            </span>
                          </h4>
                          <ul className="space-y-2">
                            {architecture.benefits.map((benefit, idx) => (
                              <li
                                key={idx}
                                className="flex items-start gap-2 text-[13px] text-[#1E293B]"
                              >
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#107E3E]" />
                                <span>{benefit}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="py-12 text-center text-[#64748B]">
                  Architecture reference details are being finalized for this solution.
                </div>
              )}
            </div>
          )}

          {/* Footer Bar */}
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2.5 sm:px-6">
            <span className="text-[12px] font-medium text-[#475569]">
              Abhiyanta India Solutions | SAP Clean Core Reference Topology
            </span>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-lg bg-[#0F172A] px-5 text-[13px] font-semibold text-white transition-colors hover:bg-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#0070F2] sm:min-h-[38px]"
            >
              Done
            </button>
          </div>
        </div>
      </div>

      {/* Optional Full-Screen Diagram Zoom Modal */}
      {isZoomOpen && architecture?.diagram && (
        <div
          className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[#0F172A]/90 p-4 backdrop-blur-md sm:p-8"
          onClick={() => setIsZoomOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged architecture diagram"
        >
          <button
            type="button"
            onClick={() => setIsZoomOpen(false)}
            className="absolute top-4 right-4 z-[130] flex h-11 w-11 items-center justify-center rounded-lg bg-white text-[#0F172A] shadow-lg transition-colors hover:bg-[#F1F5F9]"
            aria-label="Close zoomed diagram"
          >
            <X className="h-5 w-5" />
          </button>

          <img
            src={architecture.diagram}
            alt={`${solutionTitle} architecture diagram`}
            className="max-h-[85vh] max-w-[95vw] rounded-xl bg-white object-contain p-2 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
          <p className="mt-3 text-[12px] font-medium text-white/80">
            Press Escape or click outside to close enlarged view
          </p>
        </div>
      )}
    </>,
    document.body
  );
}
