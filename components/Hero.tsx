'use client';

import React from 'react';
import Image from 'next/image';
import { useTurf } from '@/context/TurfContext';
import { ArrowUpRight } from 'lucide-react';

interface HeroProps {
  onExploreClick?: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onExploreClick }) => {
  const { totalAvailableSlotsToday, isHydrated } = useTurf();

  return (
    <section className="pt-2 pb-8 sm:pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Split-Screen Modern Editorial Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
        
        {/* ========================================================================= */}
        {/* LEFT COLUMN: Editorial Copy, Signature Wordmark & Dark Explore Button */}
        {/* ========================================================================= */}
        <div className="lg:col-span-5 rounded-[28px] sm:rounded-[36px] bg-champagne/30 dark:bg-brunswick-900/40 border border-brunswick/15 dark:border-champagne/15 p-6 sm:p-8 lg:p-10 flex flex-col justify-between shadow-subtle min-h-[360px] lg:min-h-[420px]">
          
          {/* Top Tag & Context */}
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-brunswick/20 dark:border-champagne/20 bg-white/70 dark:bg-brunswick-800/80 text-brunswick dark:text-champagne text-xs font-semibold tracking-wide shadow-xs">
              <span className="w-2 h-2 rounded-full bg-moss animate-ping" />
              <span>Nashik Sports Arena Pass • Zero-Deposit Hold</span>
            </div>

            {/* Sub-Headline Quote */}
            <p className="text-base sm:text-lg text-brunswick dark:text-champagne/90 font-medium leading-relaxed max-w-md pt-1">
              TurfSync is the place where sport, comfort and instant booking meet perfectly.
            </p>
          </div>

          {/* Bottom Area: Brand Wordmark + Explore CTA */}
          <div className="pt-8 lg:pt-10 space-y-6">
            
            {/* Monumental Wordmark */}
            <div>
              <h1 className="text-6xl sm:text-7xl xl:text-[5.25rem] font-black tracking-tight leading-[0.9] font-sans">
                <span className="text-buff">T</span>
                <span className="text-paynes">urf</span>
                <br />
                <span className="text-brunswick dark:text-champagne">sync</span>
                <span className="text-moss">.</span>
              </h1>
            </div>

            {/* Bottom Row: Dark Pill "Explore →" and Live Empty Slots Counter */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              
              <button
                onClick={onExploreClick}
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-brunswick hover:bg-brunswick-800 text-champagne dark:bg-champagne dark:text-brunswick dark:hover:bg-white font-semibold text-sm transition-all duration-200 shadow-md hover:scale-105 active:scale-95 group"
              >
                <span>Explore</span>
                <ArrowUpRight className="w-4 h-4 stroke-[2.2] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </button>

              <button
                onClick={onExploreClick}
                className="flex items-center gap-2 px-4 py-2.5 rounded-full border border-brunswick/20 dark:border-champagne/20 bg-white/70 dark:bg-brunswick-800/80 text-brunswick dark:text-champagne text-xs font-bold transition hover:bg-white dark:hover:bg-brunswick-700 shadow-xs"
              >
                <span className="w-2 h-2 rounded-full bg-moss animate-pulse shrink-0" />
                <span>
                  {isHydrated ? `${totalAvailableSlotsToday} Open Slots Tonight` : 'Loading Live Slots...'}
                </span>
              </button>

            </div>

          </div>

        </div>

        {/* ========================================================================= */}
        {/* RIGHT COLUMN: Resized Floodlit Turf Stadium Pitch Illustration */}
        {/* ========================================================================= */}
        <div className="lg:col-span-7 rounded-[28px] sm:rounded-[36px] overflow-hidden relative shadow-float aspect-[16/9] lg:aspect-auto lg:min-h-[420px] border border-brunswick/20 dark:border-champagne/20 bg-[#0D1D15] flex flex-col justify-between p-5 sm:p-7">
          
          {/* Floodlit Pixel Football Turf Visual */}
          <div className="absolute inset-0 pointer-events-none z-0">
            <Image
              src="/images/hero-turf-pitch.jpg"
              alt="Floodlit night football turf match in Nashik"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-contain object-center scale-[1.03]"
            />
            {/* Soft perimeter blend into card background */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_58%,rgba(11,25,19,0.72)_100%)]" />
          </div>

          {/* Top Pill Overlay: Arena Status */}
          <div className="relative z-10 flex items-center justify-between">
            <span className="px-3.5 py-1.5 rounded-full bg-brunswick-950/80 backdrop-blur-md border border-champagne/20 text-champagne font-bold text-xs tracking-wider uppercase shadow-sm flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-moss" />
              <span>Nashik Premier Arenas</span>
            </span>
          </div>

        </div>

      </div>
    </section>
  );
};
