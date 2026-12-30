'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Mail, Phone, X, UserCheck, Copy, Check } from 'lucide-react';
import siteData from '@/content/site.json';

export interface ContactData {
  name: string;
  role: string;
  email: string;
  phone?: string;
}

export interface ContactDialogProps {
  isOpen: boolean;
  onClose: () => void;
  contact?: ContactData | null;
  solutionTitle?: string;
}

export const ContactDialog: React.FC<ContactDialogProps> = ({
  isOpen,
  onClose,
  contact,
  solutionTitle,
}) => {
  const [mounted, setMounted] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const activeContact = contact || siteData.defaultContact;

  const handleCopyEmail = async (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!activeContact?.email) return;

    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(activeContact.email);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = activeContact.email;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 2500);
    } catch (err) {
      console.error('Failed to copy email:', err);
    }
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      const originalBodyOverflow = document.body.style.overflow;
      const originalHtmlOverflow = document.documentElement.style.overflow;
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';

      return () => {
        window.removeEventListener('keydown', handleKeyDown);
        document.body.style.overflow = originalBodyOverflow;
        document.documentElement.style.overflow = originalHtmlOverflow;
      };
    }
  }, [isOpen, onClose]);

  if (!isOpen || !mounted) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-[rgba(10,31,68,0.55)] backdrop-blur-xs animate-fadeIn"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 99999,
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="card w-full max-w-md max-h-[90vh] overflow-y-auto p-6 sm:p-8 relative bg-[var(--surface)] text-[var(--text)] border border-[var(--border)] shadow-2xl rounded-2xl m-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg text-[var(--text-dim)] hover:text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Dialog Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-[var(--brand-50)] text-[var(--brand)] flex items-center justify-center">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[var(--navy)] leading-tight">
              Direct Sales & Enterprise Contact
            </h3>
            {solutionTitle && (
              <p className="text-xs text-[var(--text-dim)] mt-0.5">
                Regarding: <span className="font-semibold text-[var(--text)]">{solutionTitle}</span>
              </p>
            )}
          </div>
        </div>

        {/* Contact Details Card */}
        <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] mb-6 space-y-3">
          <div>
            <h4 className="text-base font-bold text-[var(--navy)]">
              {activeContact.name}
            </h4>
            <p className="text-xs text-[var(--text-dim)] font-medium">
              {activeContact.role}
            </p>
          </div>

          <div className="pt-2 border-t border-[var(--border)] space-y-2.5 text-sm">
            <div className="flex items-center justify-between gap-2">
              <a
                href={`mailto:${activeContact.email}?subject=${encodeURIComponent(
                  solutionTitle ? `[AIS Architecture] Inquiry: ${solutionTitle}` : '[AIS Architecture] Enterprise Inquiry'
                )}`}
                className="flex items-center gap-2.5 text-[var(--brand)] hover:underline font-semibold break-all text-sm min-w-0"
                title="Send email via mail client"
              >
                <Mail className="w-4 h-4 shrink-0 text-[var(--brand)]" />
                <span className="truncate">{activeContact.email}</span>
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                title={emailCopied ? 'Email address copied!' : 'Copy email address'}
                aria-label={emailCopied ? 'Email address copied' : 'Copy email address to clipboard'}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer shrink-0 shadow-xs ${
                  emailCopied
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-600 dark:text-emerald-400 font-bold'
                    : 'bg-[var(--surface)] hover:bg-[var(--surface-2)] border-[var(--border)] text-[var(--text)] hover:text-[var(--brand)] hover:border-[var(--brand)]'
                }`}
              >
                {emailCopied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            {activeContact.phone && (
              <a
                href={`tel:${activeContact.phone}`}
                className="flex items-center gap-2.5 text-[var(--text)] hover:text-[var(--brand)] font-semibold"
              >
                <Phone className="w-4 h-4 shrink-0 text-[var(--text-dim)]" />
                <span>{activeContact.phone}</span>
              </a>
            )}
          </div>
        </div>

        {/* Direct Action */}
        <div className="flex items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handleCopyEmail}
            className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer shadow-xs ${
              emailCopied
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-600 dark:text-emerald-400'
                : 'bg-[var(--surface-2)] hover:bg-[var(--surface)] border-[var(--border)] text-[var(--navy)] hover:text-[var(--brand)] hover:border-[var(--brand)]'
            }`}
          >
            {emailCopied ? (
              <>
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Email Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-[var(--brand)]" />
                <span>Copy Mail Address</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="btn btn-secondary text-sm px-6"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
