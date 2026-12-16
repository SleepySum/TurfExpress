'use client';

import React from 'react';
import { useTurf } from '@/context/TurfContext';
import { ArrowUpRight, Moon, Sun, RefreshCw } from 'lucide-react';

interface NavbarProps {
  onScrollToTurfs?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onScrollToTurfs }) => {
  const {
    bookings,
    setIsHowItWorksOpen,
    setIsMyBookingsOpen,
    theme,
    toggleTheme,
    resetDemoData,
  } = useTurf();

  const activePassesCount = bookings.filter(
    (b) => b.status === 'soft_hold' || b.status === 'confirmed' || b.status === 'pending_approval'
  ).length;

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-cream/80 dark:bg-brunswick-950/85 border-b border-brunswick/15 dark:border-champagne/15 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        
        {/* Brand Wordmark (Inspired by Golf Club layout) */}
        <div className="flex items-center gap-3">
          <button 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2 text-left focus:outline-none group"
          >
            <div className="w-9 h-9 rounded-2xl bg-brunswick text-champagne dark:bg-champagne dark:text-brunswick flex items-center justify-center font-black text-lg tracking-tight shadow-sm group-hover:scale-105 transition-transform">
              T
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-brunswick dark:text-champagne block font-sans leading-none">
                <span className="text-buff font-black">T</span>
                <span className="text-paynes">urf</span>
                <span className="text-brunswick dark:text-champagne font-extrabold">Sync</span>
                <span className="text-moss font-black">.</span>
              </span>
              <span className="text-[10px] tracking-widest uppercase font-semibold text-paynes/80 dark:text-champagne/60 block mt-0.5">
                Nashik Arena Pass
              </span>
            </div>
          </button>
        </div>

        {/* Connected Capsule Pill Tabs (Exact Reference Match to Image 1 Top Nav) */}
        <nav className="hidden lg:flex items-center p-1 rounded-2xl bg-champagne/40 dark:bg-brunswick-900/60 border border-brunswick/15 dark:border-champagne/20 backdrop-blur-sm gap-1">
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="px-4 py-1.5 rounded-xl bg-brunswick text-champagne text-xs font-semibold shadow-xs transition hover:bg-brunswick-800 dark:bg-champagne dark:text-brunswick"
          >
            Turfs
          </button>

          <button
            onClick={onScrollToTurfs}
            className="px-3.5 py-1.5 rounded-xl border border-brunswick/15 dark:border-champagne/15 bg-white/70 dark:bg-brunswick-800/60 text-brunswick dark:text-champagne hover:bg-white dark:hover:bg-brunswick-800 text-xs font-medium transition"
          >
            Live Slots
          </button>
          
          <button
            onClick={() => setIsHowItWorksOpen(true)}
            className="px-3.5 py-1.5 rounded-xl border border-brunswick/15 dark:border-champagne/15 bg-white/70 dark:bg-brunswick-800/60 text-brunswick dark:text-champagne hover:bg-white dark:hover:bg-brunswick-800 text-xs font-medium transition"
          >
            Token Model
          </button>

          <button
            onClick={() => setIsMyBookingsOpen(true)}
            className="px-3.5 py-1.5 rounded-xl border border-brunswick/15 dark:border-champagne/15 bg-white/70 dark:bg-brunswick-800/60 text-brunswick dark:text-champagne hover:bg-white dark:hover:bg-brunswick-800 text-xs font-medium transition flex items-center gap-1.5"
          >
            <span>My Passes</span>
            {activePassesCount > 0 && (
              <span className="px-1.5 py-0.2 text-[10px] font-bold rounded-full bg-moss text-white dark:bg-moss dark:text-white">
                {activePassesCount}
              </span>
            )}
          </button>
        </nav>

        {/* Right Controls: Language/Mode Switcher & Book Now Pill */}
        <div className="flex items-center gap-2.5">
          
          {/* Stacked Mini Pill Toggle (Mode & Reset, inspired by It/En switcher in reference) */}
          <div className="flex items-center rounded-xl border border-brunswick/20 dark:border-champagne/20 bg-champagne/30 dark:bg-brunswick-900/60 p-0.5">
            <button
              onClick={toggleTheme}
              className="p-1.5 rounded-lg text-brunswick dark:text-champagne hover:bg-white/80 dark:hover:bg-brunswick-800 transition"
              title="Toggle Light / Dark Mode"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-amber-300" /> : <Moon className="w-3.5 h-3.5 text-brunswick" />}
            </button>
            <div className="h-4 w-px bg-brunswick/15 dark:bg-champagne/20" />
            <button
              onClick={resetDemoData}
              title="Reset Mock Bookings & Slots"
              className="p-1.5 rounded-lg text-paynes dark:text-champagne/70 hover:bg-white/80 dark:hover:bg-brunswick-800 transition text-xs"
            >
              <RefreshCw className="w-3 h-3" />
            </button>
          </div>

          {/* Primary Brunswick Green Capsule CTA (Exact Horizon/Golf Club Reference: Dark Pill) */}
          <button
            onClick={onScrollToTurfs}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-brunswick hover:bg-brunswick-800 text-champagne dark:bg-champagne dark:hover:bg-white dark:text-brunswick font-semibold text-xs sm:text-sm transition-all duration-200 shadow-sm active:scale-95"
          >
            <span>Book now</span>
            <ArrowUpRight className="w-4 h-4 stroke-[2.2]" />
          </button>
        </div>

      </div>
    </header>
  );
};
