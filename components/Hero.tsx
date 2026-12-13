'use client';

import React from 'react';
import { useTurf } from '@/context/TurfContext';
import { ArrowUpRight, ArrowDownRight, Sparkles } from 'lucide-react';

interface HeroProps {
  onExploreClick?: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onExploreClick }) => {
  const { totalAvailableSlotsToday } = useTurf();

  return (
    <section className="pt-2 pb-8 sm:pb-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Split-Screen Modern Editorial Grid (Exact Layout from Reference Image) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        
        {/* ========================================================================= */}
        {/* LEFT COLUMN: Editorial Copy, Signature Wordmark & Dark Explore Button */}
        {/* ========================================================================= */}
        <div className="lg:col-span-6 rounded-[32px] sm:rounded-[40px] bg-champagne/30 dark:bg-brunswick-900/40 border border-brunswick/15 dark:border-champagne/15 p-6 sm:p-10 lg:p-12 flex flex-col justify-between shadow-subtle min-h-[480px] sm:min-h-[560px]">
          
          {/* Top Tag & Context */}
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-brunswick/20 dark:border-champagne/20 bg-white/70 dark:bg-brunswick-800/80 text-brunswick dark:text-champagne text-xs font-semibold tracking-wide shadow-xs">
              <span className="w-2 h-2 rounded-full bg-moss animate-ping" />
              <span>Nashik Sports Arena Pass • Pre-Booking Token Protocol</span>
            </div>

            {/* Sub-Headline Quote (Direct match to "Golf Club is the place where...") */}
            <p className="text-base sm:text-lg md:text-xl text-brunswick dark:text-champagne/90 font-medium leading-relaxed max-w-md pt-2">
              TurfSync is the place where sport, comfort and instant booking meet perfectly.
            </p>
          </div>

          {/* Bottom Area: Massive Asymmetric Brand Wordmark + Explore CTA */}
          <div className="pt-10 sm:pt-14 space-y-8">
            
            {/* Monumental Wordmark (Styled exactly like "Golf club." with Buff/Payne's/Brunswick letters) */}
            <div>
              <h1 className="text-6xl sm:text-7xl md:text-8xl font-black tracking-tight leading-[0.9] font-sans">
                <span className="text-buff">T</span>
                <span className="text-paynes">urf</span>
                <br />
                <span className="text-brunswick dark:text-champagne">sync</span>
                <span className="text-moss">.</span>
              </h1>
            </div>

            {/* Bottom Row: Dark Pill "Explore →" and Live Empty Slots Counter */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              
              {/* Dark Capsule Button (Direct match to the "Explore →" button in reference) */}
              <button
                onClick={onExploreClick}
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-brunswick hover:bg-brunswick-800 text-champagne dark:bg-champagne dark:text-brunswick dark:hover:bg-white font-semibold text-sm transition-all duration-200 shadow-md hover:scale-105 active:scale-95 group"
              >
                <span>Explore</span>
                <ArrowUpRight className="w-4 h-4 stroke-[2.2] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </button>

              {/* Dynamic Empty Slots Button */}
              <button
                onClick={onExploreClick}
                className="flex items-center gap-2 px-4 py-2.5 rounded-full border border-brunswick/20 dark:border-champagne/20 bg-white/70 dark:bg-brunswick-800/80 text-brunswick dark:text-champagne text-xs font-bold transition hover:bg-white dark:hover:bg-brunswick-700 shadow-xs"
              >
                <span className="w-2 h-2 rounded-full bg-moss animate-pulse shrink-0" />
                <span>{totalAvailableSlotsToday} Open Slots Tonight</span>
              </button>

            </div>

          </div>

        </div>

        {/* ========================================================================= */}
        {/* RIGHT COLUMN: Top-Down Aerial Turf Illustration Card with Corner Pill */}
        {/* ========================================================================= */}
        <div className="lg:col-span-6 rounded-[32px] sm:rounded-[40px] overflow-hidden relative shadow-float min-h-[480px] sm:min-h-[560px] border border-brunswick/20 dark:border-champagne/20 bg-moss/90 flex flex-col justify-between p-6 sm:p-10">
          
          {/* Top-Down Art: Realistic Styled Turf with Mown Fairway Stripes & Organic Sand Crease Curves */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
            {/* Background Base Mown Grass Gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#779432] via-[#88A33B] to-[#516423]" />

            {/* Alternating Mown Fairway Diagonal Grass Stripes */}
            <div 
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage: `repeating-linear-gradient(45deg, #1B4436 0, #1B4436 45px, transparent 45px, transparent 90px)`,
              }}
            />

            {/* Organic Sand Bunker / Crease Curve (Champagne & Buff - Exact match to left sand trap in reference) */}
            <svg 
              className="absolute -top-12 -left-16 w-80 h-96 opacity-90 drop-shadow-md"
              viewBox="0 0 300 400" 
              fill="none" 
              xmlns="http://www.w3.org/2000/svg"
            >
              <path 
                d="M40 0 C 160 50, 220 160, 160 260 C 100 360, 40 380, 0 400 L 0 0 Z" 
                fill="#F9E4C5" 
              />
              <path 
                d="M20 20 C 130 70, 180 160, 130 250 C 90 330, 30 350, 0 380 L 0 20 Z" 
                fill="#FCF5E8" 
              />
              <path 
                d="M5 40 C 90 90, 130 160, 95 240 C 70 300, 20 320, 0 350 L 0 40 Z" 
                fill="#FFFFFF" 
                opacity="0.6"
              />
            </svg>

            {/* Secondary Organic Sand Curve at Bottom-Left */}
            <svg 
              className="absolute -bottom-16 -left-10 w-72 h-80 opacity-80" 
              viewBox="0 0 300 350" 
              fill="none"
            >
              <path 
                d="M0 80 C 120 70, 180 180, 120 280 C 80 340, 20 350, 0 350 Z" 
                fill="#DDAD8A" 
                opacity="0.5" 
              />
              <path 
                d="M0 100 C 100 90, 150 180, 100 270 C 60 320, 10 330, 0 340 Z" 
                fill="#F9E4C5" 
              />
            </svg>

            {/* Large Top-Down Putting Green / Center Pitch Circle (Exact match to golf green in reference) */}
            <div className="absolute -right-20 sm:-right-10 top-1/2 -translate-y-1/2 w-[460px] h-[460px] sm:w-[540px] sm:h-[540px] rounded-full bg-[#8EAC3E] shadow-2xl border-4 border-[#789330]/40 flex items-center justify-center">
              
              {/* Flag Pin Hole with shadow (Exact Golf Reference Element) */}
              <div className="absolute top-20 right-32 flex flex-col items-center">
                {/* Hole shadow */}
                <div className="w-7 h-7 rounded-full bg-[#1B4436]/80 flex items-center justify-center shadow-inner">
                  <div className="w-3.5 h-3.5 rounded-full bg-[#0D221A]" />
                </div>
                {/* Flag pole & pennant */}
                <div className="absolute bottom-3 left-4 flex flex-col items-start">
                  <div className="w-7 h-5 bg-[#E28743] shadow-sm transform -rotate-12 origin-bottom-left" style={{ clipPath: 'polygon(0 0, 100% 50%, 0 100%)' }} />
                  <div className="w-0.5 h-14 bg-white/90 shadow-sm" />
                </div>
                {/* Flag shadow */}
                <div className="absolute top-7 left-6 w-14 h-3 bg-[#1B4436]/25 rounded-full blur-[1px] transform rotate-12" />
              </div>

              {/* Action Ball with Drop Shadow */}
              <div className="absolute top-44 right-44">
                <div className="w-3 h-3 rounded-full bg-white shadow-md" />
                <div className="w-3 h-1.5 bg-[#1B4436]/35 rounded-full blur-[0.5px] mt-0.5 ml-1" />
              </div>

              {/* Top-Down Player with Shadow (Exact match to orange-shirt player in reference) */}
              <div className="absolute bottom-28 left-36 transform -rotate-12">
                {/* Player casting shadow */}
                <div className="absolute -top-1 -right-4 w-16 h-12 bg-[#1B4436]/30 rounded-full blur-[2px] transform rotate-45" />
                {/* Golfer / Sports player silhouette */}
                <div className="relative z-10 flex flex-col items-center">
                  {/* Head */}
                  <div className="w-5 h-5 rounded-full bg-[#1B4436] border border-amber-200" />
                  {/* Orange/Buff athletic vest */}
                  <div className="w-8 h-8 rounded-xl bg-[#E28743] shadow-md flex items-center justify-center -mt-1 border border-[#C56C2B]">
                    <div className="w-5 h-2 rounded-full bg-white/80" />
                  </div>
                  {/* Legs */}
                  <div className="flex gap-1.5 -mt-0.5">
                    <div className="w-2.5 h-5 bg-white rounded-b-md shadow-xs" />
                    <div className="w-2.5 h-5 bg-white rounded-b-md shadow-xs" />
                  </div>
                  {/* Club / Equipment in hands */}
                  <div className="absolute top-5 left-7 w-12 h-0.5 bg-slate-300 transform rotate-45 shadow-sm" />
                </div>
              </div>

            </div>

            {/* Subtle Floodlight Ambient Overlay for evening play */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#1B4436]/30 via-transparent to-transparent pointer-events-none" />
          </div>

          {/* Top Pill Overlay: Arena Status */}
          <div className="relative z-10 flex items-center justify-between">
            <span className="px-3.5 py-1.5 rounded-full bg-white/80 dark:bg-brunswick-950/80 backdrop-blur-md text-brunswick dark:text-champagne font-bold text-xs tracking-wider uppercase shadow-sm flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-moss" />
              <span>Nashik Premier Arenas</span>
            </span>
          </div>

          {/* Bottom Right Floating Rounded Pill Button (Exact match to the ↘ pill in reference) */}
          <div className="relative z-10 self-end">
            <button
              onClick={onExploreClick}
              title="Jump to live turf slots"
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-[28px] sm:rounded-[32px] bg-champagne/85 hover:bg-champagne dark:bg-brunswick-950/90 dark:hover:bg-brunswick-900 backdrop-blur-md border border-brunswick/20 dark:border-champagne/20 text-brunswick dark:text-champagne shadow-float flex items-center justify-center transition-all duration-300 hover:scale-105 active:scale-95 group"
            >
              <ArrowDownRight className="w-7 h-7 sm:w-9 sm:h-9 stroke-[2.2] group-hover:translate-x-1 group-hover:translate-y-1 transition-transform" />
            </button>
          </div>

        </div>

      </div>
    </section>
  );
};
