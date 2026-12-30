'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { CardSchema } from '@/lib/schema';
import { z } from 'zod';
import {
  Maximize2,
  X,
  ImageOff,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

type CardData = z.infer<typeof CardSchema>;

/**
 * Extracts clean bullet items from card data (bullets array, description blocks, or plain text)
 */
function getCardBullets(card: CardData): string[] {
  if (card.bullets && Array.isArray(card.bullets) && card.bullets.length > 0) {
    return card.bullets;
  }
  if (card.description && typeof card.description === 'object' && card.description.blocks) {
    const items: string[] = [];
    card.description.blocks.forEach((b) => {
      if (b.items && Array.isArray(b.items)) {
        items.push(...b.items);
      }
    });
    if (items.length > 0) return items;
  }
  if (card.description) {
    const plain = typeof card.description === 'string' ? card.description : card.description.plain;
    if (plain) {
      return plain
        .split('\n\n')
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  return [];
}

export const LiveUiCard: React.FC<{ card: CardData }> = ({ card }) => {
  const [isZoomOpen, setIsZoomOpen] = useState<boolean>(false);
  const [isHoverZoomEnabled, setIsHoverZoomEnabled] = useState<boolean>(false);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [mousePos, setMousePos] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const [isDebug, setIsDebug] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      setIsDebug(params.get('debug') === '1' || process.env.NEXT_PUBLIC_DEBUG === '1');
    }
  }, []);

  // Close lightbox on Escape key or toggle off zoom
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isZoomOpen) {
          setIsZoomOpen(false);
        } else if (isHoverZoomEnabled) {
          setIsHoverZoomEnabled(false);
          setIsHovered(false);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isZoomOpen, isHoverZoomEnabled]);

  // Reset hover state on card change
  useEffect(() => {
    setIsHovered(false);
    setMousePos({ x: 50, y: 50 });
  }, [card]);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!isHoverZoomEnabled || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
      const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
      setMousePos({ x, y });
    },
    [isHoverZoomEnabled]
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      if (!isHoverZoomEnabled || !containerRef.current || e.touches.length === 0) return;
      const rect = containerRef.current.getBoundingClientRect();
      const touch = e.touches[0];
      const x = Math.max(0, Math.min(100, ((touch.clientX - rect.left) / rect.width) * 100));
      const y = Math.max(0, Math.min(100, ((touch.clientY - rect.top) / rect.height) * 100));
      setMousePos({ x, y });
    },
    [isHoverZoomEnabled]
  );

  const screenshot = card.screenshot || card.imageUrl || null;
  const bullets = getCardBullets(card);
  const shouldZoom = isHoverZoomEnabled && isHovered;

  // If no screenshot exists
  if (!screenshot) {
    if (isDebug) {
      return (
        <div className="p-8 rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface-2)] text-center flex flex-col items-center justify-center gap-2">
          <ImageOff className="w-8 h-8 text-[var(--text-dim)]" />
          <span className="text-xs font-mono text-[var(--text-dim)]">
            Screenshot pending: {card.title} / {card.badge || 'Slide'}
          </span>
        </div>
      );
    }
    return (
      <div className="space-y-4 py-4">
        {card.description && (
          <p className="text-sm sm:text-base text-[var(--text)] leading-relaxed">
            {typeof card.description === 'string' ? card.description : card.description.plain}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col justify-between w-full h-full min-h-0 max-h-full space-y-2">
      {/* Interactive Toolbar Header */}
      <div className="shrink-0 flex items-center justify-between gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => {
            setIsHoverZoomEnabled((prev) => {
              const next = !prev;
              if (!next) {
                setIsHovered(false);
                setMousePos({ x: 50, y: 50 });
              }
              return next;
            });
          }}
          aria-pressed={isHoverZoomEnabled}
          aria-label={isHoverZoomEnabled ? 'Disable zoom lens' : 'Enable zoom lens'}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-xs cursor-pointer min-h-[38px] ${
            isHoverZoomEnabled
              ? 'bg-[var(--navy)] text-white shadow-sm ring-2 ring-[var(--brand)]/50'
              : 'bg-[var(--surface)] text-[var(--navy)] border border-[var(--border)] hover:bg-[var(--surface-2)] hover:border-[var(--brand)]'
          }`}
        >
          {isHoverZoomEnabled ? (
            <ZoomOut className="w-3.5 h-3.5 text-cyan-400" />
          ) : (
            <ZoomIn className="w-3.5 h-3.5 text-[var(--brand)]" />
          )}
          <span>{isHoverZoomEnabled ? 'Zoom Lens Active' : 'Touch / Hover to Zoom'}</span>
        </button>

        {/* State Helper Hint */}
        <div className="text-[11px] font-medium text-[var(--text-dim)]">
          {isHoverZoomEnabled ? (
            <span className="inline-flex items-center gap-1 text-[var(--brand-600)] font-semibold">
              <ZoomIn className="w-3 h-3 text-[var(--brand)]" />
              Drag cursor/touch to inspect
            </span>
          ) : (
            <span className="text-[var(--text-dim)]">
              Click &ldquo;Zoom&rdquo; or tap image to expand
            </span>
          )}
        </div>
      </div>

      {/* UI Screenshot Canvas with Interactive Mouse-Tracking Zoom — Constrained strictly to fit slide box */}
      <div className="relative flex-1 w-full h-full min-h-0 max-h-full rounded-xl overflow-hidden border border-[var(--border)] bg-[#F8FAFC] dark:bg-[#0A111E] shadow-xs select-none group flex items-center justify-center p-1 sm:p-2">
        {/* Viewport Canvas */}
        <div
          ref={containerRef}
          onMouseEnter={() => {
            if (isHoverZoomEnabled) setIsHovered(true);
          }}
          onMouseLeave={() => {
            setIsHovered(false);
            setMousePos({ x: 50, y: 50 });
          }}
          onMouseMove={handleMouseMove}
          onTouchStart={() => {
            if (isHoverZoomEnabled) setIsHovered(true);
          }}
          onTouchEnd={() => {
            setIsHovered(false);
            setMousePos({ x: 50, y: 50 });
          }}
          onTouchMove={handleTouchMove}
          onClick={() => {
            if (!isHoverZoomEnabled) setIsZoomOpen(true);
          }}
          className={`relative w-full h-full min-h-0 max-h-full flex items-center justify-center overflow-hidden bg-white dark:bg-[#0A111E] rounded-lg ${
            isHoverZoomEnabled ? 'cursor-crosshair' : 'cursor-pointer'
          }`}
        >
          {/* Zoomable & Pannable Scene Wrapper */}
          <div
            className="relative w-full h-full min-h-0 max-h-full flex items-center justify-center pointer-events-none"
            style={{
              transformOrigin: `${mousePos.x}% ${mousePos.y}%`,
              transform: shouldZoom ? 'scale(2.4)' : 'scale(1)',
              transition: shouldZoom
                ? 'transform 200ms cubic-bezier(0.2, 0.8, 0.2, 1), transform-origin 60ms linear'
                : 'transform 320ms cubic-bezier(0.2, 0.8, 0.2, 1), transform-origin 320ms cubic-bezier(0.2, 0.8, 0.2, 1)',
              willChange: 'transform, transform-origin',
            }}
          >
            <img
              src={screenshot}
              alt={card.title}
              className="max-w-full max-h-full w-auto h-auto object-contain block mx-auto select-none rounded-md shadow-2xs"
              style={{
                maxHeight: '100%',
                maxWidth: '100%',
                objectFit: 'contain',
                imageRendering: '-webkit-optimize-contrast',
              }}
              loading="eager"
            />
          </div>

          {/* Floating Magnifier Info Overlay */}
          {isHoverZoomEnabled && (
            <div className="absolute bottom-2.5 left-2.5 z-30 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/80 text-white backdrop-blur-xs text-[11px] font-medium shadow-md pointer-events-none transition-opacity duration-200">
              {shouldZoom ? (
                <>
                  <ZoomIn className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="font-mono text-cyan-200">2.4× High-Fidelity Lens</span>
                </>
              ) : (
                <>
                  <ZoomIn className="w-3.5 h-3.5 text-white/80" />
                  <span>Drag over image to inspect</span>
                </>
              )}
            </div>
          )}

          {/* Fullscreen Expand Lightbox Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsZoomOpen(true);
            }}
            aria-label="Expand screenshot fullscreen"
            className="absolute top-2.5 right-2.5 z-30 p-1.5 rounded-lg bg-black/60 text-white hover:bg-black/80 backdrop-blur-xs transition-opacity shadow-sm cursor-pointer"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Fullscreen Lightbox Modal */}
      {isZoomOpen && (
        <div
          style={{ zIndex: 70 }}
          className="fixed inset-0 z-[70] bg-black/90 backdrop-blur-sm flex flex-col items-center justify-center p-4 sm:p-6 animate-fadeIn"
          onClick={() => setIsZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setIsZoomOpen(false)}
            aria-label="Close fullscreen view"
            style={{ zIndex: 71 }}
            className="absolute top-4 right-4 z-[71] p-2 rounded-full bg-white/20 text-white hover:bg-white/30 transition-colors cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
          <div
            className="relative max-w-7xl max-h-[90vh] w-full h-full flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={screenshot}
              alt={card.title}
              className="max-w-full max-h-[88vh] object-contain rounded-lg shadow-2xl"
              style={{ imageRendering: '-webkit-optimize-contrast' }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
