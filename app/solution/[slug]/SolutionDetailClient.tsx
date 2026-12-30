'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  ShieldCheck,
  Mail,
  Play,
  Network,
  Film,
  Image as ImageIcon,
  Maximize2,
} from 'lucide-react';
import dynamic from 'next/dynamic';
import { BotSprite } from '@/components/BotSprite';
import { BotBubble } from '@/components/BotBubble';
import { ArchitectureDialog } from '@/components/ArchitectureDialog';
import type { ArchitectureData } from '@/lib/schema';

// Dynamic lazy imports for video player and contact dialog
const VideoPlayer = dynamic(
  () => import('@/components/ui/VideoPlayer').then((m) => m.VideoPlayer),
  {
    ssr: false,
    loading: () => (
      <div className="w-full aspect-video bg-[#0A111E] rounded-xl flex items-center justify-center text-xs text-slate-400 font-mono">
        <div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mr-2" />
        <span>Loading video player...</span>
      </div>
    ),
  }
);

const VideoModal = dynamic(
  () => import('@/components/VideoModal').then((m) => m.VideoModal),
  { ssr: false }
);

const ContactDialog = dynamic(
  () => import('@/components/ContactDialog').then((m) => m.ContactDialog),
  { ssr: false }
);

interface SolutionDetailProps {
  solution: {
    slug: string;
    pillarId: string;
    title: string;
    oneLiner: string;
    tags: string[];
    roiMetric: string;
    featured: boolean;
    videoUrl?: string;
    videoTitle?: string;
  };
  pillar?: {
    id: string;
    title: string;
    accent: string;
    tagline: string;
  };
  appData?: {
    heroHeadline?: string;
    intro?: string;
    basicIntro?: string;
    sapComponents?: string[];
    cards?: Array<{
      imageUrl?: string;
      screenshot?: string;
    }>;
    contact?: {
      name: string;
      role: string;
      email: string;
      phone?: string;
      teamsUrl?: string;
    };
    architecture?: ArchitectureData;
    videoDemo?: {
      url: string;
      title?: string;
      poster?: string;
      duration?: string;
    };
  } | null;
}

export const SolutionDetailClient: React.FC<SolutionDetailProps> = ({
  solution,
  pillar,
  appData,
}) => {
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [isArchOpen, setIsArchOpen] = useState(false);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [videoPlaybackTime, setVideoPlaybackTime] = useState<number>(0);
  const [inlineSyncTime, setInlineSyncTime] = useState<number | undefined>(undefined);
  const [botPose, setBotPose] = useState<'present' | 'beckon'>('present');
  const [isGuideHidden, setIsGuideHidden] = useState(false);
  const [isBubbleOpen, setIsBubbleOpen] = useState(true);
  const [bubbleKey, setBubbleKey] = useState(0);
  const [activeMessageIdx, setActiveMessageIdx] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const videoUrl = solution.videoUrl || appData?.videoDemo?.url || null;
  const [activeMediaTab, setActiveMediaTab] = useState<'video' | 'screenshot'>(
    videoUrl ? 'video' : 'screenshot'
  );

  const introText = appData?.intro || appData?.heroHeadline || solution.oneLiner;
  const teaserText = appData?.basicIntro || solution.oneLiner;

  const guideMessages: string[] = [
    appData?.basicIntro || solution.oneLiner,
    appData?.architecture?.summary
      ? `Clean Core Architecture: ${appData.architecture.summary}`
      : 'Decoupled 3-tier cloud extension on SAP BTP preserving ERP core stability.',
    solution.roiMetric
      ? `Verified ROI: ${solution.roiMetric} with Clean Core S/4HANA integration.`
      : 'Click Launch Interactive Demo above to step through this live enterprise workflow.',
    'Need architectural guidance or a custom POC? Click Request Solution Briefing to connect with our team.',
  ].filter(Boolean);

  const currentGuideText = guideMessages[activeMessageIdx % guideMessages.length] || teaserText;

  const handleMascotClick = () => {
    if (!isBubbleOpen) {
      setIsBubbleOpen(true);
      setBubbleKey((k) => k + 1);
    } else {
      setActiveMessageIdx((prev) => (prev + 1) % guideMessages.length);
      setBubbleKey((k) => k + 1);
    }
    setBotPose((prev) => (prev === 'present' ? 'beckon' : 'present'));
  };

  const thumbnailPath =
    appData?.cards?.[0]?.imageUrl ||
    `/assets/apps/${solution.slug}/c1_1.webp`;

  const openArchitecture = () => {
    setIsArchOpen(true);
  };

  const openCinemaView = () => {
    setIsVideoModalOpen(true);
  };

  const closeCinemaView = () => {
    setIsVideoModalOpen(false);
    if (videoPlaybackTime > 0) {
      setInlineSyncTime(videoPlaybackTime);
    }
  };

  return (
    <div className="min-h-[calc(100vh-56px)] bg-transparent text-[var(--text)] px-6 sm:px-8 py-8 sm:py-12 max-w-[1200px] mx-auto pb-24">
      {/* 1. Navigation Row: Prominent Back Button & Breadcrumbs */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <Link
            href={pillar ? `/pillar/${pillar.id}` : '/#pillars'}
            prefetch={true}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-2)] text-xs font-semibold text-[var(--navy)] transition-colors shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to {pillar ? pillar.title : 'All Pillars'}</span>
          </Link>
        </div>

        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[var(--text-dim)] flex-wrap">
          <Link href="/#pillars" className="hover:text-[var(--brand)] transition-colors">
            Pillars
          </Link>
          <ChevronRight className="w-3 h-3 text-[var(--text-dim)]" />
          {pillar ? (
            <Link href={`/pillar/${pillar.id}`} className="hover:text-[var(--brand)] transition-colors">
              {pillar.title}
            </Link>
          ) : (
            <span>Pillar</span>
          )}
          <ChevronRight className="w-3 h-3 text-[var(--text-dim)]" />
          <span className="font-semibold text-[var(--navy)] truncate max-w-[280px] sm:max-w-md">
            {solution.title}
          </span>
        </nav>
      </div>

      {/* 2. Title Block + Two Top Buttons */}
      <div className="mb-8 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2.5 mb-3">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#E6F7ED] text-[var(--ok)]">
              <ShieldCheck className="w-3.5 h-3.5" /> Clean Core Certified
            </span>
            {solution.tags.slice(0, 3).map((tag, i) => (
              <span
                key={i}
                className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[var(--surface-2)] text-[var(--text-dim)] border border-[var(--border)]"
              >
                {tag}
              </span>
            ))}
          </div>

          <h1 className="text-h1 font-bold text-[var(--navy)] tracking-tight mb-3">
            {solution.title}
          </h1>

          <p className="text-base sm:text-lg text-[var(--text-dim)] leading-relaxed">
            {introText}
          </p>
        </div>

        {/* Top Action Buttons */}
        <div className="flex flex-wrap sm:flex-nowrap items-start gap-3 shrink-0">
          {appData?.architecture && (
            <button
              type="button"
              onClick={openArchitecture}
              className="btn btn-secondary w-full sm:w-auto inline-flex items-center justify-center gap-2 cursor-pointer bg-white border border-[var(--border)] text-[var(--brand)] hover:bg-slate-50 font-semibold shadow-2xs"
            >
              <Network className="w-4 h-4" />
              <span>Architecture</span>
            </button>
          )}

          {videoUrl && (
            <button
              type="button"
              data-cursor="play"
              onClick={() => {
                setActiveMediaTab('video');
                openCinemaView();
              }}
              className="btn btn-secondary w-full sm:w-auto inline-flex items-center justify-center gap-2 cursor-pointer bg-white border border-[var(--border)] text-[var(--brand)] hover:bg-slate-50 font-semibold shadow-2xs"
            >
              <Film className="w-4 h-4 text-[var(--brand)]" />
              <span>Watch demo video</span>
            </button>
          )}

          <div className="flex flex-col gap-2.5 w-full sm:w-auto">
            <Link
              href={`/solution/${solution.slug}/demo`}
              prefetch={true}
              data-cursor="play"
              onMouseEnter={() => setBotPose('beckon')}
              onMouseLeave={() => setBotPose('present')}
              className="btn btn-primary w-full inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Interactive demo</span>
            </Link>

            {/* Contact Details Button underneath - matching alignment and width of above button */}
            <button
              type="button"
              onClick={() => setIsContactOpen(true)}
              className="btn btn-secondary w-full bg-white border border-[var(--border)] text-[var(--brand)] hover:bg-slate-50 font-semibold inline-flex items-center justify-center gap-2 shadow-2xs cursor-pointer whitespace-nowrap"
            >
              <Mail className="w-4 h-4 text-[var(--brand)]" />
              <span>Contact details</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. Center Media Card with Tab Switcher when video is present */}
      <div id="solution-visual-section" className="mb-10">
        {videoUrl && (
          <div className="flex items-center justify-between mb-3 px-1">
            <div className="inline-flex p-1 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] gap-1">
              <button
                type="button"
                onClick={() => setActiveMediaTab('video')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeMediaTab === 'video'
                    ? 'bg-[var(--surface)] text-[var(--brand)] shadow-xs border border-[var(--border)] font-bold'
                    : 'text-[var(--text-dim)] hover:text-[var(--text)]'
                }`}
              >
                <Film className="w-3.5 h-3.5 text-[var(--brand)]" />
                <span>Product Demo Video</span>
                <span className="px-1.5 py-0.2 rounded text-[10px] bg-emerald-100 text-emerald-800 font-bold">
                  1080p
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveMediaTab('screenshot')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeMediaTab === 'screenshot'
                    ? 'bg-[var(--surface)] text-[var(--brand)] shadow-xs border border-[var(--border)] font-bold'
                    : 'text-[var(--text-dim)] hover:text-[var(--text)]'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>UI Walkthrough</span>
              </button>
            </div>

            <button
              type="button"
              onClick={openCinemaView}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand)] hover:underline cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Cinema view</span>
            </button>
          </div>
        )}

        <div
          id="solution-visual-card"
          className="card overflow-hidden border border-[var(--border)] shadow-[var(--shadow)] bg-[var(--surface)]"
        >
          {activeMediaTab === 'video' && videoUrl ? (
            <div className="p-2 sm:p-3 bg-[#0A111E] rounded-xl">
              <VideoPlayer
                src={videoUrl}
                title={solution.videoTitle || `${solution.title} Live Demo`}
                poster={thumbnailPath}
                playerId={`inline-${solution.slug}`}
                paused={isVideoModalOpen}
                syncTime={inlineSyncTime}
                onTimeUpdate={(t) => setVideoPlaybackTime(t)}
                className="w-full"
              />
            </div>
          ) : (
            <div className="relative w-full max-h-[520px] bg-[var(--surface-2)] flex items-center justify-center overflow-hidden p-2 group">
              <img
                src={thumbnailPath}
                alt={solution.title}
                width={1200}
                height={675}
                style={{ aspectRatio: '16/9' }}
                className="w-full h-auto max-h-[500px] object-contain rounded-lg"
              />
              {videoUrl && (
                <button
                  type="button"
                  onClick={() => setActiveMediaTab('video')}
                  className="absolute bottom-5 right-5 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-900 text-white text-xs font-semibold shadow-xl border border-white/20 backdrop-blur-md transition-all hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <Film className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Switch to Product Demo Video</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 4. Persistent Floating Aayam Companion Dock (Fixed to bottom right of web browser viewport) */}
      {mounted &&
        createPortal(
          isGuideHidden ? (
            <div className="fixed bottom-4 right-6 z-50 pointer-events-auto select-none">
              <button
                type="button"
                onClick={() => {
                  setIsGuideHidden(false);
                  setIsBubbleOpen(true);
                  setBubbleKey((k) => k + 1);
                }}
                aria-label="Show Guide Mascot"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/95 backdrop-blur-md border border-[var(--border)] text-xs font-bold text-[var(--navy)] shadow-md hover:border-[#0070F2] transition-all cursor-pointer"
              >
                <span className="w-2 h-2 rounded-full bg-[#0070F2]" />
                <span>Guide: Aayam</span>
                <span className="text-[11px] font-semibold text-[#0070F2]">(Show)</span>
              </button>
            </div>
          ) : (
            <div className="fixed bottom-4 right-6 z-50 pointer-events-auto flex items-end gap-3 select-none">
              <div className="flex flex-col items-end gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsGuideHidden(true)}
                  aria-label="Hide Guide Mascot"
                  className="px-2 py-0.5 rounded-full bg-white/90 hover:bg-white text-[10px] font-bold text-slate-700 border border-[var(--border)] shadow-xs transition-all cursor-pointer inline-flex items-center gap-1 mb-1"
                >
                  <span>Hide Guide</span>
                </button>
                {isBubbleOpen && (
                  <BotBubble
                    key={bubbleKey}
                    text={currentGuideText}
                    placement="left"
                    durationMs={30000}
                    showTail={true}
                    onDismiss={() => setIsBubbleOpen(false)}
                  />
                )}
              </div>

              <button
                type="button"
                aria-label="Lead Architect Aayam guide. Click to view solution guidance and insights."
                className="flex flex-col items-center shrink-0 cursor-pointer group bg-transparent border-0 p-0 focus:outline-none"
                onClick={handleMascotClick}
                title="Click Aayam for solution insights"
              >
                <BotSprite
                  pose={botPose}
                  heightPx={135}
                  alt={`Lead Architect Bot ${botPose}`}
                />
                <div className="w-16 h-2 bg-black/10 rounded-full blur-[1px] mt-[-2px] group-hover:bg-black/20 group-hover:scale-110 transition-all" />
              </button>
            </div>
          ),
          document.body
        )}

      {/* Architecture Blueprint Modal */}
      <ArchitectureDialog
        isOpen={isArchOpen}
        onClose={() => setIsArchOpen(false)}
        solutionTitle={solution.title}
        architecture={appData?.architecture}
      />

      {/* Contact Dialog Modal */}
      <ContactDialog
        isOpen={isContactOpen}
        onClose={() => setIsContactOpen(false)}
        contact={appData?.contact}
        solutionTitle={solution.title}
      />

      {/* Video Demo Modal */}
      {videoUrl && (
        <VideoModal
          isOpen={isVideoModalOpen}
          onClose={closeCinemaView}
          videoUrl={videoUrl}
          solutionTitle={solution.videoTitle || `${solution.title}: Live Demo`}
          initialTime={videoPlaybackTime}
          onTimeUpdate={(t) => setVideoPlaybackTime(t)}
        />
      )}
    </div>
  );
};
