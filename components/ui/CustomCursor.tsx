'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Play, Move } from 'lucide-react';

type CursorMode = 'default' | 'hover' | 'play' | 'drag';

/**
 * CustomCursor: Enterprise Fluid Follower Ring
 * Provides a sleek, hardware-accelerated trailing fluid aura and dot.
 * Retains the native system cursor for zero perceived click latency.
 * Context-aware: morphs on buttons, demo cards, and draggable canvases.
 */
export const CustomCursor: React.FC = () => {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');
  const [isClicking, setIsClicking] = useState(false);

  // References to DOM elements for GPU translate3d updates without React re-renders
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  // Mouse and follower positions
  const mousePos = useRef({ x: -100, y: -100 });
  const ringPos = useRef({ x: -100, y: -100 });
  const isFirstMove = useRef(true);
  const animFrameId = useRef<number | null>(null);

  useEffect(() => {
    // Only activate on devices with fine pointer (mouse/trackpad) and when reduced motion is not requested
    const isPointerFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!isPointerFine || prefersReducedMotion) {
      return;
    }

    setMounted(true);

    const handleMouseMove = (e: MouseEvent) => {
      mousePos.current = { x: e.clientX, y: e.clientY };

      if (isFirstMove.current) {
        ringPos.current = { x: e.clientX, y: e.clientY };
        isFirstMove.current = false;
        setVisible(true);
      } else if (!visible) {
        setVisible(true);
      }

      // Instant hardware-accelerated update for the inner dot
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }
    };

    const handleMouseDown = () => setIsClicking(true);
    const handleMouseUp = () => setIsClicking(false);

    const handleMouseLeave = () => setVisible(false);
    const handleMouseEnter = () => setVisible(true);

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      // Check for explicit data-cursor override
      const cursorTarget = target.closest('[data-cursor]') as HTMLElement | null;
      if (cursorTarget) {
        const customMode = cursorTarget.getAttribute('data-cursor') as CursorMode;
        if (customMode) {
          setMode(customMode);
          return;
        }
      }

      // Check for interactive clickable elements
      const isInteractive = target.closest(
        'button, a, input, select, textarea, [role="button"], .cursor-pointer, .btn'
      );
      if (isInteractive) {
        setMode('hover');
      } else {
        setMode('default');
      }
    };

    // Smooth lerp animation loop for the trailing fluid ring
    const loop = () => {
      const targetX = mousePos.current.x;
      const targetY = mousePos.current.y;

      const ease = 0.18;
      ringPos.current.x += (targetX - ringPos.current.x) * ease;
      ringPos.current.y += (targetY - ringPos.current.y) * ease;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0)`;
      }

      animFrameId.current = requestAnimationFrame(loop);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);
    document.addEventListener('mouseover', handleMouseOver);

    animFrameId.current = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
      document.removeEventListener('mouseover', handleMouseOver);
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
    };
  }, [visible]);

  if (!mounted) return null;

  // Morph ring dimensions and accents according to interaction mode
  let ringSize = 'w-9 h-9';
  let ringOffset = '-translate-x-[18px] -translate-y-[18px]';
  let ringStyle = 'border-[#00C8F8]/50 bg-[#00C8F8]/5 shadow-[0_0_15px_rgba(0,200,248,0.2)]';

  if (mode === 'hover') {
    ringSize = 'w-12 h-12';
    ringOffset = '-translate-x-[24px] -translate-y-[24px]';
    ringStyle = 'border-[#0070F2] bg-[#0070F2]/10 shadow-[0_0_20px_rgba(0,112,242,0.35)] scale-110';
  } else if (mode === 'play') {
    ringSize = 'w-16 h-16';
    ringOffset = '-translate-x-[32px] -translate-y-[32px]';
    ringStyle = 'border-[#00C8F8] bg-[#0070F2]/20 backdrop-blur-[2px] shadow-[0_0_24px_rgba(0,200,248,0.45)]';
  } else if (mode === 'drag') {
    ringSize = 'w-12 h-12';
    ringOffset = '-translate-x-[24px] -translate-y-[24px]';
    ringStyle = 'border-amber-400 bg-amber-400/10 shadow-[0_0_16px_rgba(245,158,11,0.3)]';
  }

  const clickScale = isClicking ? 'scale-75' : '';

  return (
    <div
      className={`fixed inset-0 pointer-events-none z-[9999] transition-opacity duration-300 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
      aria-hidden="true"
    >
      {/* 1. Fluid Follower Ring */}
      <div
        ref={ringRef}
        className="absolute top-0 left-0 will-change-transform"
        style={{ transform: 'translate3d(-100px, -100px, 0)' }}
      >
        <div
          className={`rounded-full border transition-all duration-200 ease-out flex items-center justify-center ${ringSize} ${ringOffset} ${ringStyle} ${clickScale}`}
        >
          {mode === 'play' && (
            <Play className="w-5 h-5 text-[#00C8F8] fill-[#00C8F8] ml-0.5 animate-pulse" />
          )}
          {mode === 'drag' && (
            <Move className="w-4 h-4 text-amber-400 animate-pulse" />
          )}
        </div>
      </div>

      {/* 2. Inner Magnetic Dot (direct cursor tracking) */}
      <div
        ref={dotRef}
        className="absolute top-0 left-0 will-change-transform"
        style={{ transform: 'translate3d(-100px, -100px, 0)' }}
      >
        <div
          className={`-translate-x-[3px] -translate-y-[3px] rounded-full transition-transform duration-150 ease-out ${
            mode === 'play'
              ? 'opacity-0'
              : 'w-1.5 h-1.5 bg-gradient-to-tr from-[#0070F2] to-[#00C8F8] shadow-[0_0_8px_#00C8F8]'
          } ${isClicking ? 'scale-150' : 'scale-100'}`}
        />
      </div>
    </div>
  );
};
