'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useSession, signIn } from 'next-auth/react';
import { useTurf } from '@/context/TurfContext';
import { TimeSlot, Turf } from '@/types/turf';
import confetti from 'canvas-confetti';
import {
  X,
  ShieldCheck,
  ShieldAlert,
  UserCheck,
  Sparkles,
  Clock,
  MapPin,
  Calendar,
  AlertCircle,
  Lock,
  Hourglass,
  CheckCircle2,
} from 'lucide-react';

export const PreBookingModal: React.FC = () => {
  const { selectedSlotForBooking, closeBookingModal, turfs } = useTurf();
  if (!selectedSlotForBooking) return null;

  const turf = turfs.find((t) => t.id === selectedSlotForBooking.turfId);
  if (!turf) return null;

  return (
    <PreBookingModalContent
      key={selectedSlotForBooking.id}
      selectedSlotForBooking={selectedSlotForBooking}
      turf={turf}
      closeBookingModal={closeBookingModal}
    />
  );
};

interface PreBookingModalContentProps {
  selectedSlotForBooking: TimeSlot;
  turf: Turf;
  closeBookingModal: () => void;
}

const PreBookingModalContent: React.FC<PreBookingModalContentProps> = ({
  selectedSlotForBooking,
  turf,
  closeBookingModal,
}) => {
  const { data: session, status } = useSession();
  const {
    createBooking,
    slots,
    getPlayerTrust,
    hasActiveBookingForIdentity,
    getRecentTurfBookingsCount,
  } = useTurf();

  const googleName = session?.user?.name?.trim() || '';
  const googleEmail = session?.user?.email?.trim() || '';
  const isGoogleSignedIn = status === 'authenticated' && Boolean(googleEmail);

  const [selectedHours, setSelectedHours] = useState<number>(1);
  const [playerName, setPlayerName] = useState('');
  const [playerPhone, setPlayerPhone] = useState('');
  const [playerEmail, setPlayerEmail] = useState('');
  const [teamSize, setTeamSize] = useState<number>(10);
  const [specialNotes, setSpecialNotes] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [approvalNotice, setApprovalNotice] = useState('');

  const effectivePlayerName = isGoogleSignedIn && googleName ? googleName : playerName;
  const effectivePlayerEmail = isGoogleSignedIn && googleEmail ? googleEmail : playerEmail;

  const handleClose = useCallback(() => {
    setIsProcessing(false);
    setErrorMsg('');
    setApprovalNotice('');
    closeBookingModal();
  }, [closeBookingModal]);

  // Support Escape key dismissal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [handleClose]);

  const phoneDigits = playerPhone.replace(/\D/g, '');
  const normalizedPhone =
    phoneDigits.length === 12 && phoneDigits.startsWith('91')
      ? phoneDigits.slice(2)
      : phoneDigits.slice(0, 10);
  const hasValid10DigitPhone = /^\d{10}$/.test(normalizedPhone);

  const playerTrustRecord = useMemo(
    () => getPlayerTrust(normalizedPhone),
    [getPlayerTrust, normalizedPhone]
  );

  const identityCheck = useMemo(
    () => hasActiveBookingForIdentity(hasValid10DigitPhone ? normalizedPhone : ''),
    [hasActiveBookingForIdentity, hasValid10DigitPhone, normalizedPhone]
  );

  const recentTurfBookings = useMemo(
    () => getRecentTurfBookingsCount(turf.id),
    [getRecentTurfBookingsCount, turf.id]
  );

  const isBannedByStrikes =
    hasValid10DigitPhone && (playerTrustRecord.isBanned || playerTrustRecord.noShowStrikes >= 2);
  const isVerifiedRegular = hasValid10DigitPhone && playerTrustRecord.completedCheckIns >= 1;
  const isRookie = !isVerifiedRegular;
  const isVelocityTriggered = recentTurfBookings >= 3;

  // Find all slots for the selected turf, sport, and date sorted by time
  const sameCourtSlots = useMemo(() => {
    if (!selectedSlotForBooking) return [];
    return slots
      .filter(
        (s) =>
          s.turfId === selectedSlotForBooking.turfId &&
          s.sport === selectedSlotForBooking.sport &&
          s.date === selectedSlotForBooking.date
      )
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [slots, selectedSlotForBooking]);

  const startIndex = useMemo(() => {
    if (!selectedSlotForBooking) return -1;
    return sameCourtSlots.findIndex((s) => s.id === selectedSlotForBooking.id);
  }, [sameCourtSlots, selectedSlotForBooking]);

  // Dynamically compute duration options (1 to 4 hours) based on available consecutive slots
  const durationOptions = useMemo(() => {
    if (!selectedSlotForBooking || startIndex === -1) {
      return [
        {
          hours: 1,
          available: true,
          slots: selectedSlotForBooking ? [selectedSlotForBooking] : [],
          displayTime: selectedSlotForBooking?.displayTime || '',
          totalPrice: selectedSlotForBooking?.price || 0,
          tokenDeposit: selectedSlotForBooking?.tokenDeposit || 0,
          balanceDue: selectedSlotForBooking?.balanceDue || 0,
        },
      ];
    }

    const options = [];
    const accumulatedSlots: typeof sameCourtSlots = [];
    let consecutiveAndAvailable = true;

    for (let h = 1; h <= 4; h++) {
      const targetIndex = startIndex + (h - 1);
      const targetSlot = sameCourtSlots[targetIndex];

      if (h === 1) {
        accumulatedSlots.push(selectedSlotForBooking);
        options.push({
          hours: 1,
          available: true,
          slots: [selectedSlotForBooking],
          displayTime: selectedSlotForBooking.displayTime,
          totalPrice: selectedSlotForBooking.price,
          tokenDeposit: selectedSlotForBooking.tokenDeposit,
          balanceDue: selectedSlotForBooking.balanceDue,
        });
      } else {
        const prevSlot = accumulatedSlots[accumulatedSlots.length - 1];
        if (
          consecutiveAndAvailable &&
          targetSlot &&
          prevSlot &&
          targetSlot.startTime === prevSlot.endTime &&
          targetSlot.status === 'available'
        ) {
          accumulatedSlots.push(targetSlot);
          const totalPrice = accumulatedSlots.reduce((sum, s) => sum + s.price, 0);
          const tokenDeposit = accumulatedSlots.reduce((sum, s) => sum + s.tokenDeposit, 0);
          const startT = accumulatedSlots[0].displayTime.split('-')[0]?.trim();
          const endT = targetSlot.displayTime.split('-')[1]?.trim();

          options.push({
            hours: h,
            available: true,
            slots: [...accumulatedSlots],
            displayTime: `${startT} - ${endT}`,
            totalPrice,
            tokenDeposit,
            balanceDue: totalPrice - tokenDeposit,
          });
        } else {
          consecutiveAndAvailable = false;
          if (targetSlot) {
            const startT = selectedSlotForBooking.displayTime.split('-')[0]?.trim();
            const endT = targetSlot.displayTime.split('-')[1]?.trim();
            options.push({
              hours: h,
              available: false,
              slots: [],
              displayTime: `${startT} - ${endT}`,
              totalPrice: 0,
              tokenDeposit: 0,
              balanceDue: 0,
            });
          }
        }
      }
    }

    return options;
  }, [selectedSlotForBooking, sameCourtSlots, startIndex]);

  const effectiveSelectedHours = isRookie ? 1 : selectedHours;
  const currentOption =
    durationOptions.find((o) => o.hours === effectiveSelectedHours && o.available) || durationOptions[0];
  const currentSlots = currentOption.slots;
  const currentPrice = currentOption.totalPrice;
  const currentDisplayTime = currentOption.displayTime;

  const touchesPrimeEvening = currentSlots.some(
    (s) => s.startTime >= '18:00' && s.startTime <= '23:00'
  );
  const requiresOwnerApproval =
    isVelocityTriggered || (hasValid10DigitPhone && isRookie && touchesPrimeEvening);

  const handleConfirmHold = (e: React.FormEvent) => {
    e.preventDefault();
    if (isProcessing) return;

    if (!isGoogleSignedIn) {
      setErrorMsg('Please sign in with Google to hold this slot.');
      return;
    }

    const trimmedName = effectivePlayerName.trim();
    if (!trimmedName) {
      setErrorMsg('Please enter your full name');
      return;
    }

    if (!hasValid10DigitPhone) {
      setErrorMsg('Please enter a valid 10-digit mobile number');
      return;
    }

    if (
      effectivePlayerEmail.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(effectivePlayerEmail.trim())
    ) {
      setErrorMsg('Please enter a valid email address');
      return;
    }

    if (isBannedByStrikes) {
      setErrorMsg(
        `Account restricted due to ${playerTrustRecord.noShowStrikes} unconfirmed no-shows. Please book in person at ${turf.name}.`
      );
      return;
    }

    if (identityCheck.blocked) {
      setErrorMsg(identityCheck.reason || 'Only 1 active booking pass is allowed per phone or device.');
      return;
    }

    setErrorMsg('');
    setApprovalNotice('');
    setIsProcessing(true);

    const additionalSlotIds = currentSlots.slice(1).map((s) => s.id);

    try {
      const created = createBooking({
        slotId: selectedSlotForBooking.id,
        additionalSlotIds,
        durationHours: currentOption.hours,
        playerName: trimmedName,
        playerPhone: normalizedPhone,
        playerEmail: effectivePlayerEmail.trim(),
        teamSize,
        specialNotes: specialNotes.trim(),
        paymentMethod: 'Pay at Venue',
      });

      if (created.status === 'pending_approval') {
        setApprovalNotice('Request Sent — Awaiting Turf Owner Call/Approval');
      } else {
        confetti({
          particleCount: 110,
          spread: 75,
          origin: { y: 0.6 },
          colors: ['#1B4436', '#88A33B', '#F9E4C5', '#DDAD8A'],
        });
      }

      setPlayerName('');
      setPlayerPhone('');
      setPlayerEmail('');
      setSpecialNotes('');
      setTeamSize(10);
      setIsProcessing(false);
    } catch (err: unknown) {
      setIsProcessing(false);
      setErrorMsg(err instanceof Error ? err.message : 'Booking failed. Please try another slot.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Instant Pre-Booking Drawer"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-brunswick-950/85 backdrop-blur-md animate-fadeIn"
    >
      <div className="relative w-full max-w-lg rounded-[32px] bg-cream dark:bg-brunswick-950 border border-brunswick/15 dark:border-champagne/15 shadow-modal overflow-hidden max-h-[94vh] flex flex-col text-brunswick dark:text-champagne transition-colors">
        
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-brunswick/10 dark:border-champagne/10 bg-champagne/30 dark:bg-brunswick-900/60 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-moss animate-pulse" />
              <span className="text-[11px] font-bold text-moss uppercase tracking-widest">
                Zero-Gateway • Pay at Venue
              </span>
            </div>
            <h2 className="text-xl font-black text-brunswick dark:text-champagne tracking-tight mt-0.5">
              Instant Court Hold Drawer
            </h2>
          </div>
          <button
            onClick={handleClose}
            aria-label="Close booking modal"
            className="w-9 h-9 rounded-full bg-champagne/60 hover:bg-champagne dark:bg-brunswick-800 dark:hover:bg-brunswick-750 text-brunswick dark:text-champagne flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          
          {/* Turf Summary Card */}
          <div className="p-4 rounded-2xl bg-white dark:bg-brunswick-900/70 border border-brunswick/15 dark:border-champagne/15 space-y-2.5 shadow-xs">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="font-black text-brunswick dark:text-champagne text-base sm:text-lg tracking-tight">
                  {turf.name}
                </h4>
                <p className="text-xs text-paynes dark:text-champagne/70 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-moss shrink-0" />
                  <span>{turf.locality}</span>
                  <span>•</span>
                  <span>{selectedSlotForBooking.courtName}</span>
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-champagne dark:bg-brunswick-800 text-brunswick dark:text-champagne border border-brunswick/15 dark:border-champagne/15 text-xs font-bold capitalize shrink-0">
                {selectedSlotForBooking.sport.replace('_', ' ')}
              </span>
            </div>

            <div className="flex items-center gap-4 pt-1.5 text-xs border-t border-brunswick/10 dark:border-champagne/10">
              <span className="flex items-center gap-1 font-semibold text-brunswick dark:text-champagne">
                <Calendar className="w-3.5 h-3.5 text-moss" />
                <span>{selectedSlotForBooking.date}</span>
              </span>
              <span className="flex items-center gap-1 font-bold text-brunswick dark:text-champagne">
                <Clock className="w-3.5 h-3.5 text-moss" />
                <span>{currentDisplayTime}</span>
              </span>
            </div>
          </div>

          {/* DURATION SELECTION (HOURS) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-paynes dark:text-champagne/70 uppercase tracking-wider flex items-center gap-1.5">
                <Hourglass className="w-3.5 h-3.5 text-moss" />
                <span>Select Booking Duration (Hours)</span>
              </label>
              <span className="text-[11px] font-bold text-moss">
                {currentOption.hours} {currentOption.hours === 1 ? 'Hour' : 'Hours'} ({currentDisplayTime})
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {durationOptions.map((opt) => {
                const blockedForRookie = isRookie && opt.hours > 1;
                const canSelect = opt.available && !blockedForRookie;
                const isSelected = effectiveSelectedHours === opt.hours && canSelect;
                return (
                  <button
                    key={opt.hours}
                    type="button"
                    disabled={!canSelect}
                    onClick={() => setSelectedHours(opt.hours)}
                    className={`p-3 rounded-2xl border text-left transition relative flex flex-col justify-between ${
                      isSelected
                        ? 'border-2 border-brunswick dark:border-champagne bg-brunswick text-champagne dark:bg-champagne dark:text-brunswick shadow-md ring-1 ring-brunswick/20'
                        : canSelect
                        ? 'border-brunswick/15 dark:border-champagne/15 bg-white dark:bg-brunswick-900/60 text-brunswick dark:text-champagne hover:border-moss hover:bg-champagne/20'
                        : 'border-brunswick/10 dark:border-champagne/10 bg-champagne/10 dark:bg-brunswick-950/40 opacity-45 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="text-xs font-black">
                        {opt.hours} {opt.hours === 1 ? 'Hour' : 'Hours'}
                      </span>
                      {canSelect ? (
                        isSelected ? (
                          <span className="w-2 h-2 rounded-full bg-moss" />
                        ) : (
                          <span className="text-[9px] font-bold text-moss">Open</span>
                        )
                      ) : blockedForRookie ? (
                        <Lock className="w-3 h-3 text-amber-500" />
                      ) : (
                        <span className="text-[9px] font-medium text-paynes line-through">Busy</span>
                      )}
                    </div>
                    <span
                      className={`text-[10px] mt-1.5 block font-mono font-medium ${
                        isSelected ? 'opacity-90' : 'text-paynes dark:text-champagne/60'
                      }`}
                    >
                      {blockedForRookie
                        ? 'Regulars Only'
                        : opt.available
                        ? `₹${opt.totalPrice} at venue`
                        : 'Unavailable'}
                    </span>
                  </button>
                );
              })}
            </div>
            {isRookie && (
              <p className="text-[11px] text-amber-700 dark:text-amber-300 font-medium">
                *First-Time Players are capped at 1 hour max. Enter a verified regular phone (1+ check-ins) to unlock 2–4 hour sessions.
              </p>
            )}
            {durationOptions.some((o) => !o.available) && (
              <p className="text-[10px] text-paynes dark:text-champagne/60 italic">
                *Subsequent hours marked &ldquo;Busy&rdquo; are already booked by other players.
              </p>
            )}
          </div>

          {/* Transparent Zero-Gateway Price Breakdown */}
          <div className="rounded-2xl border-2 border-moss/40 dark:border-moss/40 bg-champagne/35 dark:bg-brunswick-900/80 p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between text-xs text-paynes dark:text-champagne/70">
              <span>Total Standard Turf Fee ({currentOption.hours} {currentOption.hours === 1 ? 'hr' : 'hrs'})</span>
              <span className="font-bold text-brunswick dark:text-champagne text-sm">
                ₹{currentPrice}
              </span>
            </div>

            <div className="flex items-center justify-between text-sm py-2 border-y border-brunswick/10 dark:border-champagne/10">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-moss" />
                <span className="font-black text-brunswick dark:text-champagne">
                  Pay Online Today:
                </span>
              </div>
              <span className="font-black text-lg text-moss dark:text-moss-300">
                ₹0 due now
              </span>
            </div>

            <div className="flex items-center justify-between text-xs text-paynes dark:text-champagne/70">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-moss" />
                <span>Full Amount Payable at Venue (On arrival):</span>
              </span>
              <span className="font-bold text-brunswick dark:text-champagne text-sm">
                ₹{currentPrice}
              </span>
            </div>
            
            <p className="text-[11px] text-paynes dark:text-champagne/60 leading-tight">
              ₹0 due now — Full amount payable at venue in Cash or UPI. You must confirm your attendance in My Passes at least 90 minutes before kickoff, or the hold auto-releases.
            </p>
          </div>

          {/* Google Sign-In Gate or Form */}
          {status === 'loading' ? (
            <div className="p-6 rounded-2xl bg-white/70 dark:bg-brunswick-900/50 border border-brunswick/10 dark:border-champagne/10 animate-pulse space-y-3">
              <div className="h-4 w-40 rounded bg-champagne/50 dark:bg-brunswick-800" />
              <div className="h-11 w-full rounded-2xl bg-champagne/40 dark:bg-brunswick-800" />
            </div>
          ) : !isGoogleSignedIn ? (
            <div className="p-6 rounded-3xl bg-white dark:bg-brunswick-900/75 border-2 border-brunswick/15 dark:border-champagne/20 text-center space-y-4 shadow-xs">
              <div className="w-12 h-12 rounded-2xl bg-champagne/60 dark:bg-brunswick-800 border border-brunswick/15 dark:border-champagne/20 flex items-center justify-center mx-auto">
                <Lock className="w-5 h-5 text-brunswick dark:text-champagne" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-black text-brunswick dark:text-champagne">
                  Google Account Verification Required
                </h3>
                <p className="text-xs text-paynes dark:text-champagne/70 max-w-sm mx-auto leading-relaxed">
                  To keep zero-deposit court holds fair for all Nashik players, verify your name and email with Google before reserving this slot.
                </p>
              </div>
              <button
                type="button"
                onClick={() => signIn('google')}
                className="w-full py-3.5 px-6 rounded-full bg-brunswick hover:bg-brunswick-800 text-champagne dark:bg-champagne dark:text-brunswick dark:hover:bg-white font-black text-sm transition-all shadow-lg flex items-center justify-center gap-2.5 active:scale-95"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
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
                <span>Sign in with Google to Book</span>
              </button>
            </div>
          ) : (
          <form onSubmit={handleConfirmHold} className="space-y-4">
            {/* Dynamic Player Trust Badge & Anti-Abuse Alerts */}
            <div className="space-y-2">
              {hasValid10DigitPhone ? (
                isBannedByStrikes ? (
                  <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-700 text-xs text-rose-800 dark:text-rose-200 flex items-start gap-2.5">
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                    <div>
                      <span className="font-black block">
                        Restricted: {playerTrustRecord.noShowStrikes} No-Show Strikes
                      </span>
                      <span className="text-[11px] opacity-90">
                        Online holds are disabled for this number. Please book in person at the venue.
                      </span>
                    </div>
                  </div>
                ) : isVerifiedRegular ? (
                  <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-700 text-xs text-emerald-900 dark:text-emerald-200 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <div>
                        <span className="font-black">Verified Regular: Up to 4 hrs</span>
                        <span className="text-[11px] block opacity-80">
                          {playerTrustRecord.completedCheckIns} completed check-in{playerTrustRecord.completedCheckIns > 1 ? 's' : ''} • Instant pass enabled
                        </span>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold">
                      TRUSTED
                    </span>
                  </div>
                ) : (
                  <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700/70 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                      <div>
                        <span className="font-black">First-Time Player: 1 hr max</span>
                        <span className="text-[11px] block opacity-85">
                          {touchesPrimeEvening
                            ? 'Prime hours (6–11 PM) require turf owner approval.'
                            : 'Complete 1 venue check-in to unlock 4-hour sessions.'}
                        </span>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-800 dark:text-amber-300 text-[10px] font-bold">
                      ROOKIE
                    </span>
                  </div>
                )
              ) : (
                <div className="p-2.5 rounded-2xl bg-champagne/40 dark:bg-brunswick-900/50 border border-brunswick/10 dark:border-champagne/10 text-[11px] text-paynes dark:text-champagne/70 flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-moss shrink-0" />
                  <span>Enter your 10-digit mobile number to check Trust Tier (First-Time Player vs Verified Regular).</span>
                </div>
              )}

              {identityCheck.blocked && !isBannedByStrikes && (
                <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">1 Active Pass Limit Reached</span>
                    <span className="text-[11px]">{identityCheck.reason}</span>
                  </div>
                </div>
              )}

              {isVelocityTriggered && !isBannedByStrikes && !identityCheck.blocked && (
                <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                  <div>
                    <span className="font-bold block">Velocity Circuit Breaker Active ({recentTurfBookings} recent bookings)</span>
                    <span className="text-[11px]">
                      Due to rapid demand on this turf, your request will be routed for turf owner approval instead of instant hold.
                    </span>
                  </div>
                </div>
              )}
            </div>

            {approvalNotice && (
              <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-700 text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-amber-600" />
                <span className="font-bold">{approvalNotice}</span>
              </div>
            )}

            {errorMsg && (
              <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span className="font-medium">{errorMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="booking-player-name"
                  className="text-[11px] font-bold text-paynes dark:text-champagne/70 uppercase tracking-wider flex items-center justify-between mb-1"
                >
                  <span>Player Name *</span>
                  <span className="text-[10px] text-moss font-mono flex items-center gap-0.5">
                    <Lock className="w-2.5 h-2.5" />
                    Google Verified
                  </span>
                </label>
                <input
                  id="booking-player-name"
                  type="text"
                  required
                  readOnly={Boolean(googleName)}
                  maxLength={80}
                  placeholder="e.g. Rahul Verma"
                  value={effectivePlayerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  className={`w-full px-3.5 py-3 rounded-2xl border border-brunswick/15 dark:border-champagne/20 text-sm font-semibold text-brunswick dark:text-champagne placeholder-paynes/40 focus:outline-none ${
                    googleName
                      ? 'bg-champagne/30 dark:bg-brunswick-900/50 cursor-not-allowed opacity-90'
                      : 'bg-white dark:bg-brunswick-900/90 focus:ring-2 focus:ring-moss/30 focus:border-moss'
                  }`}
                />
              </div>

              <div>
                <label
                  htmlFor="booking-player-phone"
                  className="text-[11px] font-bold text-paynes dark:text-champagne/70 uppercase tracking-wider block mb-1"
                >
                  Mobile Number (For Pass WhatsApp/SMS) *
                </label>
                <input
                  id="booking-player-phone"
                  type="tel"
                  required
                  maxLength={14}
                  inputMode="tel"
                  placeholder="10-digit number"
                  value={playerPhone}
                  onChange={(e) => setPlayerPhone(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-2xl bg-white dark:bg-brunswick-900/90 border border-brunswick/15 dark:border-champagne/20 text-sm font-semibold text-brunswick dark:text-champagne placeholder-paynes/40 focus:outline-none focus:ring-2 focus:ring-moss/30 focus:border-moss"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="booking-player-email"
                  className="text-[11px] font-bold text-paynes dark:text-champagne/70 uppercase tracking-wider flex items-center justify-between mb-1"
                >
                  <span>Email Address</span>
                  <span className="text-[10px] text-moss font-mono flex items-center gap-0.5">
                    <Lock className="w-2.5 h-2.5" />
                    Locked
                  </span>
                </label>
                <input
                  id="booking-player-email"
                  type="email"
                  readOnly
                  maxLength={120}
                  placeholder="rahul@example.com"
                  value={effectivePlayerEmail}
                  onChange={(e) => setPlayerEmail(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-2xl bg-champagne/30 dark:bg-brunswick-900/50 border border-brunswick/15 dark:border-champagne/20 text-sm font-semibold text-brunswick dark:text-champagne placeholder-paynes/40 cursor-not-allowed opacity-90 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="booking-team-size"
                  className="text-[11px] font-bold text-paynes dark:text-champagne/70 uppercase tracking-wider block mb-1"
                >
                  Approx. Player Count
                </label>
                <select
                  id="booking-team-size"
                  value={teamSize}
                  onChange={(e) => setTeamSize(Number(e.target.value))}
                  className="w-full px-3.5 py-3 rounded-2xl bg-white dark:bg-brunswick-900/90 border border-brunswick/15 dark:border-champagne/20 text-sm font-semibold text-brunswick dark:text-champagne focus:outline-none focus:ring-2 focus:ring-moss/30 focus:border-moss"
                >
                  <option value={4}>4 Players (Padel / Doubles)</option>
                  <option value={8}>8 Players</option>
                  <option value={10}>10 Players (5v5 Futsal)</option>
                  <option value={12}>12 Players (6v6 / Box Cricket)</option>
                  <option value={14}>14 Players (7v7)</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="booking-special-notes"
                className="text-[11px] font-bold text-paynes dark:text-champagne/70 uppercase tracking-wider block mb-1"
              >
                Equipment or Special Requests (Optional)
              </label>
              <input
                id="booking-special-notes"
                type="text"
                maxLength={200}
                placeholder="e.g. Need 2 sets of team bibs, 1 match ball, or wicket keeper gloves"
                value={specialNotes}
                onChange={(e) => setSpecialNotes(e.target.value)}
                className="w-full px-3.5 py-3 rounded-2xl bg-white dark:bg-brunswick-900/90 border border-brunswick/15 dark:border-champagne/20 text-sm font-semibold text-brunswick dark:text-champagne placeholder-paynes/40 focus:outline-none focus:ring-2 focus:ring-moss/30 focus:border-moss"
              />
            </div>

            {/* Submit Action Button */}
            <div className="pt-3">
              <button
                type="submit"
                disabled={isProcessing || isBannedByStrikes || identityCheck.blocked}
                className="w-full py-4 px-6 rounded-full bg-brunswick hover:bg-brunswick-800 text-champagne dark:bg-champagne dark:text-brunswick dark:hover:bg-champagne/90 font-black text-sm sm:text-base transition-all duration-200 shadow-xl flex items-center justify-center gap-2 group active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isProcessing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-champagne/30 border-t-champagne dark:border-brunswick/30 dark:border-t-brunswick rounded-full animate-spin" />
                    <span>Submitting Reservation Request...</span>
                  </>
                ) : requiresOwnerApproval ? (
                  <>
                    <Clock className="w-4 h-4 text-amber-400" />
                    <span>Request {currentOption.hours} Hr Slot (Owner Approval)</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4 text-moss" />
                    <span>
                      Hold {currentOption.hours} {currentOption.hours === 1 ? 'Hour' : 'Hours'} Free (₹{currentPrice} at Venue)
                    </span>
                  </>
                )}
              </button>
              <p className="text-[11px] text-paynes dark:text-champagne/60 text-center mt-2.5 flex items-center justify-center gap-1.5 font-medium">
                <Lock className="w-3.5 h-3.5 text-moss shrink-0" />
                <span>
                  {requiresOwnerApproval
                    ? 'Request Sent — Awaiting Turf Owner Call/Approval before pass activation'
                    : '₹0 due now • 90-minute pre-match confirmation required to prevent auto-release'}
                </span>
              </p>
            </div>
          </form>
          )}

        </div>

      </div>
    </div>
  );
};
