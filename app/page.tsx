'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import siteData from '@/content/site.json';
import pillarsData from '@/content/pillars.json';
import { LandingActorSequence } from '@/components/LandingActorSequence';
import { ContactDialog } from '@/components/ContactDialog';
import { SiteHeader } from '@/components/SiteHeader';
import { ProductShowcaseSlider } from '@/components/ProductShowcaseSlider';
import {
  Layers,
  Mail,
  Box,
  Zap,
  BarChart3,
  Cpu,
  ArrowRight,
  ChevronDown,
} from 'lucide-react';

const pillarIconMap: Record<string, React.ReactNode> = {
  Box: <Box className="w-5 h-5" />,
  Zap: <Zap className="w-5 h-5" />,
  BarChart3: <BarChart3 className="w-5 h-5" />,
  Cpu: <Cpu className="w-5 h-5" />,
  Layers: <Layers className="w-5 h-5" />,
};

const pillarDetails: Record<
  string,
  {
    numeral: string;
    badgeCount: string;
    domainCategory: string;
    productChips: string[];
  }
> = {
  p1: {
    numeral: '01',
    badgeCount: '7 Products',
    domainCategory: 'BTP Core Runtime',
    productChips: ['PODZO™ Logistics', 'RECONLY™ Match', 'AI Debug Studio', 'Cost Simulator'],
  },
  p2: {
    numeral: '02',
    badgeCount: '1 Modernization Suite',
    domainCategory: 'Data Modernization',
    productChips: ['HanaMorph™ Suite', 'CSN 2.0 Transpiler', 'Datasphere Lineage'],
  },
  p3: {
    numeral: '03',
    badgeCount: '5 SAC Cockpits',
    domainCategory: 'Predictive Decision AI',
    productChips: ['Asset Reliability MRO', 'Yield & Scrap Monitor', 'O2C Receivables', 'P2P Spend'],
  },
  p4: {
    numeral: '04',
    badgeCount: '20 Agent Scenarios',
    domainCategory: 'Cognitive Automation',
    productChips: ['Joule Copilot', 'AI Core GenAI Hub', 'Autonomous Agents'],
  },
};

export default function LandingPage() {
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [contactSubject, setContactSubject] = useState('AIS Experience Centre Enterprise Review');
  const [guideEnabled, setGuideEnabled] = useState(true);

  const handleOpenContact = (subject?: string) => {
    if (subject) setContactSubject(subject);
    setIsContactOpen(true);
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      // For pillars, offset by 36px so it scrolls past the top divider and positions
      // the heading cleanly 16px below the navbar while giving full visibility to the 4 cards.
      const headerOffset = sectionId === 'pillars' ? 36 : 72;
      const elPosition = el.getBoundingClientRect().top;
      const offsetPosition = elPosition + window.pageYOffset - headerOffset;
      window.scrollTo({
        top: Math.max(0, offsetPosition),
        behavior: 'smooth',
      });
      window.history.pushState(null, '', `#${sectionId}`);
    }
  };

  useEffect(() => {
    const handleHash = () => {
      if (typeof window !== 'undefined' && window.location.hash) {
        const targetId = window.location.hash.replace('#', '');
        scrollToSection(targetId);
      }
    };

    if (typeof window !== 'undefined' && window.location.hash) {
      const timer = setTimeout(handleHash, 180);
      return () => clearTimeout(timer);
    }

    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  return (
    <div className="relative w-full min-h-screen overflow-x-hidden flex flex-col bg-transparent font-sans text-[var(--text)]">
      {/* 3-Act Video Guide Mascot: Attached to bottom corner, stays fixed while scrolling */}
      <LandingActorSequence
        guideEnabled={guideEnabled}
        onToggleGuide={(val) => setGuideEnabled(val)}
      />

      {/* Top Header Navigation with smooth transitions and tactile actions */}
      <SiteHeader
        onOpenContact={(subj) => handleOpenContact(subj)}
      />

      {/* Main Content Body */}
      <main className="flex-1 w-full relative z-10 pointer-events-auto">
        {/* HERO SECTION - Viewport-Fitted Single Screen Format */}
        <section
          id="overview"
          className="relative max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 min-h-[calc(100vh-4rem)] flex flex-col justify-between py-3 sm:py-5 lg:py-6"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center flex-1 my-auto">
            {/* Left Column: Company & Experience Centre Narrative */}
            <div className="lg:col-span-5 flex flex-col justify-center py-2">
              {/* Headings */}
              <div className="mb-6 sm:mb-7">
                <h1 className="text-[var(--navy)] font-black text-4xl sm:text-5xl lg:text-[50px] tracking-tight leading-[1.08]">
                  Aayam
                  <span className="block text-[#0070F2] text-2xl sm:text-3xl lg:text-[32px] font-extrabold tracking-tight mt-2 sm:mt-2.5">
                    AIS Experience Centre
                  </span>
                </h1>
                <p className="text-slate-600 font-semibold text-xs sm:text-sm mt-3 sm:mt-3.5">
                  13 Production Enterprise Products &amp; Clean Core Accelerators Built by AIS
                </p>
              </div>

              {/* Executive Description */}
              <p className="text-slate-700 text-sm sm:text-base max-w-xl leading-relaxed font-normal mb-8 sm:mb-9">
                Welcome to the official innovation experience centre of <strong>Abhiyanta India Solutions (AIS)</strong>. Explore our portfolio of 13 production-grade SAP BTP applications, business AI accelerators, and cloud frameworks engineered to modernize enterprise operations with zero ERP core drift.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3.5 sm:gap-4">
                <a
                  href="#pillars"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('pillars');
                  }}
                  className="h-12 px-7 rounded-xl bg-[#0070F2] hover:bg-[#0058C2] active:scale-95 text-white text-sm sm:text-base font-bold shadow-md hover:shadow-lg transition-all inline-flex items-center gap-2.5 cursor-pointer"
                >
                  <Layers className="w-4 h-4 text-cyan-200" />
                  <span>Explore Strategic Pillars</span>
                </a>

                {/* Request Briefing Button */}
                <button
                  type="button"
                  onClick={() => handleOpenContact('AIS Experience Centre Architecture Briefing')}
                  className="h-12 px-6 rounded-xl bg-white/90 hover:bg-white active:scale-95 backdrop-blur-md border border-[var(--border)] text-[var(--navy)] hover:text-[#0070F2] font-semibold text-xs sm:text-sm shadow-xs transition-all inline-flex items-center gap-2 cursor-pointer"
                >
                  <Mail className="w-4 h-4 text-[#0070F2]" />
                  <span>Request Briefing</span>
                </button>
              </div>
            </div>

            {/* Right Column: Featured Product Graphical Slider */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <ProductShowcaseSlider />
            </div>
          </div>

          {/* Bottom Scroll Indicator: Informs user that below content exists */}
          <div className="hidden lg:flex items-center justify-center pt-2 pb-0.5">
            <a
              href="#pillars"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('pillars');
              }}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 hover:text-[#0070F2] transition-colors cursor-pointer group"
            >
              <span>Scroll to explore 4 Strategic Pillars &amp; Solutions</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0070F2] group-hover:translate-y-0.5 transition-transform" />
            </a>
          </div>
        </section>

        {/* SECTION 2: FOUR STRATEGIC PILLARS */}
        <section
          id="pillars"
          className="relative max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-12 sm:pb-16 border-t border-[var(--border)]/70 scroll-mt-10"
        >
          {/* Section Heading */}
          <div className="mb-6 sm:mb-8 text-center max-w-3xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-black text-[var(--navy)] tracking-tight mb-2 sm:mb-2.5">
              Four Strategic Solution Pillars
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              How Abhiyanta India Solutions categorizes enterprise innovations — decoupling custom business logic from the SAP ERP core across standalone BTP runtimes, calculation view accelerators, data fabric, and business AI.
            </p>
          </div>

          {/* Elevated 4-Card Architectural Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {pillarsData.map((pillar) => {
              const meta = pillarDetails[pillar.id] || {
                numeral: `0${pillar.order}`,
                badgeCount: `${pillar.solutionCount} Products`,
                domainCategory: 'Enterprise Architecture',
                productChips: [],
              };

              return (
                <Link
                  key={pillar.id}
                  href={`/pillar/${pillar.id}`}
                  prefetch={true}
                  className="group relative bg-white/95 backdrop-blur-md rounded-2xl border shadow-xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 overflow-hidden flex flex-col justify-between h-full cursor-pointer"
                  style={{
                    borderColor: `${pillar.accent}35`,
                  }}
                >
                  {/* Top Ambient Accent Gradient Line */}
                  <div
                    className="h-1.5 w-full transition-opacity group-hover:opacity-100"
                    style={{
                      background: `linear-gradient(90deg, ${pillar.accent}, ${pillar.accent}80)`,
                    }}
                  />

                  {/* Card Main Body */}
                  <div className="p-4 sm:p-5 flex flex-col flex-1">
                    {/* Header Row: Icon & Numeral + Count */}
                    <div className="flex items-start justify-between gap-3 mb-4">
                      {/* Icon Container */}
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border shadow-2xs group-hover:scale-105 transition-transform duration-200"
                        style={{
                          backgroundColor: `${pillar.accent}12`,
                          borderColor: `${pillar.accent}30`,
                          color: pillar.accent,
                        }}
                      >
                        {pillarIconMap[pillar.icon] || <Layers className="w-6 h-6" />}
                      </div>

                      {/* Right Meta Column */}
                      <div className="flex flex-col items-end gap-1">
                        <span
                          className="text-[10px] font-mono font-black tracking-wider uppercase px-2 py-0.5 rounded-md border"
                          style={{
                            color: pillar.accent,
                            borderColor: `${pillar.accent}40`,
                            backgroundColor: `${pillar.accent}0a`,
                          }}
                        >
                          PILLAR {meta.numeral}
                        </span>

                        {pillar.comingSoon ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                            Roadmap
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                            {meta.badgeCount}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Domain Category Eyebrow */}
                    <span
                      className="text-[11px] font-bold uppercase tracking-wider block mb-1.5"
                      style={{ color: pillar.accent }}
                    >
                      {meta.domainCategory}
                    </span>

                    {/* Title */}
                    <h3 className="text-base font-bold text-[var(--navy)] mb-2 group-hover:text-[#0070F2] transition-colors leading-snug">
                      {pillar.title}
                    </h3>

                    {/* Tagline / Value Narrative */}
                    <p className="text-xs text-slate-600 leading-relaxed mb-4">
                      {pillar.tagline}
                    </p>

                    {/* Featured Built Products Strip */}
                    <div className="pt-3 pb-2 border-t border-slate-100 mt-auto">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                        Featured Innovations:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {meta.productChips.map((chip, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-50 text-slate-700 border border-slate-200"
                          >
                            {chip}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Card Bottom CTA Link Bar */}
                  <div className="px-5 sm:px-6 py-3.5 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between transition-colors group-hover:bg-blue-50/30">
                    <span className="text-xs font-bold text-[var(--navy)] group-hover:text-[#0070F2] transition-colors">
                      {pillar.comingSoon ? 'Preview AI Roadmap' : 'Inspect Pillar Hub'}
                    </span>
                    <div className="w-7 h-7 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 group-hover:bg-[#0070F2] group-hover:text-white group-hover:border-[#0070F2] transition-all duration-200 shadow-2xs group-hover:scale-105">
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* EXECUTIVE BRIEFING CALL TO ACTION */}
        <section className="relative max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24 pt-8">
          <div className="card bg-white/95 backdrop-blur-md border border-[var(--border)] rounded-2xl p-8 sm:p-12 shadow-[var(--shadow)] text-center max-w-4xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-black text-[var(--navy)] tracking-tight mb-4">
              Deploy AIS Products in Your SAP Landscape
            </h2>

            <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed mb-8">
              Schedule a guided architecture walkthrough with Abhiyanta India Solutions enterprise architects. Explore technical blueprints, test-drive live products in our BTP tenant, and evaluate turnkey enterprise deployment plans.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => handleOpenContact('AIS Experience Centre Executive Architecture Briefing')}
                className="h-12 px-8 rounded-xl bg-[#0070F2] hover:bg-[#0058C2] text-white font-bold text-sm sm:text-base shadow-md hover:shadow-lg transition-all inline-flex items-center gap-2.5 cursor-pointer"
              >
                <Mail className="w-4 h-4" />
                <span>Schedule Architecture Review</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Enterprise Footer */}
      <footer className="w-full bg-white/95 backdrop-blur-md border-t border-[var(--border)] py-8 relative z-10 pointer-events-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Brand & SAP Gold Partner Logos */}
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-5 sm:gap-6">
            <Link
              href="/"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('overview');
              }}
              className="inline-flex items-center active:scale-95 transition-transform"
              aria-label="Abhiyanta India Solutions (AIS)"
            >
              <img
                src="/media/ais-header-logo.png"
                alt="Abhiyanta India Solutions (AIS)"
                width={2366}
                height={517}
                loading="lazy"
                decoding="async"
                className="h-8 sm:h-9 w-auto object-contain select-none"
              />
            </Link>

            <div className="h-8 w-px bg-slate-200 hidden sm:block" />

            <a
              href="https://abhiyantatech.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center active:scale-95 transition-transform"
              aria-label="SAP Gold Partner - Abhiyanta India Solutions"
            >
              <img
                src="/media/sap-gold-partner-logo.png"
                alt="SAP Gold Partner"
                width={1867}
                height={1096}
                loading="lazy"
                decoding="async"
                className="h-9 sm:h-10.5 w-auto object-contain select-none"
              />
            </a>
          </div>

          {/* Copyright & Legal Attribution */}
          <div className="text-center md:text-right">
            <p className="text-xs font-semibold text-slate-700">
              © {new Date().getFullYear()} Abhiyanta India Solutions (AIS). All rights reserved.
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Enterprise SAP BTP, Modernization &amp; Business AI Innovation Centre
            </p>
          </div>
        </div>
      </footer>

      {/* Contact Dialog */}
      <ContactDialog
        isOpen={isContactOpen}
        onClose={() => setIsContactOpen(false)}
        solutionTitle={contactSubject}
      />
    </div>
  );
}
