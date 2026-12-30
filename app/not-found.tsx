import React from 'react';
import Link from 'next/link';
import { Compass, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[calc(100vh-56px)] flex items-center justify-center p-6 text-center">
      <div className="max-w-md p-8 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-lg space-y-4">
        <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#0070F2] flex items-center justify-center mx-auto border border-blue-200">
          <Compass className="w-6 h-6 text-[#0070F2]" />
        </div>

        <h1 className="text-xl font-bold text-[var(--navy)]">Page Not Found</h1>

        <p className="text-xs text-[var(--text-dim)] leading-relaxed">
          The requested SAP Experience Centre route does not exist or has been moved.
        </p>

        <div className="pt-2">
          <Link
            href="/"
            className="btn btn-primary inline-flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-xl"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Experience Centre</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
