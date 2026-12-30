'use client';

import React from 'react';
import { AlertCircle, CheckCircle2, Layers } from 'lucide-react';
import type { DemoBriefingData } from '@/lib/schema';

interface MetricItem {
  value: string;
  label: string;
  delta?: string;
}

interface DemoBriefingProps {
  solutionTitle: string;
  briefing: DemoBriefingData;
  sapComponents: string[];
  impactMetrics?: MetricItem[];
  totalSlides: number;
}

export const DemoBriefing: React.FC<DemoBriefingProps> = ({
  briefing,
  sapComponents,
  impactMetrics = [],
  totalSlides,
}) => {
  const displayMetrics = impactMetrics.slice(0, 3);
  const displayStack = sapComponents.slice(0, 4);

  return (
    <div className="flex-1 min-h-0 flex flex-col justify-between gap-2.5 overflow-y-auto lg:overflow-hidden">
      {/* Asymmetric 5:7 Problem vs Abhiyanta Solution Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 sm:gap-3 flex-1 min-h-0 items-stretch">
        {/* Left Panel (5 cols): The Business Problem (Neutral Slate Quartz surface) */}
        <section
          aria-labelledby="briefing-problem-heading"
          className="md:col-span-5 rounded-xl bg-slate-50/90 border border-slate-200 p-3 sm:p-3.5 flex flex-col justify-between gap-2 min-w-0"
        >
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#991B1B]">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 text-[#B91C1C]" aria-hidden="true" />
              <span>The Business Problem</span>
            </div>

            <h2
              id="briefing-problem-heading"
              className="text-[13.5px] sm:text-[14.5px] font-bold text-[var(--navy)] leading-snug"
            >
              {briefing.problemHeadline}
            </h2>

            <p className="text-xs text-slate-700 leading-[1.4]">
              {briefing.problemSummary}
            </p>
          </div>

          <ul className="pt-2 border-t border-slate-200/80 space-y-1 m-0 p-0 list-none">
            {briefing.problemPoints.slice(0, 3).map((point, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-[11.5px] sm:text-[12px] text-slate-700 leading-[1.35]"
              >
                <span
                  className="text-[#B91C1C] font-bold mt-0.5 shrink-0"
                  aria-hidden="true"
                >
                  &bull;
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Right Panel (7 cols): What Abhiyanta Is Solving (Crisp White Editorial Quartz surface) */}
        <section
          aria-labelledby="briefing-solution-heading"
          className="md:col-span-7 rounded-xl bg-[var(--surface)] border border-slate-200 p-3 sm:p-3.5 flex flex-col justify-between gap-2 min-w-0"
        >
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--brand-600)]">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-[var(--brand)]" aria-hidden="true" />
              <span>What Abhiyanta (AIS) Is Solving</span>
            </div>

            <h2
              id="briefing-solution-heading"
              className="text-[13.5px] sm:text-[14.5px] font-bold text-[var(--navy)] leading-snug"
            >
              {briefing.solutionHeadline}
            </h2>

            <p className="text-xs text-slate-700 leading-[1.4]">
              {briefing.solutionSummary}
            </p>

            <ul className="space-y-1 pt-0.5 m-0 p-0 list-none">
              {briefing.solutionPoints.slice(0, 3).map((point, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-[11.5px] sm:text-[12px] text-slate-700 leading-[1.35]"
                >
                  <span
                    className="text-[var(--brand)] font-bold mt-0.5 shrink-0"
                    aria-hidden="true"
                  >
                    &bull;
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Compact Documented Outcome Strip */}
          {displayMetrics.length > 0 && (
            <div className="pt-2 mt-auto border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-2">
              {displayMetrics.map((m, idx) => (
                <div
                  key={idx}
                  className="rounded-lg bg-slate-50 border border-slate-200/80 px-2.5 py-1.5 min-w-0"
                >
                  <div className="text-[13px] font-bold text-[var(--navy)] leading-tight truncate">
                    {m.value}
                  </div>
                  <div className="text-[11px] font-medium text-[var(--text-dim)] leading-tight truncate">
                    {m.label}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Compact Single-Row Clean Core Stack Footer */}
      <div className="shrink-0 rounded-lg bg-slate-50 border border-slate-200 px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--navy)] shrink-0">
            <Layers className="w-3.5 h-3.5 text-[var(--brand)] shrink-0" aria-hidden="true" />
            <span>SAP Clean Core:</span>
          </span>
          <span className="text-slate-600 font-medium truncate">
            {displayStack.join(' · ')}
          </span>
        </div>
        <span className="font-semibold text-[var(--brand-600)] shrink-0">
          {totalSlides} Walkthrough Slides Next
        </span>
      </div>
    </div>
  );
};
