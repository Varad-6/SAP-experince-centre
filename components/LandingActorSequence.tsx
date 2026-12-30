'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ActorVideo } from './ActorVideo';
import siteData from '@/content/site.json';

interface LandingActorSequenceProps {
  onSequenceComplete?: () => void;
  guideEnabled?: boolean;
  onToggleGuide?: (enabled: boolean) => void;
  className?: string;
}

export const LandingActorSequence: React.FC<LandingActorSequenceProps> = ({
  onSequenceComplete,
  guideEnabled,
  onToggleGuide,
  className = '',
}) => {
  const [currentAct, setCurrentAct] = useState<1 | 2 | 3>(1);
  const [isFinished, setIsFinished] = useState<boolean>(false);
  const [isMinimizedInternal, setIsMinimizedInternal] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isMinimized = guideEnabled !== undefined ? !guideEnabled : isMinimizedInternal;
  const setMinimized = (val: boolean) => {
    setIsMinimizedInternal(val);
    onToggleGuide?.(!val);
  };

  const introLines = siteData.introLines || [
    "Hello everyone! Parachuting is definitely my favorite adventure sport... but do you know what excites me even more?",
    "Exploring frontier technology, Generative AI, and predictive analytics! Let me walk you through the game-changing innovations Abhiyanta has built.",
    "Hi, I'm Aayam! We have engineered production-grade enterprise solutions designed to modernize operations and shape the future of technology.",
  ];

  const handleAct1End = useCallback(() => {
    setCurrentAct(2);
  }, []);

  const handleAct2End = useCallback(() => {
    setCurrentAct(3);
  }, []);

  const handleAct3End = useCallback(() => {
    setIsFinished(true);
    onSequenceComplete?.();
  }, [onSequenceComplete]);

  // Video Acts Content Fragment
  const videoActs = (
    <>
      {/* Act 1: Parachute Descent */}
      <div
        className={`absolute inset-0 transition-opacity duration-500 ${
          currentAct === 1 ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        {currentAct === 1 && (
          <ActorVideo
            name="intro_drop"
            bubbleText={introLines[0]}
            bubbleStartSec={1.0}
            holdLastFrame={false}
            onEnded={handleAct1End}
            muted={true}
            active={currentAct === 1}
            className="w-full h-full"
          />
        )}
      </div>

      {/* Act 2: Laptop & Holographic AI */}
      <div
        className={`absolute inset-0 transition-opacity duration-500 ${
          currentAct === 2 ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        {currentAct === 2 && (
          <ActorVideo
            name="analytics_laptop"
            bubbleText={introLines[1]}
            bubbleStartSec={0.8}
            holdLastFrame={false}
            onEnded={handleAct2End}
            muted={true}
            active={currentAct === 2}
            className="w-full h-full"
          />
        )}
      </div>

      {/* Act 3: Executive Aayam Greeting */}
      <div
        className={`absolute inset-0 transition-opacity duration-500 ${
          currentAct === 3 ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        {currentAct === 3 && (
          <ActorVideo
            name="explain_close"
            bubbleText={introLines[2]}
            bubbleStartSec={isFinished ? 0 : 0.6}
            onEnded={handleAct3End}
            holdLastFrame={true}
            muted={true}
            active={currentAct === 3}
            className="w-full h-full"
          />
        )}
      </div>
    </>
  );

  if (!mounted) return null;

  // When Minimized: Compact Floating Pill in Bottom Corner of Web Browser
  if (isMinimized) {
    return createPortal(
      <div className="fixed bottom-4 right-4 z-50 pointer-events-auto">
        <button
          type="button"
          onClick={() => setMinimized(false)}
          aria-label="Show Guide Mascot"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/95 backdrop-blur-md border border-[var(--border)] text-xs font-bold text-[var(--navy)] shadow-md hover:border-[#0070F2] transition-all cursor-pointer"
        >
          <span className="w-2 h-2 rounded-full bg-[#0070F2]" />
          <span>Guide: Aayam</span>
          <span className="text-[11px] font-semibold text-[#0070F2]">(Show)</span>
        </button>
      </div>,
      document.body
    );
  }

  // Attached to bottom corner of the web browser, stays permanently fixed while scrolling
  return createPortal(
    <div className={`fixed bottom-0 right-0 sm:right-4 lg:right-6 z-50 pointer-events-none select-none ${className}`}>
      {/* 3-Act Video Stage - Compact non-intrusive size */}
      <div
        className="relative w-[clamp(190px,20vw,260px)] aspect-video pointer-events-auto"
        style={{
          transform: 'translateY(12px)',
        }}
      >
        {/* User Agency: Hide Guide Control */}
        <div className="absolute top-1 right-2 pointer-events-auto z-30">
          <button
            type="button"
            onClick={() => setMinimized(true)}
            aria-label="Hide Guide Mascot"
            className="px-2 py-0.5 rounded-full bg-white/90 hover:bg-white text-[10px] font-bold text-slate-700 border border-[var(--border)] shadow-xs transition-all cursor-pointer inline-flex items-center gap-1"
          >
            <span>Hide Guide</span>
          </button>
        </div>

        {videoActs}
      </div>
    </div>,
    document.body
  );
};
