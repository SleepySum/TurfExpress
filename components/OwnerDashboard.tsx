'use client';

import React, { useState } from 'react';
import { useTurf } from '@/context/TurfContext';
import {
  ShieldCheck,
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  Lock,
  Unlock,
  CreditCard,
  DollarSign,
  Calendar,
  QrCode,
  Check,
} from 'lucide-react';
import { getTodayDateString } from '@/data/mockTurfs';

export const OwnerDashboard: React.FC = () => {
  const {
    turfs,
    slots,
    bookings,
    selectedTurfForOwner,
    setSelectedTurfForOwner,
    authenticatedTurfId,
    ownerKPIs,
    verifyToken,
    checkInBooking,
    toggleSlotOfflineBlock,
    openPassModal,
  } = useTurf();

  const isMasterAccess = authenticatedTurfId === 'all';

  const today = getTodayDateString();
  const [tokenInput, setTokenInput] = useState<string>('');
  const [verificationResult, setVerificationResult] = useState<ReturnType<typeof verifyToken> | null>(null);
  const [verificationFeedback, setVerificationFeedback] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);
  const [slotStatusFilter, setSlotStatusFilter] = useState<'all' | 'token_active' | 'checked_in' | 'booked_offline' | 'available'>('all');

  const currentTurf =
    selectedTurfForOwner === 'all'
      ? null
      : turfs.find((t) => t.id === selectedTurfForOwner) || turfs[0];

  // Verified bookings for selected turf today
  const todayBookings = bookings.filter((b) => {
    if (b.date !== today) return false;
    if (selectedTurfForOwner !== 'all' && b.turfId !== selectedTurfForOwner) return false;
    return true;
  });

  // Slots for selected turf today
  const todaySlots = slots.filter((s) => {
    if (s.date !== today) return false;
    if (selectedTurfForOwner !== 'all' && s.turfId !== selectedTurfForOwner) return false;
    return true;
  });

  const handleSearchToken = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenInput.trim()) {
      setVerificationFeedback({ type: 'error', message: 'Please enter a 6-character token ID.' });
      return;
    }

    const found = verifyToken(tokenInput);
    if (!found) {
      setVerificationResult(null);
      setVerificationFeedback({
        type: 'error',
        message: `Token "${tokenInput.toUpperCase()}" not found in city system. Check the token ID.`,
      });
    } else if (!isMasterAccess && authenticatedTurfId && found.turfId !== authenticatedTurfId) {
      setVerificationResult(null);
      setVerificationFeedback({
        type: 'error',
        message: `Token ${found.tokenId} belongs to a different venue (${found.turfName}).`,
      });
    } else {
      setVerificationResult(found);
      setVerificationFeedback({
        type: 'info',
        message: `Token ${found.tokenId} found! Review player details below.`,
      });
    }
  };

  const handleQuickTokenSelect = (tokenCode: string) => {
    setTokenInput(tokenCode);
    const found = verifyToken(tokenCode);
    if (found) {
      setVerificationResult(found);
      setVerificationFeedback({
        type: 'info',
        message: `Token ${found.tokenId} loaded. Ready to collect venue balance.`,
      });
    }
  };

  const handleMarkCheckedIn = (tokenId: string) => {
    const res = checkInBooking(tokenId);
    if (res.success) {
      setVerificationResult(res.booking || null);
      setVerificationFeedback({
        type: 'success',
        message: res.message,
      });
    } else {
      setVerificationFeedback({
        type: 'error',
        message: res.message,
      });
    }
  };

  // Filtered slots list for the table/list
  const displayedSlots = todaySlots.filter((slot) => {
    if (slotStatusFilter === 'all') return true;
    if (slotStatusFilter === 'available') return slot.status === 'available';
    if (slotStatusFilter === 'booked_offline') return slot.status === 'booked_offline';
    if (slotStatusFilter === 'token_active') return slot.status === 'booked_token';
    if (slotStatusFilter === 'checked_in') return slot.status === 'completed';
    return true;
  });

  return (
    <div className="space-y-8 animate-fadeIn pb-16">
      
      {/* Top Banner: Owner Portal Identity & Turf Switcher (Brunswick Green Theme) */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 sm:p-8 rounded-[32px] sm:rounded-[36px] bg-brunswick text-champagne border border-brunswick-800 shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-moss animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-widest text-moss">
              Partner Management Portal
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight mt-1 text-champagne">
            {currentTurf ? currentTurf.name : 'All Managed City Turfs'}
          </h2>
          <p className="text-xs text-champagne/70 mt-1">
            {currentTurf ? `Manager: ${currentTurf.ownerName}` : `City-Wide Operations • ${turfs.length} Arenas`} • {today} • Token Check-in & Offline Sync Engine
          </p>
        </div>

        {/* Managed Turf Switcher (Master Access) or Assigned Venue Badge */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          {isMasterAccess ? (
            <>
              <label htmlFor="owner-turf-switcher" className="text-xs text-champagne/70 font-semibold whitespace-nowrap hidden sm:block">
                Viewing:
              </label>
              <select
                id="owner-turf-switcher"
                value={selectedTurfForOwner}
                onChange={(e) => {
                  setSelectedTurfForOwner(e.target.value);
                  setVerificationResult(null);
                  setVerificationFeedback(null);
                }}
                className="w-full sm:w-auto px-4 py-2.5 rounded-2xl bg-brunswick-900 border border-champagne/25 text-xs sm:text-sm font-bold text-champagne focus:outline-none focus:ring-2 focus:ring-moss cursor-pointer shadow-xs"
              >
                <option value="all">Overview: All 8 City Turfs</option>
                {turfs.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.locality})
                  </option>
                ))}
              </select>
            </>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-brunswick-900 border border-champagne/25 text-xs font-bold text-champagne">
              <Lock className="w-3.5 h-3.5 text-moss" />
              <span>Venue-Scoped Session</span>
            </span>
          )}
        </div>
      </div>

      {/* 1. Live KPI Overview (4 Refined Golf Club Metric Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Today's Confirmed Bookings */}
        <div className="p-6 rounded-[28px] bg-white dark:bg-brunswick-900/60 border border-brunswick/15 dark:border-champagne/15 shadow-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-paynes dark:text-champagne/70 uppercase tracking-wider">
              Confirmed Bookings
            </span>
            <div className="w-10 h-10 rounded-2xl bg-champagne/50 text-brunswick dark:bg-brunswick-800 dark:text-champagne flex items-center justify-center shadow-xs">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-black text-brunswick dark:text-champagne tracking-tight">
              {ownerKPIs.confirmedBookingsCount}
            </span>
            <span className="text-xs text-paynes dark:text-champagne/60 block mt-1">
              {ownerKPIs.checkedInBookingsCount} already checked in
            </span>
          </div>
        </div>

        {/* Card 2: Pre-Booking Deposits Collected */}
        <div className="p-6 rounded-[28px] bg-white dark:bg-brunswick-900/60 border border-brunswick/15 dark:border-champagne/15 shadow-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-paynes dark:text-champagne/70 uppercase tracking-wider">
              Online Deposits
            </span>
            <div className="w-10 h-10 rounded-2xl bg-moss/20 text-moss-700 dark:bg-moss/30 dark:text-moss-300 flex items-center justify-center shadow-xs">
              <CreditCard className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-black text-moss-700 dark:text-moss-400 tracking-tight">
              ₹{ownerKPIs.totalDepositsCollected.toLocaleString()}
            </span>
            <span className="text-xs text-paynes dark:text-champagne/60 block mt-1">
              Platform pre-booking lock fee
            </span>
          </div>
        </div>

        {/* Card 3: Pending Venue Balance to Collect */}
        <div className="p-6 rounded-[28px] bg-white dark:bg-brunswick-900/60 border border-brunswick/15 dark:border-champagne/15 shadow-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-paynes dark:text-champagne/70 uppercase tracking-wider">
              Pending Venue Cash/UPI
            </span>
            <div className="w-10 h-10 rounded-2xl bg-buff/25 text-buff-700 dark:bg-buff/30 dark:text-buff flex items-center justify-center shadow-xs">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-black text-brunswick dark:text-champagne tracking-tight">
              ₹{ownerKPIs.pendingVenueBalance.toLocaleString()}
            </span>
            <span className="text-xs text-paynes dark:text-champagne/60 block mt-1">
              ₹{ownerKPIs.collectedVenueBalance.toLocaleString()} collected so far
            </span>
          </div>
        </div>

        {/* Card 4: Remaining Open Slots Today */}
        <div className="p-6 rounded-[28px] bg-white dark:bg-brunswick-900/60 border border-brunswick/15 dark:border-champagne/15 shadow-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-paynes dark:text-champagne/70 uppercase tracking-wider">
              Open Remaining Slots
            </span>
            <div className="w-10 h-10 rounded-2xl bg-champagne text-brunswick dark:bg-champagne/20 dark:text-champagne flex items-center justify-center shadow-xs">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-black text-moss dark:text-moss-300 tracking-tight">
              {ownerKPIs.remainingOpenSlots}
            </span>
            <span className="text-xs text-paynes dark:text-champagne/60 block mt-1">
              Available for instant city players
            </span>
          </div>
        </div>

      </div>

      {/* 2. Prominent Token Verification & Check-In Bar */}
      <div className="p-6 sm:p-8 rounded-[32px] bg-white dark:bg-brunswick-900/60 border border-brunswick/15 dark:border-champagne/15 shadow-float space-y-6">
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-moss" />
              <h3 className="text-xl font-bold text-brunswick dark:text-champagne">
                Player Token Verification & Gate Check-In
              </h3>
            </div>
            <p className="text-xs text-paynes dark:text-champagne/70 mt-0.5">
              Type or scan the player&apos;s 6-character token (e.g. <span className="font-mono font-bold text-moss">#TR-8492K</span>) to verify online deposit and collect venue balance.
            </p>
          </div>

          {/* Quick Demo Token Chips for instant testing (scoped to selected turf) */}
          {(todayBookings.length > 0 ? todayBookings : bookings).length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-semibold text-paynes dark:text-champagne/60">Quick Test:</span>
              {(todayBookings.length > 0 ? todayBookings : bookings).slice(0, 3).map((b) => (
                <button
                  key={b.id}
                  onClick={() => handleQuickTokenSelect(b.tokenId)}
                  className="px-3 py-1 rounded-full bg-champagne/35 hover:bg-champagne dark:bg-brunswick-800 text-xs font-mono font-bold text-brunswick dark:text-champagne border border-brunswick/15 dark:border-champagne/20 transition"
                >
                  {b.tokenId}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSearchToken} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-paynes dark:text-champagne/50" />
            <input
              id="token-verifier-input"
              type="text"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder="Enter 6-char token ID (e.g. #TR-8492K)"
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-champagne/15 dark:bg-brunswick-950/80 border-2 border-brunswick/15 dark:border-champagne/20 font-mono text-base font-bold text-brunswick dark:text-champagne placeholder-paynes/50 uppercase tracking-widest focus:outline-none focus:border-moss transition"
            />
          </div>
          <button
            type="submit"
            className="px-8 py-3.5 rounded-2xl bg-brunswick hover:bg-brunswick-800 text-champagne dark:bg-champagne dark:text-brunswick dark:hover:bg-champagne/90 font-bold text-sm transition shadow-md active:scale-95 flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Verify Token</span>
          </button>
        </form>

        {/* Verification Feedback Message */}
        {verificationFeedback && (
          <div
            className={`p-3.5 rounded-2xl text-xs flex items-center gap-2.5 ${
              verificationFeedback.type === 'success'
                ? 'bg-moss/15 dark:bg-moss/20 text-moss-800 dark:text-moss-200 border border-moss/30'
                : verificationFeedback.type === 'error'
                ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                : 'bg-champagne/40 dark:bg-brunswick-800 text-brunswick dark:text-champagne border border-brunswick/15 dark:border-champagne/20'
            }`}
          >
            {verificationFeedback.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0 text-moss" />}
            {verificationFeedback.type === 'error' && <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />}
            {verificationFeedback.type === 'info' && <QrCode className="w-4 h-4 shrink-0 text-paynes" />}
            <span className="font-medium">{verificationFeedback.message}</span>
          </div>
        )}

        {/* Instant Verification Pop-Up Card */}
        {verificationResult && (
          <div className="rounded-3xl border-2 border-moss/40 bg-champagne/30 dark:bg-brunswick-900/80 dark:border-champagne/25 p-6 space-y-5 animate-fadeIn">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-extrabold px-3 py-1 rounded-full bg-brunswick text-champagne dark:bg-champagne dark:text-brunswick">
                    {verificationResult.tokenId}
                  </span>
                  {verificationResult.status === 'checked_in' ? (
                    <span className="text-xs font-bold text-moss dark:text-moss-300 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Checked-In at {new Date(verificationResult.checkedInAt || '').toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-moss animate-pulse">
                      • Awaiting Arrival & Gate Check-In
                    </span>
                  )}
                </div>
                <h4 className="text-xl font-black text-brunswick dark:text-champagne mt-1.5">
                  {verificationResult.playerName}
                </h4>
                <p className="text-xs text-paynes dark:text-champagne/70">
                  {verificationResult.playerPhone} • {verificationResult.teamSize || 10} Players • {verificationResult.sport.toUpperCase()}
                </p>
              </div>

              {/* Action Button: Collect Balance */}
              <div>
                {verificationResult.status !== 'checked_in' ? (
                  <button
                    onClick={() => handleMarkCheckedIn(verificationResult.tokenId)}
                    className="px-6 py-3.5 rounded-full bg-moss hover:bg-moss-600 text-white font-black text-sm transition shadow-lg flex items-center gap-2 active:scale-95"
                  >
                    <Check className="w-5 h-5 stroke-[2.5]" />
                    <span>Collect ₹{verificationResult.balanceDue} Balance & Mark Checked-In</span>
                  </button>
                ) : (
                  <div className="text-right">
                    <span className="text-xs font-semibold text-moss dark:text-moss-300 block">
                      Full Settlement Complete
                    </span>
                    <button
                      onClick={() => openPassModal(verificationResult)}
                      className="text-xs text-paynes dark:text-champagne/70 hover:text-brunswick dark:hover:text-champagne underline mt-1"
                    >
                      View Digital Pass
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Matrix of Details */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-3 border-t border-brunswick/15 dark:border-champagne/15">
              <div className="p-3 rounded-2xl bg-white dark:bg-brunswick-950/90 border border-brunswick/10 dark:border-champagne/10">
                <span className="text-[10px] text-paynes dark:text-champagne/60 uppercase tracking-wider block">Turf & Pitch</span>
                <span className="font-bold text-brunswick dark:text-champagne block mt-0.5">
                  {verificationResult.turfName}
                </span>
                <span className="text-[11px] text-paynes dark:text-champagne/70">{verificationResult.courtName}</span>
              </div>

              <div className="p-3 rounded-2xl bg-white dark:bg-brunswick-950/90 border border-brunswick/10 dark:border-champagne/10">
                <span className="text-[10px] text-paynes dark:text-champagne/60 uppercase tracking-wider block">Time Slot</span>
                <span className="font-bold text-brunswick dark:text-champagne block mt-0.5">
                  {verificationResult.timeSlotDisplay}
                </span>
                <span className="text-[11px] text-paynes dark:text-champagne/70">{verificationResult.date}</span>
              </div>

              <div className="p-3 rounded-2xl bg-white dark:bg-brunswick-950/90 border border-brunswick/10 dark:border-champagne/10">
                <span className="text-[10px] text-moss dark:text-moss-300 uppercase tracking-wider font-bold block">
                  Online Token Deposit
                </span>
                <span className="font-black text-base text-moss dark:text-moss-300 block mt-0.5">
                  ₹{verificationResult.depositPaid} PAID
                </span>
                <span className="text-[10px] text-paynes dark:text-champagne/60 font-mono">{verificationResult.paymentTxnId}</span>
              </div>

              <div className="p-3 rounded-2xl bg-white dark:bg-brunswick-950/90 border border-brunswick/10 dark:border-champagne/10">
                <span className="text-[10px] text-paynes dark:text-champagne/60 uppercase tracking-wider block">
                  Balance to Collect at Venue
                </span>
                <span className="font-black text-base text-brunswick dark:text-champagne block mt-0.5">
                  ₹{verificationResult.balanceDue}
                </span>
                <span className="text-[10px] text-paynes dark:text-champagne/70">Total Court: ₹{verificationResult.totalAmount}</span>
              </div>
            </div>

            {verificationResult.specialNotes && (
              <p className="text-xs text-brunswick/80 dark:text-champagne/80 bg-white/80 dark:bg-brunswick-950/70 p-3 rounded-xl border border-brunswick/10 dark:border-champagne/15">
                <strong>Player Notes:</strong> &ldquo;{verificationResult.specialNotes}&rdquo;
              </p>
            )}

          </div>
        )}

      </div>

      {/* 3. Interactive Slot & Booking Manager (Timetable / List View) */}
      <div className="rounded-[32px] bg-white dark:bg-brunswick-900/60 border border-brunswick/15 dark:border-champagne/15 shadow-subtle overflow-hidden">
        
        {/* Header & Filter Tabs */}
        <div className="p-6 border-b border-brunswick/10 dark:border-champagne/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-brunswick dark:text-champagne">
              Daily Slot Timetable & Double-Booking Guard
            </h3>
            <p className="text-xs text-paynes dark:text-champagne/70">
              Manage live slots for today ({today}). Click any open slot to instantly block walk-ins / offline bookings.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 w-full md:w-auto scrollbar-none">
            {(
              [
                { id: 'all', label: 'All Slots' },
                { id: 'token_active', label: 'Token Paid' },
                { id: 'checked_in', label: 'Checked In' },
                { id: 'booked_offline', label: 'Offline Blocked' },
                { id: 'available', label: 'Open Available' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                onClick={() => setSlotStatusFilter(f.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                  slotStatusFilter === f.id
                    ? 'bg-brunswick text-champagne dark:bg-champagne dark:text-brunswick shadow-sm font-bold'
                    : 'border border-brunswick/15 bg-champagne/20 text-brunswick hover:bg-champagne/40 dark:border-champagne/15 dark:bg-brunswick-800 dark:hover:bg-brunswick-750 dark:text-champagne'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Timetable Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-champagne/25 dark:bg-brunswick-950/70 text-paynes dark:text-champagne/60 uppercase tracking-wider font-semibold border-b border-brunswick/10 dark:border-champagne/10">
              <tr>
                <th className="py-3.5 px-6">Time Window</th>
                <th className="py-3.5 px-6">Sport & Court</th>
                <th className="py-3.5 px-6">Status & Details</th>
                <th className="py-3.5 px-6">Price & Deposit</th>
                <th className="py-3.5 px-6 text-right">Quick Offline Block / Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brunswick/10 dark:divide-champagne/10">
              {displayedSlots.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-paynes dark:text-champagne/60">
                    No slots match the selected status filter.
                  </td>
                </tr>
              ) : (
                displayedSlots.map((slot) => {
                  const matchingBooking = bookings.find((b) => b.id === slot.bookingId);
                  const isAvailable = slot.status === 'available';
                  const isBlockedOffline = slot.status === 'booked_offline';
                  const isTokenBooked = slot.status === 'booked_token';
                  const isCompleted = slot.status === 'completed';

                  return (
                    <tr
                      key={slot.id}
                      className="hover:bg-champagne/15 dark:hover:bg-brunswick-950/40 transition-colors"
                    >
                      {/* Time */}
                      <td className="py-4 px-6 font-bold text-brunswick dark:text-champagne whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-moss" />
                          <span>{slot.displayTime}</span>
                        </div>
                        <span className="text-[10px] text-paynes dark:text-champagne/60 block font-normal capitalize">
                          {slot.timeCategory} session
                        </span>
                      </td>

                      {/* Court */}
                      <td className="py-4 px-6">
                        <span className="font-semibold text-brunswick dark:text-champagne capitalize block">
                          {slot.sport.replace('_', ' ')}
                        </span>
                        <span className="text-[11px] text-paynes dark:text-champagne/70">
                          {slot.courtName}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-4 px-6">
                        {isTokenBooked && matchingBooking && (
                          <div className="space-y-1">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-champagne/60 dark:bg-brunswick-950 text-brunswick dark:text-champagne font-bold text-[11px] border border-brunswick/20 dark:border-champagne/20">
                              <span className="w-1.5 h-1.5 rounded-full bg-moss animate-ping" />
                              Token Paid: {matchingBooking.tokenId}
                            </span>
                            <p className="text-[11px] text-paynes dark:text-champagne/80 font-medium">
                              {matchingBooking.playerName} ({matchingBooking.playerPhone})
                            </p>
                          </div>
                        )}

                        {isCompleted && matchingBooking && (
                          <div className="space-y-1">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-moss/20 text-moss-800 dark:bg-moss/30 dark:text-moss-300 font-bold text-[11px] border border-moss/30">
                              <CheckCircle2 className="w-3.5 h-3.5 text-moss" />
                              Checked-In & Paid Full
                            </span>
                            <p className="text-[11px] text-paynes dark:text-champagne/70">
                              {matchingBooking.playerName}
                            </p>
                          </div>
                        )}

                        {isBlockedOffline && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-buff/30 text-buff-900 dark:bg-buff/20 dark:text-buff font-semibold text-[11px] border border-buff/40">
                            <Lock className="w-3 h-3 text-buff-800 dark:text-buff" />
                            Walk-In / Offline Blocked
                          </span>
                        )}

                        {isAvailable && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-moss/10 dark:bg-moss/20 text-moss-800 dark:text-moss-300 font-semibold text-[11px] border border-moss/20">
                            <span className="w-1.5 h-1.5 rounded-full bg-moss" />
                            Open on City Platform
                          </span>
                        )}
                      </td>

                      {/* Pricing */}
                      <td className="py-4 px-6 whitespace-nowrap">
                        <span className="font-bold text-brunswick dark:text-champagne block">
                          ₹{slot.price}
                        </span>
                        <span className="text-[10px] text-paynes dark:text-champagne/60">
                          ₹{slot.tokenDeposit} Deposit • ₹{slot.balanceDue} Due
                        </span>
                      </td>

                      {/* Action */}
                      <td className="py-4 px-6 text-right whitespace-nowrap">
                        {isAvailable && (
                          <button
                            onClick={() => toggleSlotOfflineBlock(slot.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-brunswick/15 bg-champagne/25 hover:bg-champagne/50 dark:bg-brunswick-800 dark:border-champagne/15 text-brunswick dark:text-champagne font-semibold transition"
                            title="Block this slot from online bookings if a customer calls or walks in"
                          >
                            <Lock className="w-3 h-3 text-paynes dark:text-champagne/70" />
                            <span>Block Offline</span>
                          </button>
                        )}

                        {isBlockedOffline && (
                          <button
                            onClick={() => toggleSlotOfflineBlock(slot.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-moss/40 bg-moss/10 hover:bg-moss/20 dark:bg-moss/20 text-moss-800 dark:text-moss-300 font-semibold transition"
                            title="Make slot available for city players again"
                          >
                            <Unlock className="w-3 h-3 text-moss" />
                            <span>Unblock Slot</span>
                          </button>
                        )}

                        {isTokenBooked && matchingBooking && (
                          <button
                            onClick={() => handleMarkCheckedIn(matchingBooking.tokenId)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-moss hover:bg-moss-600 text-white font-bold transition shadow-sm"
                          >
                            <Check className="w-3 h-3" />
                            <span>Check-In</span>
                          </button>
                        )}

                        {isCompleted && matchingBooking && (
                          <button
                            onClick={() => openPassModal(matchingBooking)}
                            className="text-paynes hover:text-brunswick dark:text-champagne/70 dark:hover:text-champagne font-medium transition underline"
                          >
                            View Pass
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
};
