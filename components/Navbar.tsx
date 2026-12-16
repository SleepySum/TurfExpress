'use client';

import React from 'react';
import Image from 'next/image';
import { useSession, signIn, signOut } from 'next-auth/react';
import { useTurf } from '@/context/TurfContext';
import { ArrowUpRight, Moon, Sun, RefreshCw, LogOut } from 'lucide-react';

interface NavbarProps {
  onScrollToTurfs?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onScrollToTurfs }) => {
  const { data: session, status } = useSession();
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

        {/* Right Controls: Auth, Mode/Reset & Book Now Pill */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Google Auth Status */}
          {status === 'loading' ? (
            <div
              aria-label="Loading account session"
              className="h-9 w-28 sm:w-36 rounded-full bg-champagne/50 dark:bg-brunswick-800/80 animate-pulse border border-brunswick/10 dark:border-champagne/10"
            />
          ) : status === 'authenticated' && session?.user ? (
            <div className="flex items-center gap-2 pl-1.5 pr-2 py-1 rounded-full border border-brunswick/20 dark:border-champagne/20 bg-white/85 dark:bg-brunswick-900/80 shadow-xs">
              {session.user.image ? (
                <Image
                  src={session.user.image}
                  alt={session.user.name || 'Google Profile'}
                  width={28}
                  height={28}
                  className="w-7 h-7 rounded-full object-cover border border-moss/40"
                />
              ) : (
                <span className="w-7 h-7 rounded-full bg-brunswick text-champagne dark:bg-champagne dark:text-brunswick text-xs font-black flex items-center justify-center">
                  {(session.user.name || session.user.email || 'U').charAt(0).toUpperCase()}
                </span>
              )}
              <span className="hidden md:inline text-xs font-bold text-brunswick dark:text-champagne max-w-[110px] truncate">
                {session.user.name || session.user.email}
              </span>
              <button
                type="button"
                onClick={() => signOut()}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-champagne/50 hover:bg-rose-100 text-brunswick hover:text-rose-700 dark:bg-brunswick-800 dark:hover:bg-rose-950/60 dark:text-champagne dark:hover:text-rose-300 text-[11px] font-bold transition"
                title="Sign Out"
              >
                <LogOut className="w-3 h-3" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => signIn('google')}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-brunswick/20 dark:border-champagne/20 bg-white/90 hover:bg-white dark:bg-brunswick-900/80 dark:hover:bg-brunswick-800 text-brunswick dark:text-champagne text-xs font-bold shadow-xs transition active:scale-95"
            >
              <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span>Sign in with Google</span>
            </button>
          )}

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
