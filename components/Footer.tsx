'use client';

import React from 'react';
import Link from 'next/link';
import { useTurf } from '@/context/TurfContext';
import { ArrowUpRight, Lock } from 'lucide-react';

export const Footer: React.FC = () => {
  const { setIsHowItWorksOpen } = useTurf();

  return (
    <footer className="mt-20 border-t border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-950 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        
        {/* Main Footer Row */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
          
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-charcoal text-white flex items-center justify-center font-bold text-base dark:bg-emerald-600">
                H
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white font-sans">
                Horizon <span className="text-turf font-semibold">Turfs</span>
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-sm leading-relaxed">
              The city-wide decentralized pre-booking token protocol for sports venues. Pay ₹100–₹200 online to lock remaining slots and settle in-person at kickoff.
            </p>

            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Bangalore City Network • 5 Premier Arenas Online</span>
            </div>
          </div>

          {/* Sports Supported */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Sports Arenas
            </h4>
            <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
              <li className="hover:text-slate-900 dark:hover:text-white cursor-pointer transition">
                5v5 & 7v7 Football Pitches
              </li>
              <li className="hover:text-slate-900 dark:hover:text-white cursor-pointer transition">
                High-Rebound Box Cricket Nets
              </li>
              <li className="hover:text-slate-900 dark:hover:text-white cursor-pointer transition">
                Panoramic Glass Padel Courts
              </li>
              <li className="hover:text-slate-900 dark:hover:text-white cursor-pointer transition">
                Tournament Pickleball Arenas
              </li>
            </ul>
          </div>

          {/* Quick Platform Actions */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Platform & Partners
            </h4>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => setIsHowItWorksOpen(true)}
                className="text-left text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-turf dark:hover:text-emerald-400 transition"
              >
                How Token Pre-Booking Works →
              </button>
              
              <Link
                href="/owner-portal"
                className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition mt-1"
              >
                <Lock className="w-3 h-3 text-slate-400" />
                <span>Restricted Turf Partner Portal</span>
                <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

        </div>

        {/* Bottom Disclaimer & Credits */}
        <div className="mt-12 pt-8 border-t border-slate-100 dark:border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Horizon Turfs. Inspired by editorial sports design aesthetics.</p>
          <div className="flex items-center gap-4">
            <span className="hover:underline cursor-pointer">Terms of Service</span>
            <span>•</span>
            <span className="hover:underline cursor-pointer">Token Cancellation Policy</span>
            <span>•</span>
            <span className="hover:underline cursor-pointer">Partner API</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
