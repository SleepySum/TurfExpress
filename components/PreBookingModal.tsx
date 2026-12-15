'use client';

import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { useTurf } from '@/context/TurfContext';
import { TimeSlot, Turf } from '@/types/turf';
import confetti from 'canvas-confetti';
import {
  X,
  ShieldCheck,
  Zap,
  Clock,
  MapPin,
  Calendar,
  AlertCircle,
  Lock,
  Hourglass,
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
  const { createBooking, slots } = useTurf();

  const [selectedHours, setSelectedHours] = useState<number>(1);
  const [playerName, setPlayerName] = useState('');
  const [playerPhone, setPlayerPhone] = useState('');
  const [playerEmail, setPlayerEmail] = useState('');
  const [teamSize, setTeamSize] = useState<number>(10);
  const [specialNotes, setSpecialNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'GPay' | 'PhonePe' | 'Card'>('UPI');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const paymentTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleClose = useCallback(() => {
    if (paymentTimerRef.current) {
      clearTimeout(paymentTimerRef.current);
      paymentTimerRef.current = null;
    }
    setIsProcessing(false);
    setErrorMsg('');
    closeBookingModal();
  }, [closeBookingModal]);

  // Clear pending payment timer on unmount and support Escape key dismissal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (paymentTimerRef.current) {
        clearTimeout(paymentTimerRef.current);
        paymentTimerRef.current = null;
      }
    };
  }, [handleClose]);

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

  const currentOption =
    durationOptions.find((o) => o.hours === selectedHours && o.available) || durationOptions[0];
  const currentSlots = currentOption.slots;
  const currentPrice = currentOption.totalPrice;
  const currentDeposit = currentOption.tokenDeposit;
  const currentBalance = currentOption.balanceDue;
  const currentDisplayTime = currentOption.displayTime;

  const handlePayAndLock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isProcessing) return;

    const trimmedName = playerName.trim();
    if (!trimmedName) {
      setErrorMsg('Please enter your full name');
      return;
    }

    const digitsOnly = playerPhone.replace(/\D/g, '');
    const normalizedPhone =
      digitsOnly.length === 12 && digitsOnly.startsWith('91')
        ? digitsOnly.slice(2)
        : digitsOnly;
    if (!/^\d{10}$/.test(normalizedPhone)) {
      setErrorMsg('Please enter a valid 10-digit mobile number');
      return;
    }

    if (playerEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(playerEmail.trim())) {
      setErrorMsg('Please enter a valid email address');
      return;
    }

    setErrorMsg('');
    setIsProcessing(true);

    const additionalSlotIds = currentSlots.slice(1).map((s) => s.id);

    // Simulate fast 1.4s UPI bank verification and token generation
    paymentTimerRef.current = setTimeout(() => {
      paymentTimerRef.current = null;
      try {
        createBooking({
          slotId: selectedSlotForBooking.id,
          additionalSlotIds,
          durationHours: currentOption.hours,
          playerName: trimmedName,
          playerPhone: normalizedPhone,
          playerEmail: playerEmail.trim(),
          teamSize,
          specialNotes: specialNotes.trim(),
          paymentMethod,
        });

        // Clear customer inputs after successful booking
        setPlayerName('');
        setPlayerPhone('');
        setPlayerEmail('');
        setSpecialNotes('');
        setTeamSize(10);

        // Fire celebratory confetti!
        confetti({
          particleCount: 120,
          spread: 75,
          origin: { y: 0.6 },
          colors: ['#1B4436', '#88A33B', '#F9E4C5', '#DDAD8A'],
        });

        setIsProcessing(false);
      } catch (err: unknown) {
        setIsProcessing(false);
        setErrorMsg(err instanceof Error ? err.message : 'Booking failed. Please try another slot.');
      }
    }, 1400);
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
                Lock Slot via Token Model
              </span>
            </div>
            <h2 className="text-xl font-black text-brunswick dark:text-champagne tracking-tight mt-0.5">
              Instant Pre-Booking Drawer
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
                const isSelected = selectedHours === opt.hours && opt.available;
                return (
                  <button
                    key={opt.hours}
                    type="button"
                    disabled={!opt.available}
                    onClick={() => setSelectedHours(opt.hours)}
                    className={`p-3 rounded-2xl border text-left transition relative flex flex-col justify-between ${
                      isSelected
                        ? 'border-2 border-brunswick dark:border-champagne bg-brunswick text-champagne dark:bg-champagne dark:text-brunswick shadow-md ring-1 ring-brunswick/20'
                        : opt.available
                        ? 'border-brunswick/15 dark:border-champagne/15 bg-white dark:bg-brunswick-900/60 text-brunswick dark:text-champagne hover:border-moss hover:bg-champagne/20'
                        : 'border-brunswick/10 dark:border-champagne/10 bg-champagne/10 dark:bg-brunswick-950/40 opacity-40 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="text-xs font-black">
                        {opt.hours} {opt.hours === 1 ? 'Hour' : 'Hours'}
                      </span>
                      {opt.available ? (
                        isSelected ? (
                          <span className="w-2 h-2 rounded-full bg-moss" />
                        ) : (
                          <span className="text-[9px] font-bold text-moss">Open</span>
                        )
                      ) : (
                        <span className="text-[9px] font-medium text-paynes line-through">Busy</span>
                      )}
                    </div>
                    <span
                      className={`text-[10px] mt-1.5 block font-mono font-medium ${
                        isSelected ? 'opacity-90' : 'text-paynes dark:text-champagne/60'
                      }`}
                    >
                      {opt.available ? `₹${opt.tokenDeposit} token` : 'Unavailable'}
                    </span>
                  </button>
                );
              })}
            </div>
            {durationOptions.some((o) => !o.available) && (
              <p className="text-[10px] text-paynes dark:text-champagne/60 italic">
                *Subsequent hours marked &ldquo;Busy&rdquo; are already booked by other players.
              </p>
            )}
          </div>

          {/* Transparent Pre-Booking Token Price Breakdown */}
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
                  Pay Now (Pre-Booking Token Deposit):
                </span>
              </div>
              <span className="font-black text-xl text-moss dark:text-moss-300">
                ₹{currentDeposit}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs text-paynes dark:text-champagne/70">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-moss" />
                <span>Pay at Venue (In-Person upon arrival):</span>
              </span>
              <span className="font-bold text-brunswick dark:text-champagne text-sm">
                ₹{currentBalance}
              </span>
            </div>
            
            <p className="text-[11px] text-paynes dark:text-champagne/60 leading-tight">
              *The ₹{currentDeposit} token locks the court exclusively in your name for the full {currentOption.hours}-hour match ({currentDisplayTime}). Show your digital token pass at the turf reception to settle the remaining ₹{currentBalance} in cash or UPI.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handlePayAndLock} className="space-y-4">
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
                  className="text-[11px] font-bold text-paynes dark:text-champagne/70 uppercase tracking-wider block mb-1"
                >
                  Player Name *
                </label>
                <input
                  id="booking-player-name"
                  type="text"
                  required
                  maxLength={80}
                  placeholder="e.g. Rahul Verma"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-2xl bg-white dark:bg-brunswick-900/90 border border-brunswick/15 dark:border-champagne/20 text-sm font-semibold text-brunswick dark:text-champagne placeholder-paynes/40 focus:outline-none focus:ring-2 focus:ring-moss/30 focus:border-moss"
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
                  className="text-[11px] font-bold text-paynes dark:text-champagne/70 uppercase tracking-wider block mb-1"
                >
                  Email Address
                </label>
                <input
                  id="booking-player-email"
                  type="email"
                  maxLength={120}
                  placeholder="rahul@example.com"
                  value={playerEmail}
                  onChange={(e) => setPlayerEmail(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-2xl bg-white dark:bg-brunswick-900/90 border border-brunswick/15 dark:border-champagne/20 text-sm font-semibold text-brunswick dark:text-champagne placeholder-paynes/40 focus:outline-none focus:ring-2 focus:ring-moss/30 focus:border-moss"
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

            {/* Fast 1-Click UPI Selector */}
            <div className="space-y-2 pt-1">
              <label className="text-[11px] font-bold text-paynes dark:text-champagne/70 uppercase tracking-wider block">
                Select Fast Checkout Mode:
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'UPI', label: 'Instant UPI QR', badge: 'Fastest' },
                    { id: 'GPay', label: 'Google Pay', badge: '1-Click' },
                    { id: 'PhonePe', label: 'PhonePe', badge: 'Popular' },
                  ] as const
                ).map((pm) => (
                  <button
                    type="button"
                    key={pm.id}
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`p-2.5 rounded-2xl border text-center transition ${
                      paymentMethod === pm.id
                        ? 'border-2 border-moss bg-champagne/60 dark:bg-brunswick-800 text-brunswick dark:text-champagne font-black shadow-xs ring-1 ring-moss/30'
                        : 'border border-brunswick/15 dark:border-champagne/15 bg-white dark:bg-brunswick-900/40 text-paynes dark:text-champagne/70 hover:border-moss/40'
                    }`}
                  >
                    <span className="text-xs font-bold block">{pm.label}</span>
                    <span className="text-[9px] text-moss font-bold block mt-0.5">
                      {pm.badge}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Submit Action Button */}
            <div className="pt-3">
              <button
                type="submit"
                disabled={isProcessing}
                className="w-full py-4 px-6 rounded-full bg-brunswick hover:bg-brunswick-800 text-champagne dark:bg-champagne dark:text-brunswick dark:hover:bg-champagne/90 font-black text-sm sm:text-base transition-all duration-200 shadow-xl flex items-center justify-center gap-2 group active:scale-95 disabled:opacity-60"
              >
                {isProcessing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-champagne/30 border-t-champagne dark:border-brunswick/30 dark:border-t-brunswick rounded-full animate-spin" />
                    <span>Processing ₹{currentDeposit} Deposit & Locking {currentOption.hours} Hours...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 text-moss fill-current" />
                    <span>Pay ₹{currentDeposit} Token & Lock {currentOption.hours} {currentOption.hours === 1 ? 'Hour' : 'Hours'} Pass</span>
                  </>
                )}
              </button>
              <p className="text-[11px] text-paynes dark:text-champagne/60 text-center mt-2.5 flex items-center justify-center gap-1.5 font-medium">
                <Lock className="w-3.5 h-3.5 text-moss shrink-0" />
                <span>100% Slot Lock Guarantee • Instant 6-character digital pass generated</span>
              </p>
            </div>
          </form>

        </div>

      </div>
    </div>
  );
};
