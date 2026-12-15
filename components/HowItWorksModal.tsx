'use client';

import React, { useEffect } from 'react';
import { useTurf } from '@/context/TurfContext';
import { X, Zap, ShieldCheck, CheckCircle2 } from 'lucide-react';

export const HowItWorksModal: React.FC = () => {
  const { isHowItWorksOpen, setIsHowItWorksOpen } = useTurf();

  useEffect(() => {
    if (!isHowItWorksOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsHowItWorksOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isHowItWorksOpen, setIsHowItWorksOpen]);

  if (!isHowItWorksOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="How the Pre-Booking Token Model Works"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brunswick-950/80 backdrop-blur-md animate-fadeIn"
    >
      <div className="relative w-full max-w-2xl rounded-[32px] bg-cream dark:bg-brunswick-950 border border-brunswick/15 dark:border-champagne/15 shadow-modal overflow-hidden max-h-[92vh] flex flex-col text-brunswick dark:text-champagne">
        
        {/* Header */}
        <div className="p-6 border-b border-brunswick/10 dark:border-champagne/10 bg-champagne/30 dark:bg-brunswick-900/60 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-champagne text-brunswick dark:bg-champagne/20 dark:text-champagne flex items-center justify-center shadow-xs">
              <Zap className="w-4 h-4 fill-current text-moss" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-brunswick dark:text-champagne">
                How the Pre-Booking Token Model Works
              </h3>
              <p className="text-xs text-paynes dark:text-champagne/60">
                Fair, transparent, zero-friction sports venue booking protocol
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsHowItWorksOpen(false)}
            className="w-9 h-9 rounded-full bg-champagne/50 hover:bg-champagne dark:bg-brunswick-800 dark:hover:bg-brunswick-750 text-brunswick dark:text-champagne flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6">
          
          {/* 3 Step Visual Flow */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Step 1 */}
            <div className="p-5 rounded-2xl bg-white dark:bg-brunswick-900/60 border border-brunswick/15 dark:border-champagne/15 space-y-3 shadow-xs">
              <span className="w-8 h-8 rounded-full bg-brunswick text-champagne dark:bg-champagne dark:text-brunswick flex items-center justify-center text-xs font-black shadow-xs">
                1
              </span>
              <h4 className="font-bold text-brunswick dark:text-champagne text-sm">
                Pick Your Time Slot
              </h4>
              <p className="text-xs text-paynes dark:text-champagne/70 leading-relaxed font-normal">
                Browse real-time open slots across city turfs for Football, Box Cricket, Padel, and Pickleball under LED floodlights.
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-5 rounded-2xl bg-champagne/45 dark:bg-brunswick-900 border-2 border-moss dark:border-moss/60 space-y-3 shadow-sm">
              <span className="w-8 h-8 rounded-full bg-moss text-white flex items-center justify-center text-xs font-black shadow-xs">
                2
              </span>
              <h4 className="font-bold text-brunswick dark:text-champagne text-sm">
                Pay ₹150 Token Deposit
              </h4>
              <p className="text-xs text-brunswick/80 dark:text-champagne/80 leading-relaxed font-normal">
                Lock the slot instantly via UPI. You get a digital boarding pass with a unique 6-character token (e.g. <strong className="font-extrabold text-moss font-mono">#TR-8492K</strong>) and dynamic QR code.
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-5 rounded-2xl bg-white dark:bg-brunswick-900/60 border border-brunswick/15 dark:border-champagne/15 space-y-3 shadow-xs">
              <span className="w-8 h-8 rounded-full bg-brunswick text-champagne dark:bg-champagne dark:text-brunswick flex items-center justify-center text-xs font-black shadow-xs">
                3
              </span>
              <h4 className="font-bold text-brunswick dark:text-champagne text-sm">
                Pay Balance at Venue
              </h4>
              <p className="text-xs text-paynes dark:text-champagne/70 leading-relaxed font-normal">
                Show your token at the turf reception desk. Settle the remaining balance (e.g. ₹1,050) in cash or UPI and enjoy kickoff!
              </p>
            </div>

          </div>

          {/* Why Both Players and Turf Owners Love It */}
          <div className="p-5 rounded-2xl bg-champagne/20 dark:bg-brunswick-900/40 border border-brunswick/15 dark:border-champagne/15 space-y-4">
            <h5 className="font-bold text-xs uppercase tracking-wider text-brunswick dark:text-champagne flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-moss" />
              <span>Core Benefits of the Pre-Booking Token Protocol</span>
            </h5>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <span className="font-bold text-brunswick dark:text-champagne flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-moss" />
                  <span>No Heavy Upfront Lockup</span>
                </span>
                <p className="text-paynes dark:text-champagne/70 pl-5 leading-relaxed">
                  Players don&apos;t need to collect full ₹1,600 from team members before booking. Pay only ₹150 upfront.
                </p>
              </div>

              <div className="space-y-1">
                <span className="font-bold text-brunswick dark:text-champagne flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-moss" />
                  <span>Zero No-Show Guarantee</span>
                </span>
                <p className="text-paynes dark:text-champagne/70 pl-5 leading-relaxed">
                  Turf owners are protected against casual cancellations while keeping prime slots filled.
                </p>
              </div>

              <div className="space-y-1">
                <span className="font-bold text-brunswick dark:text-champagne flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-moss" />
                  <span>Instant Offline Gate Sync</span>
                </span>
                <p className="text-paynes dark:text-champagne/70 pl-5 leading-relaxed">
                  Owners can manually block walk-ins with 1 click to eliminate double-booking confusion.
                </p>
              </div>

              <div className="space-y-1">
                <span className="font-bold text-brunswick dark:text-champagne flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-moss" />
                  <span>Sub-second Verification</span>
                </span>
                <p className="text-paynes dark:text-champagne/70 pl-5 leading-relaxed">
                  Check-in takes just 2 seconds with quick 6-character token lookup or QR scan.
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={() => setIsHowItWorksOpen(false)}
            className="w-full py-3.5 rounded-full bg-brunswick hover:bg-brunswick-800 text-champagne dark:bg-champagne dark:text-brunswick dark:hover:bg-champagne/90 font-bold text-sm transition shadow-lg"
          >
            Got it, Let&apos;s Book!
          </button>

        </div>

      </div>
    </div>
  );
};
