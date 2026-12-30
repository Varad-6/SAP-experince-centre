'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { BotSprite } from '@/components/BotSprite';
import { BotBubble } from '@/components/BotBubble';

export function PillarBotDock() {
  const [showBubble, setShowBubble] = useState(true);
  const [isGuideHidden, setIsGuideHidden] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  if (isGuideHidden) {
    return createPortal(
      <aside className="fixed bottom-6 right-6 z-50 pointer-events-auto select-none">
        <button
          type="button"
          onClick={() => setIsGuideHidden(false)}
          aria-label="Show Guide Mascot"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/95 backdrop-blur-md border border-[var(--border)] text-xs font-bold text-[var(--navy)] shadow-md hover:border-[#0070F2] transition-all cursor-pointer"
        >
          <span className="w-2 h-2 rounded-full bg-[#0070F2]" />
          <span>Guide: Aayam</span>
          <span className="text-[11px] font-semibold text-[#0070F2]">(Show)</span>
        </button>
      </aside>,
      document.body
    );
  }

  return createPortal(
    <aside
      className="fixed bottom-6 right-6 z-50 flex items-end gap-3 pointer-events-auto select-none"
      onMouseEnter={() => setShowBubble(true)}
    >
      <div className="flex flex-col items-end gap-1.5">
        <button
          type="button"
          onClick={() => setIsGuideHidden(true)}
          aria-label="Hide Guide Mascot"
          className="px-2 py-0.5 rounded-full bg-white/90 hover:bg-white text-[10px] font-bold text-slate-700 border border-[var(--border)] shadow-xs transition-all cursor-pointer inline-flex items-center gap-1 mb-1"
        >
          <span>Hide Guide</span>
        </button>

        {showBubble && (
          <BotBubble
            text="Click a project card to view its architecture and demo."
            durationMs={25000}
            placement="left"
            onDismiss={() => setShowBubble(false)}
          />
        )}
      </div>

      <div
        className="relative cursor-pointer group shrink-0"
        onClick={() => setShowBubble((prev) => !prev)}
      >
        <BotSprite pose="point" heightPx={130} alt="Aayam Pointing" />
        <div className="w-16 h-2 bg-black/10 rounded-full blur-[2px] mx-auto mt-[-4px]" />
      </div>
    </aside>,
    document.body
  );
}
