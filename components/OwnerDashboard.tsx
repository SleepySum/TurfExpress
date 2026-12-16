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
  ShieldAlert,
  DollarSign,
  Calendar,
  QrCode,
  Check,
  X,
  UserX,
  Users,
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
    getPlayerTrust,
    verifyToken,
    checkInBooking,
    approveBooking,
    rejectBooking,
    markNoShow,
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
  const [approvalFeedback, setApprovalFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [slotStatusFilter, setSlotStatusFilter] = useState<'all' | 'held' | 'checked_in' | 'booked_offline' | 'available'>('all');

  const currentTurf =
    selectedTurfForOwner === 'all'
      ? null
      : turfs.find((t) => t.id === selectedTurfForOwner) || turfs[0];

  // Bookings for selected turf today
  const todayBookings = bookings.filter((b) => {
    if (b.date !== today) return false;
    if (selectedTurfForOwner !== 'all' && b.turfId !== selectedTurfForOwner) return false;
    return true;
  });

  // Pending Approvals Queue across today & tomorrow for selected turf
  const pendingApprovalBookings = bookings.filter(
    (b) =>
      b.status === 'pending_approval' &&
      (selectedTurfForOwner === 'all' || b.turfId === selectedTurfForOwner)
  );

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

  const handleApproveBooking = (bookingId: string) => {
    const res = approveBooking(bookingId);
    setApprovalFeedback({
      type: res.success ? 'success' : 'error',
      message: res.message,
    });
  };

  const handleRejectBooking = (bookingId: string) => {
    const res = rejectBooking(bookingId);
    setApprovalFeedback({
      type: res.success ? 'success' : 'error',
      message: res.message,
    });
  };

  const handleMarkNoShow = (bookingId: string) => {
    const res = markNoShow(bookingId);
    setVerificationFeedback({
      type: res.success ? 'info' : 'error',
      message: res.message,
    });
    if (verificationResult?.id === bookingId) {
      setVerificationResult(null);
    }
  };

  // Filtered slots list for the table/list
  const displayedSlots = todaySlots.filter((slot) => {
    if (slotStatusFilter === 'all') return true;
    if (slotStatusFilter === 'available') return slot.status === 'available';
    if (slotStatusFilter === 'booked_offline') return slot.status === 'booked_offline';
    if (slotStatusFilter === 'held') return slot.status === 'soft_hold' || slot.status === 'booked_token';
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

        {/* Card 2: Pending Approvals Queue */}
        <div className="p-6 rounded-[28px] bg-white dark:bg-brunswick-900/60 border border-brunswick/15 dark:border-champagne/15 shadow-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-paynes dark:text-champagne/70 uppercase tracking-wider">
              Pending Approvals
            </span>
            <div className="w-10 h-10 rounded-2xl bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300 flex items-center justify-center shadow-xs">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-black text-sky-700 dark:text-sky-300 tracking-tight">
              {ownerKPIs.pendingApprovalsCount}
            </span>
            <span className="text-xs text-paynes dark:text-champagne/60 block mt-1">
              Rookie prime &amp; velocity holds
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

      {/* 1.5 Pending Approvals Queue Card (Anti-Abuse Guardian) */}
      <div className="p-6 sm:p-8 rounded-[32px] bg-white dark:bg-brunswick-900/60 border border-sky-300/60 dark:border-sky-700/40 shadow-subtle space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-sky-600 dark:text-sky-400" />
              <h3 className="text-xl font-bold text-brunswick dark:text-champagne">
                Pending Approvals Queue
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300 text-xs font-extrabold">
                {pendingApprovalBookings.length}
              </span>
            </div>
            <p className="text-xs text-paynes dark:text-champagne/70 mt-0.5">
              Requests flagged by Rookie Prime-Time (6 PM – 11 PM) or the 10-minute Velocity Circuit Breaker appear here for manual call &amp; verification.
            </p>
          </div>
        </div>

        {approvalFeedback && (
          <div
            className={`p-3.5 rounded-2xl text-xs flex items-center gap-2 ${
              approvalFeedback.type === 'success'
                ? 'bg-moss/15 text-moss-800 dark:text-moss-200 border border-moss/30'
                : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="font-semibold">{approvalFeedback.message}</span>
          </div>
        )}

        {pendingApprovalBookings.length === 0 ? (
          <div className="p-5 rounded-2xl bg-champagne/20 dark:bg-brunswick-950/50 border border-brunswick/10 dark:border-champagne/10 text-xs text-paynes dark:text-champagne/60 text-center">
            All clear! No flagged rookie prime-time or surge-breaker holds awaiting approval right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingApprovalBookings.map((req) => {
              const trust = getPlayerTrust(req.playerPhone);
              return (
                <div
                  key={req.id}
                  className="p-4 sm:p-5 rounded-2xl bg-champagne/25 dark:bg-brunswick-950/70 border border-sky-300/60 dark:border-sky-700/40 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-brunswick text-champagne dark:bg-champagne dark:text-brunswick">
                          {req.tokenId}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">
                          {trust.completedCheckIns === 0 ? 'First-Time Player' : `${trust.completedCheckIns} Check-ins`}
                        </span>
                      </div>
                      <h4 className="font-black text-base text-brunswick dark:text-champagne mt-1.5">
                        {req.playerName}
                      </h4>
                      <p className="text-xs text-paynes dark:text-champagne/70">
                        {req.playerPhone} • ₹{req.totalAmount} at venue
                      </p>
                    </div>
                  </div>

                  <div className="text-xs text-brunswick dark:text-champagne/90 space-y-1">
                    <p className="font-semibold">
                      {req.turfName} • {req.courtName}
                    </p>
                    <p className="text-paynes dark:text-champagne/70">
                      {req.date} • {req.timeSlotDisplay}
                    </p>
                  </div>

                  {req.flaggedReason && (
                    <div className="p-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 text-[11px] font-medium text-sky-900 dark:text-sky-200">
                      {req.flaggedReason}
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleApproveBooking(req.id)}
                      className="flex-1 py-2.5 px-3.5 rounded-full bg-moss hover:bg-moss-600 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve &amp; Issue {req.tokenId}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRejectBooking(req.id)}
                      className="py-2.5 px-4 rounded-full border border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/50 text-xs font-bold transition flex items-center gap-1"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Prominent Token Verification & Check-In Bar */}
      <div className="p-6 sm:p-8 rounded-[32px] bg-white dark:bg-brunswick-900/60 border border-brunswick/15 dark:border-champagne/15 shadow-float space-y-6">
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-moss" />
              <h3 className="text-xl font-bold text-brunswick dark:text-champagne">
                Player Pass Verification &amp; Gate Check-In
              </h3>
            </div>
            <p className="text-xs text-paynes dark:text-champagne/70 mt-0.5">
              Type or scan the player&apos;s 6-character pass ID (e.g. <span className="font-mono font-bold text-moss">#TR-8492K</span>) to collect the full venue court fee or mark no-show.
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

              {/* Action Buttons: Collect Balance or Mark No-Show */}
              <div className="flex flex-wrap items-center gap-2">
                {verificationResult.status === 'soft_hold' || verificationResult.status === 'confirmed' ? (
                  <>
                    <button
                      onClick={() => handleMarkCheckedIn(verificationResult.tokenId)}
                      className="px-5 py-3 rounded-full bg-moss hover:bg-moss-600 text-white font-black text-xs sm:text-sm transition shadow-lg flex items-center gap-2 active:scale-95"
                    >
                      <Check className="w-4 h-4 stroke-[2.5]" />
                      <span>Collect ₹{verificationResult.balanceDue} &amp; Check-In</span>
                    </button>
                    <button
                      onClick={() => handleMarkNoShow(verificationResult.id)}
                      className="px-4 py-3 rounded-full border border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/50 font-bold text-xs transition flex items-center gap-1.5"
                    >
                      <UserX className="w-4 h-4" />
                      <span>Mark No-Show</span>
                    </button>
                  </>
                ) : verificationResult.status === 'pending_approval' ? (
                  <button
                    onClick={() => handleApproveBooking(verificationResult.id)}
                    className="px-5 py-3 rounded-full bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs transition"
                  >
                    Approve Request First
                  </button>
                ) : (
                  <div className="text-right">
                    <span className="text-xs font-semibold text-moss dark:text-moss-300 block capitalize">
                      Status: {verificationResult.status.replace('_', ' ')}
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
                  Booking Model
                </span>
                <span className="font-black text-base text-moss dark:text-moss-300 block mt-0.5">
                  ₹{verificationResult.depositPaid} Online
                </span>
                <span className="text-[10px] text-paynes dark:text-champagne/60 font-mono">{verificationResult.paymentMethod}</span>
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
                { id: 'held', label: 'Held / Active' },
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
                  const isHeldOrBooked = slot.status === 'soft_hold' || slot.status === 'booked_token';
                  const isCompleted = slot.status === 'completed';
                  const standbyCount = slot.standbyQueue?.length || 0;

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
                        {isHeldOrBooked && matchingBooking && (
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-bold text-[11px] border ${
                                  matchingBooking.status === 'confirmed'
                                    ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-400/40'
                                    : matchingBooking.status === 'pending_approval'
                                    ? 'bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 border-sky-400/40'
                                    : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-400/40'
                                }`}
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-current animate-ping" />
                                {matchingBooking.status === 'confirmed'
                                  ? `Confirmed: ${matchingBooking.tokenId}`
                                  : matchingBooking.status === 'pending_approval'
                                  ? `Approval Needed: ${matchingBooking.tokenId}`
                                  : `Soft Hold: ${matchingBooking.tokenId}`}
                              </span>
                              {standbyCount > 0 && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-champagne/50 dark:bg-brunswick-800 text-[10px] font-bold text-brunswick dark:text-champagne">
                                  <Users className="w-3 h-3 text-moss" />
                                  {standbyCount} standby
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-paynes dark:text-champagne/80 font-medium">
                              {matchingBooking.playerName} ({matchingBooking.playerPhone})
                            </p>
                          </div>
                        )}

                        {isCompleted && matchingBooking && (
                          <div className="space-y-1">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-moss/20 text-moss-800 dark:bg-moss/30 dark:text-moss-300 font-bold text-[11px] border border-moss/30">
                              <CheckCircle2 className="w-3.5 h-3.5 text-moss" />
                              Checked-In &amp; Paid Full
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
                          ₹0 Online • ₹{slot.price} at Venue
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

                        {isHeldOrBooked && matchingBooking && (
                          <div className="inline-flex items-center gap-1.5">
                            {matchingBooking.status === 'pending_approval' ? (
                              <button
                                onClick={() => handleApproveBooking(matchingBooking.id)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-sky-600 hover:bg-sky-700 text-white font-bold transition shadow-sm"
                              >
                                <Check className="w-3 h-3" />
                                <span>Approve</span>
                              </button>
                            ) : (
                              <>
                                <button
                                  onClick={() => handleMarkCheckedIn(matchingBooking.tokenId)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-moss hover:bg-moss-600 text-white font-bold transition shadow-sm"
                                >
                                  <Check className="w-3 h-3" />
                                  <span>Check-In</span>
                                </button>
                                <button
                                  onClick={() => handleMarkNoShow(matchingBooking.id)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/50 font-bold transition"
                                  title="Penalize ghost booking (+1 strike) and promote standby"
                                >
                                  <UserX className="w-3 h-3" />
                                  <span>No-Show</span>
                                </button>
                              </>
                            )}
                          </div>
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
