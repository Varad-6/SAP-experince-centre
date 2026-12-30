'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  CheckCircle2,
  ArrowRight,
  Play,
  Pause,
} from 'lucide-react';

export interface ShowcaseProduct {
  slug: string;
  pillarId: string;
  pillarName: string;
  tabLabel: string;
  title: string;
  domain: string;
  description: string;
  accent: string;
  image: string;
  totalSlides: number;
  highlights: string[];
}

const FEATURED_PRODUCTS: ShowcaseProduct[] = [
  {
    slug: 'podzo',
    pillarId: 'p1',
    pillarName: 'Pillar 1 · SAP BTP Applications',
    tabLabel: 'Logistics',
    title: 'PODZO Logistics & Touchless Settlement',
    domain: 'Supply Chain & Siding Execution',
    description:
      'Autonomous siding dispatch, dual weighbridge OCR intake, and touchless SAP MIRO invoice posting with zero ledger variance.',
    accent: '#0070F2',
    image: '/assets/apps/podzo/c1_1.webp',
    totalSlides: 12,
    highlights: [
      'Automated dual weighbridge OCR intake',
      'Touchless SAP MIRO auto-invoice posting',
      'Zero core ERP ledger drift',
    ],
  },
  {
    slug: 'hanamorph',
    pillarId: 'p2',
    pillarName: 'Pillar 2 · Accelerators & Modernization',
    tabLabel: 'Modernize',
    title: 'HanaMorph Modernization Suite',
    domain: 'Data Architecture & Modernization',
    description:
      'Automated calculation view conversion, 1:1 CSN 2.0 schema translation, and Datasphere lineage verification.',
    accent: '#8B5CF6',
    image: '/assets/apps/hanamorph/c1_1.webp',
    totalSlides: 8,
    highlights: [
      '1:1 CSN 2.0 schema translation',
      'Automated Calc View conversion',
      'Datasphere lineage verification',
    ],
  },
  {
    slug: 'asset-reliability-mro',
    pillarId: 'p3',
    pillarName: 'Pillar 3 · BDC Data Fabric & SAC',
    tabLabel: 'Analytics',
    title: 'Asset Reliability & MRO Inventory',
    domain: 'Operational Analytics & SAC',
    description:
      'SAC operational cockpit correlating MTBF, MTTR equipment uptime, maintenance spend, and MRO spare parts stock.',
    accent: '#00C8F8',
    image: '/assets/apps/asset-reliability-mro/c1_1.webp',
    totalSlides: 9,
    highlights: [
      'Live sensor telemetry to SAC boardroom',
      'Dynamic MRO spare parts optimization',
      'Equipment MTBF & MTTR monitoring',
    ],
  },
  {
    slug: 'reconly',
    pillarId: 'p4',
    pillarName: 'Pillar 4 · SAP Business AI',
    tabLabel: 'Business AI',
    title: 'RECONLY Automated 3-Way Reconciliation',
    domain: 'Finance & Accounts Payable',
    description:
      'Cognitive matching of purchase orders, goods receipts, and vendor invoices with zero ERP ledger drift.',
    accent: '#6366F1',
    image: '/assets/apps/reconly/c1_1.webp',
    totalSlides: 9,
    highlights: [
      'Cognitive 3-way matching (PO, GR, Invoice)',
      'Automated discrepancy exception workflow',
      'Real-time ERP sync with zero ledger drift',
    ],
  },
];

const AUTOPLAY_INTERVAL = 5500; // 5.5 seconds per slide

export function ProductShowcaseSlider() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [progress, setProgress] = useState(0);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const sliderContainerRef = useRef<HTMLDivElement>(null);

  const totalProducts = FEATURED_PRODUCTS.length;
  const currentProduct = FEATURED_PRODUCTS[currentIndex];

  const goToSlide = useCallback(
    (index: number) => {
      setCurrentIndex((index + totalProducts) % totalProducts);
      setProgress(0);
    },
    [totalProducts]
  );

  const nextSlide = useCallback(() => {
    goToSlide(currentIndex + 1);
  }, [currentIndex, goToSlide]);

  const prevSlide = useCallback(() => {
    goToSlide(currentIndex - 1);
  }, [currentIndex, goToSlide]);

  // Handle Autoplay & Progress Bar
  useEffect(() => {
    if (!isPlaying || isHovered) {
      if (timerRef.current) clearInterval(timerRef.current);
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
      return;
    }

    const stepMs = 50;
    const progressIncrement = (stepMs / AUTOPLAY_INTERVAL) * 100;

    progressIntervalRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) return 0;
        return prev + progressIncrement;
      });
    }, stepMs);

    timerRef.current = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % totalProducts);
      setProgress(0);
    }, AUTOPLAY_INTERVAL);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    };
  }, [isPlaying, isHovered, currentIndex, totalProducts]);

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prevSlide();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      nextSlide();
    }
  };

  return (
    <div
      ref={sliderContainerRef}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="AIS Featured Products Graphical Showcase"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsHovered(true)}
      onBlur={() => setIsHovered(false)}
      className="card bg-white/95 backdrop-blur-md border border-[var(--border)] rounded-xl sm:rounded-2xl p-3 sm:p-4 shadow-[var(--shadow)] outline-none focus-visible:ring-2 focus-visible:ring-[#0070F2] transition-all flex flex-col justify-between"
    >
      {/* Top Header Rail: Section Identity, Pillar Link & Play/Pause */}
      <div className="flex items-center justify-between gap-2 mb-2 px-0.5">
        <div className="flex items-center gap-1.5">
          <span
            className="w-2 h-2 rounded-full transition-colors duration-300"
            style={{ backgroundColor: currentProduct.accent }}
          />
          <span className="text-[10px] sm:text-[11px] font-bold text-slate-600 uppercase tracking-wider">
            Featured Product Showcase
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Autoplay Pause / Resume button */}
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? 'Pause auto-slide' : 'Resume auto-slide'}
            title={isPlaying ? 'Pause auto-slide' : 'Resume auto-slide'}
            className="text-slate-400 hover:text-slate-700 transition-colors p-0.5 rounded hover:bg-slate-100 cursor-pointer"
          >
            {isPlaying ? (
              <Pause className="w-3 h-3" />
            ) : (
              <Play className="w-3 h-3 text-[#0070F2]" />
            )}
          </button>

          <span className="text-slate-200 text-xs">|</span>

          {/* Explore All Pillars */}
          <Link
            href="/pillars"
            className="text-[10px] sm:text-[11px] font-bold text-[#0070F2] hover:underline inline-flex items-center gap-1 transition-colors cursor-pointer"
          >
            <span>All Pillars</span>
            <ArrowRight className="w-2.5 h-2.5" />
          </Link>
        </div>
      </div>

      {/* 4-Pillar Tab Selector Rail - Symmetric 4-col Grid */}
      <div
        role="tablist"
        aria-label="Select Featured Product by Pillar"
        className="grid grid-cols-4 gap-1 p-0.5 bg-[var(--surface-2)] rounded-lg mb-2.5 overflow-hidden"
      >
        {FEATURED_PRODUCTS.map((item, idx) => {
          const isActive = idx === currentIndex;
          return (
            <button
              key={item.slug}
              role="tab"
              aria-selected={isActive}
              aria-controls={`slide-panel-${item.slug}`}
              type="button"
              onClick={() => goToSlide(idx)}
              className={`px-1 py-1 rounded-md text-[10px] sm:text-[11px] font-bold text-center transition-all cursor-pointer truncate active:scale-95 duration-150 ${
                isActive
                  ? 'bg-white text-[var(--navy)] shadow-xs border border-[var(--border)]'
                  : 'text-slate-600 hover:text-[var(--navy)]'
              }`}
            >
              {item.tabLabel}
            </button>
          );
        })}
      </div>

      {/* Graphical Screen Viewport: Smooth Slide Stage */}
      <div className="relative w-full rounded-lg sm:rounded-xl overflow-hidden border border-[var(--border)] bg-slate-900 group shadow-inner">
        {/* Subtle Cockpit Top Header */}
        <div className="flex items-center justify-between px-2.5 py-1 bg-slate-950/85 border-b border-slate-800 text-[10px] text-slate-300 backdrop-blur-xs select-none">
          <div className="flex items-center gap-1.5 truncate">
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{ backgroundColor: currentProduct.accent }}
            />
            <span className="font-semibold text-slate-200 truncate">
              {currentProduct.pillarName}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[9px] font-bold uppercase tracking-wider text-cyan-400 bg-cyan-950/60 px-1.5 py-0.5 rounded border border-cyan-800/60">
              Clean Core
            </span>
            <span className="text-slate-400 text-[9px] font-medium hidden sm:inline">
              Slide 1 of {currentProduct.totalSlides}
            </span>
          </div>
        </div>

        {/* Sliding Graphic Carousel Window - Sized for Viewport Fit */}
        <div className="relative w-full h-[180px] sm:h-[200px] lg:h-[210px] xl:h-[225px] overflow-hidden bg-slate-950">
          <div
            className="flex w-full h-full transition-transform duration-600 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{
              transform: `translate3d(-${currentIndex * 100}%, 0, 0)`,
            }}
          >
            {FEATURED_PRODUCTS.map((prod, idx) => (
              <div
                key={prod.slug}
                id={`slide-panel-${prod.slug}`}
                role="tabpanel"
                aria-label={`${prod.title} Slide 1 Preview`}
                className="w-full h-full shrink-0 relative overflow-hidden bg-slate-950 flex items-center justify-center select-none"
              >
                <img
                  src={prod.image}
                  alt={`${prod.title} — Slide 1 Enterprise UI`}
                  width={1440}
                  height={900}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.015]"
                />

                {/* Interactive Click-to-Launch affordance */}
                <Link
                  href={`/solution/${prod.slug}/demo`}
                  aria-label={`Open interactive demo for ${prod.title}`}
                  className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/30 transition-colors flex items-center justify-center cursor-pointer"
                >
                  <span className="opacity-0 group-hover:opacity-100 transition-all duration-200 translate-y-2 group-hover:translate-y-0 px-3 py-1.5 rounded-lg bg-[#0070F2] text-white text-[11px] font-bold shadow-lg inline-flex items-center gap-1.5">
                    <span>Launch Interactive Demo</span>
                    <ExternalLink className="w-3 h-3" />
                  </span>
                </Link>
              </div>
            ))}
          </div>

          {/* Left / Right Carousel Tactile Buttons */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              prevSlide();
            }}
            aria-label="Previous product slide"
            className="absolute left-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow-md border border-slate-200/80 backdrop-blur-xs flex items-center justify-center transition-all opacity-85 hover:opacity-100 hover:scale-105 active:scale-95 cursor-pointer z-10"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              nextSlide();
            }}
            aria-label="Next product slide"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow-md border border-slate-200/80 backdrop-blur-xs flex items-center justify-center transition-all opacity-85 hover:opacity-100 hover:scale-105 active:scale-95 cursor-pointer z-10"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Multi-Segment Slide Countdown / Progress Bar */}
        <div className="grid grid-cols-4 gap-1 p-0.5 bg-slate-950/90 border-t border-slate-800">
          {FEATURED_PRODUCTS.map((prod, idx) => {
            const isActive = idx === currentIndex;
            return (
              <button
                key={prod.slug}
                type="button"
                onClick={() => goToSlide(idx)}
                aria-label={`Jump to ${prod.title}`}
                className="h-1 rounded-full bg-slate-800 overflow-hidden relative cursor-pointer"
              >
                <div
                  className="h-full rounded-full transition-all duration-100"
                  style={{
                    backgroundColor: prod.accent,
                    width: isActive
                      ? `${progress}%`
                      : idx < currentIndex
                      ? '100%'
                      : '0%',
                  }}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Solution Metadata & Live Enterprise Details */}
      <div className="pt-2">
        {/* Solution Title & Domain */}
        <div className="flex items-center justify-between gap-2 mb-1">
          <Link
            href={`/solution/${currentProduct.slug}`}
            className="hover:text-[#0070F2] transition-colors truncate"
          >
            <h3 className="text-sm sm:text-base font-bold text-[var(--navy)] tracking-tight truncate">
              {currentProduct.title}
            </h3>
          </Link>

          <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200/70 shrink-0">
            {currentProduct.domain}
          </span>
        </div>

        {/* Narrative Description */}
        <p className="text-[11px] sm:text-xs text-slate-600 leading-relaxed mb-2 line-clamp-2">
          {currentProduct.description}
        </p>

        {/* Key Clean Core Highlights: Compact 2-column Grid */}
        <div className="py-1.5 my-1.5 grid grid-cols-1 sm:grid-cols-2 gap-x-2 gap-y-1 border-y border-[var(--border)]/70 text-[11px] font-medium text-slate-700">
          {currentProduct.highlights.slice(0, 2).map((item) => (
            <div key={item} className="flex items-center gap-1.5 truncate">
              <CheckCircle2 className="w-3 h-3 text-[#107E3E] shrink-0" />
              <span className="truncate">{item}</span>
            </div>
          ))}
        </div>

        {/* Action Button Links */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <Link
            href={`/solution/${currentProduct.slug}`}
            prefetch={true}
            className="h-9 px-3 rounded-lg bg-white hover:bg-slate-50 border border-[var(--border)] text-[var(--navy)] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>Product Details</span>
          </Link>

          <Link
            href={`/solution/${currentProduct.slug}/demo`}
            prefetch={true}
            className="h-9 px-3 rounded-lg bg-[#0070F2] hover:bg-[#0058C2] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
          >
            <span>Interactive Demo</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}
