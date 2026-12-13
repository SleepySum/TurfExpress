'use client';

import React from 'react';
import { ShieldCheck, Zap, QrCode, ArrowDown } from 'lucide-react';

export const EditorialSection: React.FC<{ onScrollToEngine?: () => void }> = ({ onScrollToEngine }) => {
  return (
    <section className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-b border-brunswick/15 dark:border-champagne/15">
      {/* Two-Column Asymmetric Editorial Layout (Horizon / Golf Club Reference Style) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 items-start">
        
        {/* Left Column: Small Pill Tag & Quick Highlights */}
        <div className="lg:col-span-4 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-brunswick/20 dark:border-champagne/20 bg-champagne/40 dark:bg-brunswick-900/60 text-brunswick dark:text-champagne text-xs font-bold tracking-wide shadow-xs">
            <span>About TurfSync</span>
          </div>

          <p className="text-xs sm:text-sm text-paynes dark:text-champagne/70 font-normal leading-relaxed">
            Eliminating 100% upfront lockups and phone-call booking friction. Discover open time slots across premier box cricket and football arenas in Nashik.
          </p>

          <div className="pt-2 flex flex-col gap-2.5">
            <div className="flex items-center gap-2.5 text-xs text-brunswick dark:text-champagne/90">
              <span className="w-5 h-5 rounded-full bg-champagne text-brunswick dark:bg-moss dark:text-brunswick-950 flex items-center justify-center shrink-0 shadow-xs">
                <Zap className="w-3 h-3 fill-current" />
              </span>
              <span><strong>₹100–₹150 Token Deposit</strong> locks the slot instantly in your name</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-brunswick dark:text-champagne/90">
              <span className="w-5 h-5 rounded-full bg-champagne text-brunswick dark:bg-moss dark:text-brunswick-950 flex items-center justify-center shrink-0 shadow-xs">
                <QrCode className="w-3 h-3" />
              </span>
              <span><strong>Instant Digital Gate Pass</strong> with unique 6-character token & QR code</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-brunswick dark:text-champagne/90">
              <span className="w-5 h-5 rounded-full bg-champagne text-brunswick dark:bg-moss dark:text-brunswick-950 flex items-center justify-center shrink-0 shadow-xs">
                <ShieldCheck className="w-3 h-3" />
              </span>
              <span><strong>Pay Remaining ₹550–₹750</strong> in-person to the turf manager at kickoff</span>
            </div>
          </div>
        </div>

        {/* Right Column: Bold, High-Contrast Editorial Statement */}
        <div className="lg:col-span-8">
          <blockquote className="text-xl sm:text-2xl md:text-3xl text-brunswick dark:text-champagne font-normal leading-snug tracking-tight font-sans">
            Finding an open turf in Nashik shouldn&apos;t mean chasing phone calls or paying full venue fees before your team even shows up. With TurfSync, <span className="font-bold text-moss underline decoration-buff/80 decoration-2 underline-offset-4">lock any open box cricket or football slot for ₹150</span>, receive an instant digital gate pass, and settle the venue balance directly when you arrive at kickoff.
          </blockquote>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-brunswick/15 dark:border-champagne/15">
            <div className="flex items-center gap-6 text-xs text-paynes dark:text-champagne/70">
              <div>
                <span className="font-bold text-brunswick dark:text-champagne text-sm block">100%</span>
                <span>Slot Lock Guarantee</span>
              </div>
              <div className="h-6 w-px bg-brunswick/15 dark:bg-champagne/20" />
              <div>
                <span className="font-bold text-brunswick dark:text-champagne text-sm block">6-Char</span>
                <span>Digital Gate Token</span>
              </div>
              <div className="h-6 w-px bg-brunswick/15 dark:bg-champagne/20" />
              <div>
                <span className="font-bold text-brunswick dark:text-champagne text-sm block">Real-Time</span>
                <span>Owner Gate Sync</span>
              </div>
            </div>

            {onScrollToEngine && (
              <button
                onClick={onScrollToEngine}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-brunswick dark:text-champagne hover:text-moss transition"
              >
                <span>Jump to Live Slot Engine</span>
                <ArrowDown className="w-3.5 h-3.5 animate-bounce text-moss" />
              </button>
            )}
          </div>
        </div>

      </div>
    </section>
  );
};
