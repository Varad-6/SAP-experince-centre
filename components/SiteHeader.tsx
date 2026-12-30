'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Mail, Layers } from 'lucide-react';
import { ContactDialog } from '@/components/ContactDialog';

export interface SiteHeaderProps {
  guideEnabled?: boolean;
  onToggleGuide?: (enabled: boolean) => void;
  onOpenContact?: (subject?: string) => void;
}

export const SiteHeader: React.FC<SiteHeaderProps> = ({
  guideEnabled,
  onToggleGuide,
  onOpenContact,
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const [internalContactOpen, setInternalContactOpen] = useState(false);
  const [internalContactSubject, setInternalContactSubject] = useState(
    'AIS Experience Centre Architecture Consultation'
  );

  const handleOpenContactModal = (subject?: string) => {
    if (onOpenContact) {
      onOpenContact(subject);
    } else {
      if (subject) setInternalContactSubject(subject);
      setInternalContactOpen(true);
    }
  };

  const smoothScrollTo = (targetId: string) => {
    const el = document.getElementById(targetId);
    if (el) {
      // For pillars, offset by 36px so it scrolls past the top divider and positions
      // the heading cleanly 16px below the navbar while giving full visibility to the 4 cards.
      const headerOffset = targetId === 'pillars' ? 36 : 72;
      const elPosition = el.getBoundingClientRect().top;
      const offsetPosition = elPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: Math.max(0, offsetPosition),
        behavior: 'smooth',
      });
      window.history.pushState(null, '', `#${targetId}`);
    }
  };

  const handleOverviewClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (pathname === '/') {
      e.preventDefault();
      smoothScrollTo('overview');
    }
  };

  const handlePillarsClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (pathname === '/') {
      e.preventDefault();
      smoothScrollTo('pillars');
    }
  };

  const handleBrandClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (pathname === '/') {
      e.preventDefault();
      smoothScrollTo('overview');
    }
  };

  const isPillarsActive = pathname === '/pillars' || pathname.startsWith('/pillar/');

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white/90 backdrop-blur-md border-b border-[var(--border)] transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Brand Identity: AIS Official Brand Logo */}
          <Link
            href="/"
            onClick={handleBrandClick}
            className="flex items-center gap-2 group active:scale-95 transition-all duration-150 py-1"
            aria-label="Abhiyanta India Solutions (AIS)"
          >
            <img
              src="/media/ais-header-logo.png"
              alt="Abhiyanta India Solutions (AIS)"
              width={2366}
              height={517}
              loading="eager"
              decoding="async"
              className="h-8 sm:h-9 w-auto object-contain select-none transition-opacity duration-150 group-hover:opacity-90"
            />
          </Link>

          {/* Quick Navigation Links */}
          <nav className="hidden md:flex items-center gap-1.5 text-xs font-semibold text-[var(--navy)]">
            <a
              href={pathname === '/' ? '#overview' : '/#overview'}
              onClick={handleOverviewClick}
              className="px-3 py-2 rounded-lg hover:bg-[var(--surface-2)] active:scale-95 transition-all duration-150 cursor-pointer"
            >
              Overview
            </a>

            <a
              href={pathname === '/' ? '#pillars' : '/#pillars'}
              onClick={handlePillarsClick}
              className={`px-3 py-2 rounded-lg active:scale-95 transition-all duration-150 cursor-pointer ${
                isPillarsActive
                  ? 'bg-[var(--surface-2)] text-[#0070F2] font-bold'
                  : 'hover:bg-[var(--surface-2)] text-[var(--navy)]'
              }`}
            >
              4 Strategic Pillars
            </a>
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2.5">
            {/* Contact Dialog Trigger */}
            <button
              type="button"
              onClick={() =>
                handleOpenContactModal(
                  'AIS Experience Centre Executive Architecture Consultation'
                )
              }
              className="h-9 px-4 rounded-lg bg-[#0070F2] hover:bg-[#0058C2] active:scale-95 text-white text-xs font-bold shadow-xs hover:shadow-sm transition-all duration-150 inline-flex items-center gap-2 cursor-pointer"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Contact Team</span>
            </button>
          </div>
        </div>
      </header>

      {/* Internal Contact Dialog if used without external state */}
      {!onOpenContact && (
        <ContactDialog
          isOpen={internalContactOpen}
          onClose={() => setInternalContactOpen(false)}
          solutionTitle={internalContactSubject}
        />
      )}
    </>
  );
};

export default SiteHeader;
