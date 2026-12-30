'use client';

import React, { useState, useEffect } from 'react';

/**
 * Route Transition Template
 * Provides smooth, elegant page entrance transitions with blur dissolution.
 * Pure React & CSS implementation: eliminates Next.js 15 vendor-chunks/framer-motion SSR errors.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setMounted(true);
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      className={`w-full min-h-screen flex flex-col transition-[opacity,filter] duration-300 ease-out motion-reduce:transition-none ${
        mounted ? 'opacity-100 blur-0' : 'opacity-0 blur-[6px]'
      }`}
    >
      {children}
    </div>
  );
}
