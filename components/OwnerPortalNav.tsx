'use client';

import React from 'react';
import Link from 'next/link';
import { useTurf } from '@/context/TurfContext';
import { LogOut, Moon, Sun, ExternalLink, RefreshCw, Building2 } from 'lucide-react';

export const OwnerPortalNav: React.FC = () => {
  const {
    turfs,
    selectedTurfForOwner,
    setSelectedTurfForOwner,
    authenticatedTurfId,
    ownerLogout,
    theme,
    toggleTheme,
    resetDemoData,
    bookings,
  } = useTurf();

  const isMasterAccess = authenticatedTurfId === 'all';
  const activeTurf = turfs.find((t) => t.id === selectedTurfForOwner);
  const activeArrivals = bookings.filter(
    (b) =>
      (b.status === 'soft_hold' || b.status === 'confirmed' || b.status === 'pending_approval') &&
      (selectedTurfForOwner === 'all' || b.turfId === selectedTurfForOwner)
  ).length;

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-cream/90 dark:bg-brunswick-950/95 border-b border-brunswick/15 dark:border-champagne/15 text-brunswick dark:text-champagne transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        
        {/* Brand & Partner Badge */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-brunswick text-champagne dark:bg-champagne dark:text-brunswick flex items-center justify-center font-black text-lg shadow-sm">
            T
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold tracking-tight text-brunswick dark:text-champagne font-sans">
                <span className="text-buff font-black">T</span>
                <span className="text-paynes">urf</span>
                <span className="text-brunswick dark:text-champagne font-extrabold">Sync</span> <span className="text-moss font-bold">PartnerOS</span>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-champagne/60 dark:bg-moss/20 text-brunswick dark:text-moss-300 border border-brunswick/15 dark:border-moss/40 text-[10px] font-extrabold uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-moss animate-pulse" />
                Verified Partner
              </span>
            </div>
            <span className="text-[10px] tracking-widest uppercase font-semibold text-paynes dark:text-champagne/60 block -mt-0.5">
              Owner Management & Gate Portal
            </span>
          </div>
        </div>

        {/* Center Venue Selector (Master Access) or Locked Venue Pill */}
        <div className="hidden lg:flex items-center gap-2">
          <Building2 className="w-4 h-4 text-moss" />
          <span className="text-xs text-paynes dark:text-champagne/70 font-medium">Venue:</span>
          {isMasterAccess ? (
            <select
              value={selectedTurfForOwner}
              onChange={(e) => setSelectedTurfForOwner(e.target.value)}
              className="px-3.5 py-1.5 rounded-xl bg-white/90 dark:bg-brunswick-900/90 border border-brunswick/15 dark:border-champagne/20 text-xs font-semibold text-brunswick dark:text-champagne focus:outline-none focus:ring-1 focus:ring-moss cursor-pointer"
            >
              <option value="all">All 8 Managed City Venues</option>
              {turfs.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.locality})
                </option>
              ))}
            </select>
          ) : (
            <span className="px-3.5 py-1.5 rounded-xl bg-white/90 dark:bg-brunswick-900/90 border border-brunswick/15 dark:border-champagne/20 text-xs font-semibold text-brunswick dark:text-champagne">
              {activeTurf ? `${activeTurf.name} (${activeTurf.locality})` : 'Assigned Venue'}
            </span>
          )}
        </div>

        {/* Right Actions: Live Arrivals, Theme/Reset, Public Site Link, Sign Out */}
        <div className="flex items-center gap-2.5">
          
          {/* Live Pending Arrivals Indicator */}
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-champagne/40 dark:bg-brunswick-900/80 border border-brunswick/15 dark:border-champagne/20 text-xs font-semibold text-brunswick dark:text-champagne">
            <span className="w-2 h-2 rounded-full bg-buff animate-ping" />
            <span>{activeArrivals} Awaiting Arrival</span>
          </div>

          {/* Mini Pill Controls (Theme & Reset) */}
          <div className="flex items-center rounded-xl border border-brunswick/15 dark:border-champagne/20 bg-champagne/30 dark:bg-brunswick-900/60 p-0.5">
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
              title="Reset Demo Data"
              className="p-1.5 rounded-lg text-paynes dark:text-champagne/70 hover:bg-white/80 dark:hover:bg-brunswick-800 transition text-xs"
            >
              <RefreshCw className="w-3 h-3" />
            </button>
          </div>

          {/* Link to Public Player Site */}
          <Link
            href="/"
            target="_blank"
            className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/80 hover:bg-white dark:bg-brunswick-900 dark:hover:bg-brunswick-800 text-xs font-bold text-brunswick dark:text-champagne transition border border-brunswick/15 dark:border-champagne/20"
            title="Open Player Booking Site in new tab"
          >
            <span>Player Site</span>
            <ExternalLink className="w-3 h-3" />
          </Link>

          {/* Sign Out / Lock Portal */}
          <button
            onClick={ownerLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brunswick hover:bg-brunswick-800 text-champagne dark:bg-champagne dark:hover:bg-white dark:text-brunswick text-xs font-bold transition shadow-xs active:scale-95"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Lock Portal</span>
          </button>
        </div>

      </div>
    </header>
  );
};
