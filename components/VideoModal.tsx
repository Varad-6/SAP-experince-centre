'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ShieldCheck, Film, ExternalLink } from 'lucide-react';
import { VideoPlayer } from '@/components/ui/VideoPlayer';

export interface VideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  videoUrl: string;
  solutionTitle: string;
  initialTime?: number;
  onTimeUpdate?: (currentTime: number) => void;
}

export const VideoModal: React.FC<VideoModalProps> = ({
  isOpen,
  onClose,
  videoUrl,
  solutionTitle,
  initialTime = 0,
  onTimeUpdate,
}) => {
  const [mounted, setMounted] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Lock body scroll and handle Escape key
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 50);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      clearTimeout(timer);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !videoUrl || !mounted) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-modal-title"
      className="fixed inset-0 z-[99999] flex items-center justify-center p-2 sm:p-6 bg-[#0A111E]/80 backdrop-blur-md animate-fadeIn"
      style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, width: '100vw', height: '100vh', zIndex: 99999 }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl bg-[#0A111E] border border-slate-700/60 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-slate-800 bg-slate-900/90 text-white">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-lg bg-[#0070F2]/20 text-cyan-400 border border-cyan-500/30">
              <Film className="w-4 h-4" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold text-cyan-400 uppercase tracking-wider">
                  EXECUTIVE PRODUCT DEMO
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400 bg-emerald-950/60 px-1.5 py-0.2 rounded border border-emerald-800/40">
                  <ShieldCheck className="w-3 h-3" /> Clean Core
                </span>
              </div>
              <h3 id="video-modal-title" className="text-sm sm:text-base font-bold text-white truncate max-w-md sm:max-w-xl">
                {solutionTitle}
              </h3>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close video demo"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Video Player */}
        <div className="p-2 sm:p-4 bg-black">
          <VideoPlayer
            src={videoUrl}
            title={solutionTitle}
            autoPlay={true}
            initialTime={initialTime}
            onTimeUpdate={onTimeUpdate}
            playerId="cinema-modal-player"
            className="w-full shadow-2xl"
          />
        </div>

        {/* Footer info note */}
        <div className="px-4 sm:px-6 py-3 bg-slate-900/80 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>Production scenario recorded live in SAP BTP Cloud Foundry tenant.</span>
          <span className="font-mono text-[11px] text-slate-500 hidden sm:inline-block">
            Press ESC or click outside to exit cinema view
          </span>
        </div>
      </div>
    </div>,
    document.body
  );
};
