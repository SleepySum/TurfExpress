'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useTurf } from '@/context/TurfContext';
import { SportType } from '@/types/turf';
import {
  Search,
  CreditCard,
  QrCode,
  DollarSign,
  CloudRain,
  Building,
  CheckCircle2,
  AlertCircle,
  Lock,
  X,
  RefreshCw,
} from 'lucide-react';
import { getTodayDateString } from '@/data/mockTurfs';

export const PlatformFooter: React.FC = () => {
  const {
    totalAvailableSlotsToday,
    setFilterState,
    bookings,
    openPassModal,
    slots,
    turfs,
  } = useTurf();

  // Token retrieval state
  const [retrievalInput, setRetrievalInput] = useState('');
  const [retrievalError, setRetrievalError] = useState('');
  const [isSearchingToken, setIsSearchingToken] = useState(false);

  // Rain-Out & Terms Modals state
  const [isRainOutModalOpen, setIsRainOutModalOpen] = useState(false);
  const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);

  // Owner Inquire Drawer state
  const [isOwnerInquiryOpen, setIsOwnerInquiryOpen] = useState(false);
  const [ownerInquirySuccess, setOwnerInquirySuccess] = useState(false);
  const [inquiryForm, setInquiryForm] = useState({ name: '', phone: '', turfName: '', locality: 'Govind Nagar' });

  useEffect(() => {
    if (!isRainOutModalOpen && !isOwnerInquiryOpen && !isTermsModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsRainOutModalOpen(false);
        setIsOwnerInquiryOpen(false);
        setIsTermsModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isRainOutModalOpen, isOwnerInquiryOpen, isTermsModalOpen]);

  // Handle Token Retrieval
  const handleRetrieveToken = (e?: React.FormEvent, directValue?: string) => {
    if (e) e.preventDefault();
    const query = (directValue || retrievalInput).trim().toUpperCase();

    if (!query) {
      setRetrievalError('Please enter your 6-character Token ID (e.g. #TR-8492K) or 10-digit Mobile Number.');
      return;
    }

    setIsSearchingToken(true);
    setRetrievalError('');

    setTimeout(() => {
      setIsSearchingToken(false);

      // Check by token ID or exact trailing 10-digit phone number
      const cleanQuery = query.replace('#', '');
      const inputPhoneDigits = query.replace(/\D/g, '');
      const inputLast10 = inputPhoneDigits.length >= 10 ? inputPhoneDigits.slice(-10) : '';
      const found = bookings.find((b) => {
        const bTokenClean = b.tokenId.replace('#', '').toUpperCase();
        const bPhoneDigits = b.playerPhone.replace(/\D/g, '');
        const bLast10 = bPhoneDigits.length >= 10 ? bPhoneDigits.slice(-10) : bPhoneDigits;
        return (
          b.tokenId.toUpperCase() === query ||
          bTokenClean === cleanQuery ||
          (inputLast10.length === 10 && bLast10 === inputLast10)
        );
      });

      if (found) {
        openPassModal(found);
        setRetrievalInput('');
      } else {
        setRetrievalError(`No active booking pass found for "${query}". Check your Token ID or phone number.`);
      }
    }, 450);
  };

  // Scroll to booking engine with sport filter
  const handleSportFilter = (sport: SportType | 'all') => {
    setFilterState((prev) => ({ ...prev, sport }));
    const el = document.getElementById('booking-engine');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Scroll to booking engine with locality filter
  const handleLocalityFilter = (locality: string) => {
    setFilterState((prev) => ({ ...prev, locality }));
    const el = document.getElementById('booking-engine');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const today = getTodayDateString();

  // Live available slots count per Nashik locality for today
  const getLocalitySlotsCount = (locality: string) => {
    const target = locality.toLowerCase();
    const matchingTurfIds = new Set(
      turfs
        .filter(
          (t) =>
            t.locality.toLowerCase().includes(target) ||
            t.address.toLowerCase().includes(target) ||
            (t.zone ? t.zone.toLowerCase().includes(target) : false)
        )
        .map((t) => t.id)
    );
    return slots.filter(
      (s) => s.date === today && s.status === 'available' && matchingTurfIds.has(s.turfId)
    ).length;
  };

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setOwnerInquirySuccess(true);
    setTimeout(() => {
      setOwnerInquirySuccess(false);
      setIsOwnerInquiryOpen(false);
      setInquiryForm({ name: '', phone: '', turfName: '', locality: 'Govind Nagar' });
    }, 2000);
  };

  return (
    <footer className="w-full bg-cream dark:bg-brunswick-950 p-3 sm:p-6 lg:p-8 transition-colors">
      {/* Inset Rounded-3xl Brunswick Green Container (Exact Swatch #1B4436) */}
      <div className="relative rounded-[32px] sm:rounded-[40px] bg-brunswick text-champagne overflow-hidden border border-brunswick-800 shadow-2xl p-6 sm:p-10 lg:p-12">
        
        {/* Background Graphic Accents: Low-Opacity SVG Geometric Court Lines */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.05] overflow-hidden z-0">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 900">
            {/* Center Circle & Halfway Line */}
            <circle cx="700" cy="450" r="180" fill="none" stroke="#F9E4C5" strokeWidth="2" />
            <line x1="700" y1="0" x2="700" y2="900" stroke="#F9E4C5" strokeWidth="2" />
            {/* Penalty Arc */}
            <path d="M 540 180 A 100 100 0 0 1 860 180" fill="none" stroke="#F9E4C5" strokeWidth="2" />
            {/* Cricket 22-Yard Crease */}
            <rect x="580" y="320" width="240" height="260" fill="none" stroke="#F9E4C5" strokeWidth="2" strokeDasharray="8 6" />
            {/* Tennis Court Lines */}
            <rect x="150" y="100" width="1100" height="700" fill="none" stroke="#F9E4C5" strokeWidth="2" />
          </svg>
        </div>

        {/* ========================================================================= */}
        {/* MODULE A: Top Utility Bar - "Lost Your Booking Token?" & Partner CTA */}
        {/* ========================================================================= */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 sm:p-8 rounded-3xl bg-white/[0.06] backdrop-blur-md border border-champagne/15 mb-12 shadow-lg">
          
          {/* Left Side: Working Token Finder */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-moss animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-wider text-moss">
                Self-Service Gate Pass Retrieval
              </span>
            </div>
            
            <h3 className="text-base sm:text-lg font-bold text-champagne tracking-tight">
              Already booked a slot? Retrieve your Digital Gate Token.
            </h3>
            
            <p className="text-xs text-champagne/70 leading-relaxed font-light">
              Closed your tab after paying the ₹150 deposit? Enter your 6-character Token ID (e.g., <strong className="text-champagne font-mono">#TR-8492K</strong>) or 10-digit mobile number to immediately pull up your boarding pass and QR code.
            </p>

            {/* Input + Action Button */}
            <form onSubmit={handleRetrieveToken} className="pt-1 flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-champagne/40" />
                <input
                  type="text"
                  value={retrievalInput}
                  onChange={(e) => setRetrievalInput(e.target.value)}
                  placeholder="Enter Phone No. or #TR-XXXX"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/10 border border-champagne/20 text-xs sm:text-sm text-champagne placeholder-champagne/40 focus:outline-none focus:ring-2 focus:ring-moss/50 focus:border-moss"
                />
              </div>

              <button
                type="submit"
                disabled={isSearchingToken || !retrievalInput.trim()}
                className="px-5 py-2.5 rounded-xl bg-champagne hover:bg-white text-brunswick font-bold text-xs transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed shrink-0 flex items-center justify-center gap-1.5"
              >
                {isSearchingToken ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Locating...</span>
                  </>
                ) : (
                  <span>Retrieve Pass →</span>
                )}
              </button>
            </form>

            {/* Error Feedback */}
            {retrievalError && (
              <p className="text-xs text-buff flex items-center gap-1 pt-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{retrievalError}</span>
              </p>
            )}
          </div>

          {/* Right Side: Arena Owner Quick Onboarding Card */}
          <div className="lg:col-span-5 p-5 rounded-2xl bg-champagne/10 border border-champagne/20 flex flex-col justify-between space-y-4">
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-buff block">
                Own a Sports Turf in Nashik?
              </span>
              <h4 className="text-sm sm:text-base font-bold text-champagne">
                Zero Double-Booking Guarantee
              </h4>
              <p className="text-xs text-champagne/70 leading-relaxed font-light">
                Sync walk-ins and phone bookings in seconds with our dedicated offline blocker. No commissions on venue cash settlements.
              </p>
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <Link
                href="/owner-portal"
                className="flex-1 py-2 px-3 rounded-xl bg-champagne hover:bg-white text-brunswick text-xs font-bold text-center transition shadow-xs"
              >
                Owner Portal ↗
              </Link>
              <button
                onClick={() => setIsOwnerInquiryOpen(true)}
                className="flex-1 py-2 px-3 rounded-xl border border-champagne/30 hover:bg-champagne/10 text-champagne text-xs font-semibold transition text-center"
              >
                List Your Turf
              </button>
            </div>
          </div>

        </div>

        {/* ========================================================================= */}
        {/* MODULE B: Main 5-Column Navigation Grid */}
        {/* ========================================================================= */}
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 pb-8">
          
          {/* Column 1: Brand Identity & Live City Pulse (Span 4 cols) */}
          <div className="md:col-span-4 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-champagne text-brunswick flex items-center justify-center font-black text-base shadow-md">
                T
              </div>
              <span className="text-xl font-bold tracking-tight text-champagne font-sans">
                <span className="text-buff font-black">T</span>
                <span className="text-paynes-200">urf</span>
                <span>Sync</span>
              </span>
            </div>

            <p className="text-xs text-champagne/75 leading-relaxed font-light">
              The unified city sports turf remaining-slot booking platform. Lock prime evening pitches with a transparent ~15% micro-deposit (₹150) and settle the rest directly with the venue manager.
            </p>

            {/* Live City Status Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-moss/20 border border-moss/40 text-champagne text-xs font-semibold shadow-sm">
              <span className="w-2 h-2 rounded-full bg-moss animate-ping" />
              <span>Live Sync: {totalAvailableSlotsToday} Remaining Slots Tonight</span>
            </div>
          </div>

          {/* Column 2: Book by Sport (Working Filter Links) */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-champagne">
              Book by Sport
            </h4>
            <ul className="space-y-2 text-xs text-champagne/80 font-medium">
              <li>
                <button
                  onClick={() => handleSportFilter('football')}
                  className="hover:text-white transition block text-left"
                >
                  5v5 & 7v7 Football
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleSportFilter('box_cricket')}
                  className="hover:text-white transition block text-left"
                >
                  Box Cricket Arenas
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleSportFilter('padel_tennis')}
                  className="hover:text-white transition block text-left"
                >
                  Padel & Tennis Courts
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleSportFilter('pickleball')}
                  className="hover:text-white transition block text-left"
                >
                  Tournament Pickleball
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setFilterState((p) => ({
                      ...p,
                      sport: 'all',
                      locality: 'all',
                      timeBucket: 'latenight',
                    }));
                    const el = document.getElementById('booking-engine');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="hover:text-champagne transition block text-left text-buff font-semibold"
                >
                  Midnight Floodlit Slots (10 PM - 2 AM)
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Popular City Zones / Localities */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-champagne">
              City Zones
            </h4>
            <ul className="space-y-2 text-xs text-champagne/80 font-medium">
              {[
                { name: 'Govind Nagar', is24x7: false },
                { name: 'Dwarka', is24x7: false },
                { name: 'Panchavati', is24x7: false },
                { name: 'Pathardi Phata', is24x7: false },
                { name: 'Nashik Road', is24x7: false },
                { name: 'Mahiravni', is24x7: true },
              ].map((loc) => {
                const openCount = getLocalitySlotsCount(loc.name);
                return (
                  <li key={loc.name}>
                    <button
                      onClick={() => handleLocalityFilter(loc.name)}
                      className="hover:text-champagne transition flex items-center justify-between w-full text-left"
                    >
                      <span>{loc.name}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-moss-300 font-semibold">
                        {loc.is24x7 ? `${openCount} • 24/7` : `${openCount} open`}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Column 4: For Turf Owners & Partners */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-champagne">
              For Turf Partners
            </h4>
            <ul className="space-y-2 text-xs text-champagne/80 font-medium">
              <li>
                <Link
                  href="/owner-portal"
                  className="hover:text-white transition flex items-center gap-1.5 text-moss-300 font-semibold"
                >
                  <Lock className="w-3 h-3" />
                  <span>Owner Dashboard Login</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/owner-portal"
                  className="hover:text-white transition block"
                >
                  Token Verification & Gate Scan
                </Link>
              </li>
              <li>
                <Link
                  href="/owner-portal"
                  className="hover:text-white transition block"
                >
                  Offline Walk-In Slot Blocker
                </Link>
              </li>
              <li>
                <button
                  onClick={() => setIsRainOutModalOpen(true)}
                  className="hover:text-white transition text-left block"
                >
                  Zero-Double-Booking Guarantee
                </button>
              </li>
              <li>
                <button
                  onClick={() => setIsOwnerInquiryOpen(true)}
                  className="hover:text-white transition text-left block"
                >
                  List Your Turf / Partner Support
                </button>
              </li>
            </ul>
          </div>

        </div>

        {/* ========================================================================= */}
        {/* MODULE C: Pre-Booking Trust & Split-Payment Explainer Strip */}
        {/* ========================================================================= */}
        <div className="relative z-10 border-y border-champagne/15 py-5 my-8 flex flex-col lg:flex-row items-center justify-between gap-5">
          
          {/* 3 Trust Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full lg:w-auto text-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-champagne/15 border border-champagne/25 text-champagne flex items-center justify-center shrink-0 shadow-xs">
                <CreditCard className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-champagne block">1. ~15% Micro-Deposit</span>
                <span className="text-[11px] text-champagne/70">Lock slot with ₹100–₹200 online</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-champagne/15 border border-champagne/25 text-champagne flex items-center justify-center shrink-0 shadow-xs">
                <QrCode className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-champagne block">2. Instant Gate Token</span>
                <span className="text-[11px] text-champagne/70">Verified #TR-XXXX pass & QR code</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-champagne/15 border border-champagne/25 text-champagne flex items-center justify-center shrink-0 shadow-xs">
                <DollarSign className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-champagne block">3. Pay Balance at Venue</span>
                <span className="text-[11px] text-champagne/70">Settle remaining fee in-person</span>
              </div>
            </div>
          </div>

          {/* Right-Aligned Supported Payment Badges */}
          <div className="flex items-center gap-1.5 self-start lg:self-auto shrink-0 flex-wrap">
            <span className="text-[10px] uppercase font-bold tracking-wider text-champagne/60 mr-1">
              Supported:
            </span>
            <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[10px] font-bold text-champagne">
              UPI Instant
            </span>
            <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[10px] font-bold text-champagne">
              Google Pay
            </span>
            <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[10px] font-bold text-champagne">
              PhonePe
            </span>
            <span className="px-2.5 py-1 rounded-full bg-moss/30 border border-moss/60 text-[10px] font-bold text-champagne">
              Cash / UPI at Venue
            </span>
          </div>

        </div>

        {/* ========================================================================= */}
        {/* MODULE D: Bottom Legal Bar & Watermark */}
        {/* ========================================================================= */}
        <div className="relative z-10 pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-champagne/60">
          <p>© {new Date().getFullYear()} TurfSync. Built with Golf Club & Brunswick Green design principles.</p>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={() => setIsRainOutModalOpen(true)}
              className="text-champagne hover:text-white transition underline underline-offset-4 flex items-center gap-1"
            >
              <CloudRain className="w-3.5 h-3.5 text-buff" />
              <span>Rain-Out & Instant Refund Policy</span>
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => setIsTermsModalOpen(true)}
              className="text-champagne/70 hover:text-white cursor-pointer transition underline underline-offset-4"
            >
              Terms of Booking
            </button>
          </div>
        </div>

        {/* Massive Editorial Watermark Wordmark across bottom edge */}
        <div className="relative -mb-10 sm:-mb-14 pt-8 pointer-events-none select-none overflow-hidden z-0 opacity-[0.06] text-center">
          <span className="text-6xl sm:text-8xl md:text-9xl font-black tracking-widest text-champagne block uppercase">
            TURFSYNC
          </span>
        </div>

      </div>

      {/* Rain-Out & Instant Deposit Refund Policy Modal */}
      {isRainOutModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Rain-Out and Weather Refund Policy"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brunswick-950/80 backdrop-blur-md animate-fadeIn"
        >
          <div className="relative w-full max-w-lg rounded-[32px] bg-cream dark:bg-brunswick-950 border border-brunswick/15 dark:border-champagne/15 p-6 sm:p-8 text-brunswick dark:text-champagne space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-brunswick/10 dark:border-champagne/10 pb-4">
              <div className="flex items-center gap-2">
                <CloudRain className="w-5 h-5 text-moss" />
                <h3 className="text-lg font-black">Rain-Out & Weather Refund Policy</h3>
              </div>
              <button
                type="button"
                aria-label="Close Rain-Out Policy"
                onClick={() => setIsRainOutModalOpen(false)}
                className="w-8 h-8 rounded-full bg-champagne/50 hover:bg-champagne dark:bg-brunswick-800 dark:hover:bg-brunswick-700 flex items-center justify-center transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-paynes dark:text-champagne/80 leading-relaxed">
              <p>
                Because TurfSync uses a <strong className="text-brunswick dark:text-champagne">small pre-booking token deposit (~₹150)</strong>, weather cancellations are friction-free:
              </p>
              <div className="p-4 rounded-2xl bg-champagne/30 dark:bg-brunswick-900/70 border border-brunswick/15 dark:border-champagne/15 space-y-2">
                <div className="flex items-start gap-2 font-bold text-moss dark:text-moss-300">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>100% Instant Token Refund or Reschedule</span>
                </div>
                <p className="text-xs text-paynes dark:text-champagne/75 pl-6">
                  If rain or extreme weather makes the turf unplayable, your ₹150 deposit is credited back to your original UPI account within 15 minutes, or shifted to another date of your choice.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-champagne/30 dark:bg-brunswick-900/70 border border-brunswick/15 dark:border-champagne/15 space-y-2">
                <div className="flex items-start gap-2 font-bold text-moss dark:text-moss-300">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>No Large Funds Tied Up</span>
                </div>
                <p className="text-xs text-paynes dark:text-champagne/75 pl-6">
                  Unlike platforms requiring ₹1,500+ full upfront payments, you never have large amounts locked in waiting for venue refund approvals.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsRainOutModalOpen(false)}
              className="w-full py-3 rounded-full bg-brunswick hover:bg-brunswick-800 text-champagne dark:bg-champagne dark:text-brunswick font-bold text-sm transition"
            >
              Understood
            </button>
          </div>
        </div>
      )}

      {/* Onboard Your Arena / Partner Inquiry Drawer Modal */}
      {isOwnerInquiryOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="List Your Arena on TurfSync"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brunswick-950/80 backdrop-blur-md animate-fadeIn"
        >
          <div className="relative w-full max-w-md rounded-[32px] bg-cream dark:bg-brunswick-950 border border-brunswick/15 dark:border-champagne/15 p-6 sm:p-8 text-brunswick dark:text-champagne space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-brunswick/10 dark:border-champagne/10 pb-4">
              <div className="flex items-center gap-2">
                <Building className="w-5 h-5 text-moss" />
                <h3 className="text-lg font-black">List Your Arena on TurfSync</h3>
              </div>
              <button
                type="button"
                aria-label="Close Partner Inquiry"
                onClick={() => setIsOwnerInquiryOpen(false)}
                className="w-8 h-8 rounded-full bg-champagne/50 hover:bg-champagne dark:bg-brunswick-800 dark:hover:bg-brunswick-700 flex items-center justify-center transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {ownerInquirySuccess ? (
              <div className="py-8 text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-moss mx-auto" />
                <h4 className="text-base font-black text-brunswick dark:text-champagne">Inquiry Received!</h4>
                <p className="text-xs text-paynes dark:text-champagne/75">
                  Our Nashik turf onboarding specialist will call you within 2 hours to activate your venue portal.
                </p>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="space-y-3.5 text-xs">
                <p className="text-paynes dark:text-champagne/75 text-xs">
                  Join {turfs.length} verified Nashik venues filling remaining slots with zero no-show risk.
                </p>

                <div>
                  <label htmlFor="inquiry-name" className="text-[10px] uppercase font-bold text-paynes dark:text-champagne/60 block mb-1">
                    Manager / Owner Name *
                  </label>
                  <input
                    id="inquiry-name"
                    type="text"
                    required
                    maxLength={80}
                    placeholder="e.g. Vikramaditya Rao"
                    value={inquiryForm.name}
                    onChange={(e) => setInquiryForm({ ...inquiryForm, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-brunswick-900 border border-brunswick/15 dark:border-champagne/20 text-brunswick dark:text-champagne focus:outline-none focus:border-moss"
                  />
                </div>

                <div>
                  <label htmlFor="inquiry-phone" className="text-[10px] uppercase font-bold text-paynes dark:text-champagne/60 block mb-1">
                    Contact Mobile Number *
                  </label>
                  <input
                    id="inquiry-phone"
                    type="tel"
                    required
                    maxLength={14}
                    placeholder="10-digit phone number"
                    value={inquiryForm.phone}
                    onChange={(e) => setInquiryForm({ ...inquiryForm, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-brunswick-900 border border-brunswick/15 dark:border-champagne/20 text-brunswick dark:text-champagne focus:outline-none focus:border-moss"
                  />
                </div>

                <div>
                  <label htmlFor="inquiry-turf" className="text-[10px] uppercase font-bold text-paynes dark:text-champagne/60 block mb-1">
                    Arena / Turf Name *
                  </label>
                  <input
                    id="inquiry-turf"
                    type="text"
                    required
                    maxLength={80}
                    placeholder="e.g. SkyTurf Arena"
                    value={inquiryForm.turfName}
                    onChange={(e) => setInquiryForm({ ...inquiryForm, turfName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-brunswick-900 border border-brunswick/15 dark:border-champagne/20 text-brunswick dark:text-champagne focus:outline-none focus:border-moss"
                  />
                </div>

                <div>
                  <label htmlFor="inquiry-locality" className="text-[10px] uppercase font-bold text-paynes dark:text-champagne/60 block mb-1">
                    Locality / Zone
                  </label>
                  <select
                    id="inquiry-locality"
                    value={inquiryForm.locality}
                    onChange={(e) => setInquiryForm({ ...inquiryForm, locality: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-brunswick-900 border border-brunswick/15 dark:border-champagne/20 text-brunswick dark:text-champagne focus:outline-none focus:border-moss"
                  >
                    <option value="Govind Nagar">Govind Nagar / Tidke Colony</option>
                    <option value="Dwarka">Dwarka / Pakhal Road</option>
                    <option value="Panchavati">Panchavati / Amrutdham / Konark Nagar</option>
                    <option value="Pathardi Phata">Pathardi Phata</option>
                    <option value="Nashik Road">Nashik Road</option>
                    <option value="Mahiravni">Mahiravni / Trimbakeshwar Rd</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-full bg-brunswick hover:bg-brunswick-800 text-champagne dark:bg-champagne dark:text-brunswick font-bold text-sm transition mt-2 shadow-lg"
                >
                  Submit Turf Onboarding Request ↗
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Terms of Booking Modal */}
      {isTermsModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Terms of Booking"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brunswick-950/80 backdrop-blur-md animate-fadeIn"
        >
          <div className="relative w-full max-w-lg rounded-[32px] bg-cream dark:bg-brunswick-950 border border-brunswick/15 dark:border-champagne/15 p-6 sm:p-8 text-brunswick dark:text-champagne space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-brunswick/10 dark:border-champagne/10 pb-4">
              <h3 className="text-lg font-black">TurfSync Terms of Booking</h3>
              <button
                type="button"
                aria-label="Close Terms of Booking"
                onClick={() => setIsTermsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-champagne/50 hover:bg-champagne dark:bg-brunswick-800 dark:hover:bg-brunswick-700 flex items-center justify-center transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs sm:text-sm text-paynes dark:text-champagne/80 leading-relaxed">
              <p>
                <strong>1. Token Deposit Lock:</strong> Paying the online token deposit (₹100–₹150/hr) reserves the selected time window exclusively under your pass ID.
              </p>
              <p>
                <strong>2. Venue Balance Settlement:</strong> Present your 6-character token or QR code at venue reception 10 minutes before kickoff and settle the remaining court fee via Cash or UPI.
              </p>
              <p>
                <strong>3. Cancellations & Weather:</strong> Rain-outs qualify for a 100% instant token refund or free reschedule. Standard cancellations should be communicated at least 2 hours prior to kickoff.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsTermsModalOpen(false)}
              className="w-full py-3 rounded-full bg-brunswick hover:bg-brunswick-800 text-champagne dark:bg-champagne dark:text-brunswick font-bold text-sm transition"
            >
              Close
            </button>
          </div>
        </div>
      )}

    </footer>
  );
};
