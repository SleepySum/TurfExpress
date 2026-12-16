'use client';

import React, { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useTurf } from '@/context/TurfContext';
import { TimeSlot } from '@/types/turf';
import {
  X,
  Ticket,
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Hourglass,
} from 'lucide-react';

function getConfirmationCountdown(slot: TimeSlot | undefined, nowMs: number): string {
  if (!slot) return 'Confirm 90m before kickoff';
  const [y, m, d] = slot.date.split('-').map(Number);
  const [hh, mm] = slot.startTime.split(':').map(Number);
  const startMs = new Date(y, (m || 1) - 1, d || 1, hh || 0, mm || 0, 0, 0).getTime();
  const deadlineMs = startMs - 90 * 60 * 1000;
  const diffMs = deadlineMs - nowMs;

  if (diffMs <= 0) {
    return 'Deadline reached — Confirm now before auto-release!';
  }
  const totalMins = Math.floor(diffMs / 60000);
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  return hrs > 0
    ? `Confirm within ${hrs}h ${mins}m (90m pre-kickoff rule)`
    : `Confirm within ${mins}m (90m pre-kickoff rule)`;
}

export const MyBookingsDrawer: React.FC = () => {
  const { data: session } = useSession();
  const signedInEmail = session?.user?.email?.trim().toLowerCase() || '';
  const {
    isMyBookingsOpen,
    setIsMyBookingsOpen,
    bookings,
    slots,
    openPassModal,
    confirmAttendance,
    cancelBooking,
  } = useTurf();

  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!isMyBookingsOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMyBookingsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    const immediateTimer = setTimeout(() => setNowMs(Date.now()), 0);
    const interval = setInterval(() => setNowMs(Date.now()), 30000);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      clearTimeout(immediateTimer);
      clearInterval(interval);
    };
  }, [isMyBookingsOpen, setIsMyBookingsOpen]);

  if (!isMyBookingsOpen) return null;

  const slotMap = new Map(slots.map((s) => [s.id, s]));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="My Booking Passes"
      className="fixed inset-0 z-50 flex justify-end bg-brunswick-950/80 backdrop-blur-sm animate-fadeIn"
    >
      <div className="w-full max-w-md bg-cream dark:bg-brunswick-950 h-full shadow-2xl flex flex-col justify-between border-l border-brunswick/15 dark:border-champagne/15">
        
        {/* Drawer Header */}
        <div className="p-6 border-b border-brunswick/10 dark:border-champagne/10 bg-champagne/30 dark:bg-brunswick-900/60 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-champagne text-brunswick dark:bg-champagne/20 dark:text-champagne flex items-center justify-center">
              <Ticket className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-brunswick dark:text-champagne">
                My Booking Passes
              </h3>
              <p className="text-xs text-paynes dark:text-champagne/60">
                {bookings.length} passes saved on this device
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsMyBookingsOpen(false)}
            className="w-8 h-8 rounded-full bg-champagne/50 hover:bg-champagne dark:bg-brunswick-800 dark:hover:bg-brunswick-700 text-brunswick dark:text-champagne flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* List of Passes */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {bookings.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-champagne/40 dark:bg-brunswick-900 flex items-center justify-center mx-auto text-paynes dark:text-champagne/50">
                <Ticket className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-brunswick dark:text-champagne">
                No Active Passes Yet
              </h4>
              <p className="text-xs text-paynes dark:text-champagne/60 max-w-xs mx-auto">
                Hold your first court for ₹0 upfront and settle the full fee at the venue reception.
              </p>
            </div>
          ) : (
            bookings.map((booking) => {
              const isCheckedIn = booking.status === 'checked_in';
              const isConfirmed = booking.status === 'confirmed';
              const isSoftHold = booking.status === 'soft_hold';
              const isPendingApproval = booking.status === 'pending_approval';
              const isNoShow = booking.status === 'no_show';
              const isCancelled = booking.status === 'cancelled';
              const canCancel = isSoftHold || isConfirmed || isPendingApproval;
              const matchesSignedInAccount =
                Boolean(signedInEmail) &&
                booking.playerEmail.trim().toLowerCase() === signedInEmail;
              const matchedSlot = slotMap.get(booking.slotId);
              const countdownText = isSoftHold ? getConfirmationCountdown(matchedSlot, nowMs) : '';

              return (
                <div
                  key={booking.id}
                  onClick={() => {
                    setIsMyBookingsOpen(false);
                    openPassModal(booking);
                  }}
                  className={`p-4 rounded-2xl transition cursor-pointer space-y-3 group shadow-xs ${
                    matchesSignedInAccount
                      ? 'border-2 border-moss bg-moss/5 dark:bg-brunswick-900/90 ring-2 ring-moss/20'
                      : 'border border-brunswick/15 dark:border-champagne/15 bg-white dark:bg-brunswick-900/60 hover:border-moss'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-brunswick text-champagne dark:bg-champagne dark:text-brunswick">
                          {booking.tokenId}
                        </span>
                        {matchesSignedInAccount && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-moss text-white">
                            Your Account
                          </span>
                        )}
                      </div>
                      <h4 className="font-bold text-sm text-brunswick dark:text-champagne mt-1.5 group-hover:text-moss transition">
                        {booking.turfName}
                      </h4>
                      <p className="text-xs text-paynes dark:text-champagne/70 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-moss" />
                        <span>{booking.turfLocality}</span>
                      </p>
                    </div>

                    {isCheckedIn ? (
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-moss/20 text-moss-800 dark:bg-moss/30 dark:text-moss-300 flex items-center gap-1 border border-moss/30 shrink-0">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Checked-In</span>
                      </span>
                    ) : isConfirmed ? (
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 flex items-center gap-1 border border-emerald-400/30 shrink-0">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Confirmed</span>
                      </span>
                    ) : isSoftHold ? (
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-400/40 shrink-0">
                        Soft Hold
                      </span>
                    ) : isPendingApproval ? (
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 flex items-center gap-1 border border-sky-400/40 shrink-0">
                        <Hourglass className="w-3 h-3" />
                        <span>Pending Approval</span>
                      </span>
                    ) : isNoShow ? (
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 flex items-center gap-1 border border-rose-400/40 shrink-0">
                        <AlertTriangle className="w-3 h-3" />
                        <span>No-Show Strike</span>
                      </span>
                    ) : isCancelled ? (
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center gap-1 border border-slate-300/40 shrink-0">
                        <XCircle className="w-3 h-3" />
                        <span>Cancelled</span>
                      </span>
                    ) : null}
                  </div>

                  {isSoftHold && (
                    <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300/60 dark:border-amber-700/50 text-[11px] text-amber-900 dark:text-amber-200 flex items-center gap-1.5 font-semibold">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                      <span>{countdownText}</span>
                    </div>
                  )}

                  {isPendingApproval && booking.flaggedReason && (
                    <div className="p-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-300/60 dark:border-sky-700/50 text-[11px] text-sky-900 dark:text-sky-200 font-medium">
                      {booking.flaggedReason}
                    </div>
                  )}

                  <div className="flex items-center justify-between text-xs pt-2 border-t border-brunswick/10 dark:border-champagne/10">
                    <div className="flex items-center gap-3 text-paynes dark:text-champagne/70">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-moss" />
                        <span>{booking.date}</span>
                      </span>
                      <span className="flex items-center gap-1 font-semibold text-brunswick dark:text-champagne">
                        <Clock className="w-3 h-3 text-moss" />
                        <span>{booking.timeSlotDisplay.split('-')[0]?.trim()}</span>
                      </span>
                    </div>

                    <span className="font-bold text-brunswick dark:text-champagne">
                      {isCheckedIn ? '₹0 Due' : `₹${booking.balanceDue} at venue`}
                    </span>
                  </div>

                  {(isSoftHold || canCancel) && (
                    <div
                      className="flex flex-wrap items-center gap-2 pt-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {isSoftHold && (
                        <button
                          type="button"
                          onClick={() => confirmAttendance(booking.id)}
                          className="flex-1 py-2 px-3 rounded-full bg-moss hover:bg-moss/90 text-white text-xs font-extrabold transition shadow-xs"
                        >
                          Confirm I&apos;m Coming
                        </button>
                      )}
                      {canCancel && (
                        <button
                          type="button"
                          onClick={() => cancelBooking(booking.id)}
                          className="py-2 px-3.5 rounded-full border border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-bold transition"
                        >
                          Cancel Pass
                        </button>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-end text-[11px] font-semibold text-moss group-hover:translate-x-1 transition-transform">
                    <span>View Pass & QR Code →</span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Drawer Footer */}
        <div className="p-5 border-t border-brunswick/10 dark:border-champagne/10 bg-champagne/20 dark:bg-brunswick-900/40">
          <p className="text-[11px] text-paynes dark:text-champagne/60 text-center">
            Cancel anytime before kickoff with zero penalty strikes. Unconfirmed holds auto-release 90m prior.
          </p>
        </div>

      </div>
    </div>
  );
};
