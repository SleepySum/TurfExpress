'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTurf } from '@/context/TurfContext';
import QRCode from 'qrcode';
import {
  X,
  CheckCircle2,
  Copy,
  Check,
  Share2,
  Download,
  Calendar,
  Clock,
  MapPin,
  ShieldCheck,
  QrCode,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

export const DigitalPassModal: React.FC = () => {
  const pathname = usePathname();
  const isOnOwnerPortal = pathname?.startsWith('/owner-portal') ?? false;
  const {
    selectedBookingForPass,
    closePassModal,
    checkInBooking,
    confirmAttendance,
    cancelBooking,
  } = useTurf();
  const [qrState, setQrState] = useState<{ tokenId: string; url: string } | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [shareFeedback, setShareFeedback] = useState<string>('');

  useEffect(() => {
    if (!selectedBookingForPass) return;

    let cancelled = false;
    // Compact bounded QR payload so long names/notes never overflow QR capacity
    const qrPayload = JSON.stringify({
      token: selectedBookingForPass.tokenId,
      player: selectedBookingForPass.playerName.slice(0, 40),
      turfId: selectedBookingForPass.turfId,
      slot: selectedBookingForPass.timeSlotDisplay.slice(0, 48),
      date: selectedBookingForPass.date,
      due: selectedBookingForPass.balanceDue,
    });

    QRCode.toDataURL(qrPayload, {
      width: 240,
      margin: 1.5,
      color: {
        dark: '#0F172A',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (!cancelled) {
          setQrState({ tokenId: selectedBookingForPass.tokenId, url });
        }
      })
      .catch(() => {
        if (!cancelled) setQrState(null);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedBookingForPass]);

  useEffect(() => {
    if (!selectedBookingForPass) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closePassModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedBookingForPass, closePassModal]);

  if (!selectedBookingForPass) return null;

  const qrDataUrl = qrState?.tokenId === selectedBookingForPass.tokenId ? qrState.url : '';
  const isCheckedIn = selectedBookingForPass.status === 'checked_in';
  const isConfirmed = selectedBookingForPass.status === 'confirmed';
  const isSoftHold = selectedBookingForPass.status === 'soft_hold';
  const isPendingApproval = selectedBookingForPass.status === 'pending_approval';
  const isNoShow = selectedBookingForPass.status === 'no_show';
  const isCancelled = selectedBookingForPass.status === 'cancelled';
  const isCheckInEligible = isSoftHold || isConfirmed;

  const copyToken = async () => {
    try {
      await navigator.clipboard.writeText(selectedBookingForPass.tokenId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setShareFeedback('Copy blocked by browser permissions. Please copy the token manually.');
      setTimeout(() => setShareFeedback(''), 3000);
    }
  };

  const handleShare = async () => {
    const shareText = `TurfSync Booking Pass!\nTurf: ${selectedBookingForPass.turfName}\nDate: ${selectedBookingForPass.date} (${selectedBookingForPass.timeSlotDisplay})\nToken: ${selectedBookingForPass.tokenId}\nBalance at venue: ₹${selectedBookingForPass.balanceDue}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'TurfSync Gate Pass', text: shareText });
      } else {
        await navigator.clipboard.writeText(shareText);
        setShareFeedback('Pass details copied to clipboard for WhatsApp sharing!');
        setTimeout(() => setShareFeedback(''), 3000);
      }
    } catch {
      setShareFeedback('Unable to copy/share automatically in this browser.');
      setTimeout(() => setShareFeedback(''), 3000);
    }
  };

  const handleSimulateCheckIn = () => {
    checkInBooking(selectedBookingForPass.tokenId);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Digital Boarding Pass"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brunswick-950/80 backdrop-blur-md animate-fadeIn print:static print:bg-white print:p-0"
    >
      <div className="relative w-full max-w-md rounded-[32px] bg-cream dark:bg-brunswick-950 border border-brunswick/15 dark:border-champagne/15 shadow-modal overflow-hidden max-h-[94vh] flex flex-col print:shadow-none print:border-none print:max-h-none">
        
        {/* Top Dismiss Bar */}
        <div className="p-4 sm:p-5 flex items-center justify-between border-b border-brunswick/10 dark:border-champagne/10 bg-champagne/30 dark:bg-brunswick-900/60">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-moss" />
            <span className="text-xs font-bold text-brunswick dark:text-champagne uppercase tracking-wider">
              Digital Boarding Pass
            </span>
          </div>
          <button
            onClick={closePassModal}
            className="w-8 h-8 rounded-full bg-champagne/50 hover:bg-champagne dark:bg-brunswick-800 dark:hover:bg-brunswick-700 text-brunswick dark:text-champagne flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Boarding Pass Container */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
          
          {/* Ticket Body */}
          <div className="ticket-perforated rounded-3xl border border-brunswick/15 dark:border-champagne/15 bg-white dark:bg-brunswick-900/60 p-6 shadow-float space-y-5">
            
            {/* Top Ticket Header: Brand & Status Badge */}
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-paynes dark:text-champagne/60 block">
                  HORIZON TURFS • CITY PASS
                </span>
                <h3 className="text-xl font-black text-brunswick dark:text-champagne tracking-tight mt-0.5">
                  {selectedBookingForPass.turfName}
                </h3>
                <p className="text-xs text-paynes dark:text-champagne/70 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3 text-moss" />
                  <span>{selectedBookingForPass.turfLocality}</span>
                </p>
              </div>

              {/* Status Badge */}
              <div className="text-right shrink-0">
                {isCheckedIn ? (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-moss/20 text-moss-800 dark:bg-moss/30 dark:text-moss-300 text-xs font-bold border border-moss/30 shadow-xs">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>CHECKED-IN</span>
                  </span>
                ) : isConfirmed ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-extrabold border border-emerald-400/40 shadow-xs">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>CONFIRMED</span>
                  </span>
                ) : isSoftHold ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-xs font-extrabold border border-amber-400/40 shadow-xs">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                    <span>SOFT HOLD</span>
                  </span>
                ) : isPendingApproval ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 text-xs font-extrabold border border-sky-400/40 shadow-xs">
                    <span>PENDING APPROVAL</span>
                  </span>
                ) : isNoShow ? (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-xs font-bold border border-rose-400/40">
                    <span>NO-SHOW STRIKE</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold">
                    <span>CANCELLED</span>
                  </span>
                )}
              </div>
            </div>

            {/* Unique 6-Character Booking Token ID (Large Monospace Card) */}
            <div className="p-4 rounded-2xl bg-brunswick text-champagne dark:bg-brunswick-950 border border-brunswick-800 dark:border-champagne/20 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-semibold text-champagne/60 uppercase tracking-widest block">
                  Verification Token ID
                </span>
                <span className="text-2xl sm:text-3xl font-mono font-black tracking-wider text-champagne block">
                  {selectedBookingForPass.tokenId}
                </span>
                <span className="text-[10px] text-champagne/60">
                  Show this code or QR at reception
                </span>
              </div>

              <button
                onClick={copyToken}
                className="px-3 py-2 rounded-xl bg-champagne/15 hover:bg-champagne/25 text-champagne text-xs font-bold flex items-center gap-1.5 transition active:scale-95"
              >
                {copied ? <Check className="w-4 h-4 text-moss" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            {/* Perforated Divider Line */}
            <div className="relative py-2">
              <div className="border-t-2 border-dashed border-brunswick/15 dark:border-champagne/15 w-full" />
            </div>

            {/* Match Information Matrix */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[10px] text-paynes dark:text-champagne/60 uppercase tracking-wider block">Player Name</span>
                <span className="font-bold text-brunswick dark:text-champagne text-sm">
                  {selectedBookingForPass.playerName}
                </span>
                <span className="text-[11px] text-paynes dark:text-champagne/70 block">
                  {selectedBookingForPass.playerPhone}
                </span>
              </div>

              <div>
                <span className="text-[10px] text-paynes dark:text-champagne/60 uppercase tracking-wider block">Sport & Pitch</span>
                <span className="font-bold text-brunswick dark:text-champagne capitalize text-sm">
                  {selectedBookingForPass.sport.replace('_', ' ')}
                </span>
                <span className="text-[11px] text-paynes dark:text-champagne/70 block">
                  {selectedBookingForPass.courtName}
                </span>
              </div>

              <div>
                <span className="text-[10px] text-paynes dark:text-champagne/60 uppercase tracking-wider block">Match Date</span>
                <span className="font-bold text-brunswick dark:text-champagne flex items-center gap-1 mt-0.5">
                  <Calendar className="w-3.5 h-3.5 text-moss" />
                  <span>{selectedBookingForPass.date}</span>
                </span>
              </div>

              <div>
                <span className="text-[10px] text-paynes dark:text-champagne/60 uppercase tracking-wider block">Time Slot</span>
                <span className="font-bold text-brunswick dark:text-champagne flex items-center gap-1 mt-0.5">
                  <Clock className="w-3.5 h-3.5 text-moss" />
                  <span>{selectedBookingForPass.timeSlotDisplay}</span>
                </span>
              </div>
            </div>

            {/* QR Code and Venue Balance Callout */}
            <div className="p-4 rounded-2xl bg-champagne/25 dark:bg-brunswick-950/70 border border-brunswick/15 dark:border-champagne/15 flex flex-col sm:flex-row items-center gap-4">
              
              {/* Dynamic QR Code Canvas/Image */}
              <div className="p-2 bg-white rounded-xl shadow-xs border border-brunswick/10 shrink-0">
                {qrDataUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={qrDataUrl} alt="Booking QR Code" className="w-24 h-24 object-contain" />
                ) : (
                  <div className="w-24 h-24 bg-champagne/20 flex items-center justify-center">
                    <QrCode className="w-8 h-8 text-paynes dark:text-champagne/50 animate-pulse" />
                  </div>
                )}
              </div>

              {/* Financial Settlement Breakdown */}
              <div className="space-y-1.5 text-center sm:text-left">
                <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-moss/20 text-moss-800 dark:bg-moss/30 dark:text-moss-300 text-[10px] font-bold">
                  <span>₹0 Due Online • Pay at Venue</span>
                </div>
                
                <div>
                  <span className="text-[11px] font-semibold text-paynes dark:text-champagne/60 uppercase tracking-wider block">
                    Full Fee Due at Turf:
                  </span>
                  <span className="text-2xl font-black text-brunswick dark:text-champagne">
                    {isCheckedIn ? (
                      <span className="text-moss line-through">
                        ₹{selectedBookingForPass.balanceDue} (Paid)
                      </span>
                    ) : (
                      `₹${selectedBookingForPass.balanceDue}`
                    )}
                  </span>
                </div>
                <p className="text-[10px] text-paynes dark:text-champagne/70">
                  {isCheckedIn
                    ? 'Fully settled and verified at the turf gate.'
                    : isPendingApproval
                    ? 'Awaiting Turf Owner Approval — hold activates once verified.'
                    : isSoftHold
                    ? 'Confirm attendance 90 mins prior in My Passes, or standby gets promoted.'
                    : isNoShow || isCancelled
                    ? 'This reservation is closed and no longer active.'
                    : 'Attendance confirmed! Pay Cash or UPI directly to the turf manager upon arrival.'}
                </p>
              </div>

            </div>

          </div>

          {/* Action Buttons */}
          <div className="space-y-2.5 print:hidden">
            {shareFeedback && (
              <p className="text-[11px] font-semibold text-center text-moss dark:text-moss-300 bg-champagne/40 dark:bg-brunswick-900 rounded-xl py-2 px-3">
                {shareFeedback}
              </p>
            )}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="py-2.5 px-4 rounded-full border border-brunswick/15 dark:border-champagne/15 bg-champagne/20 hover:bg-champagne/40 dark:bg-brunswick-800 dark:hover:bg-brunswick-750 font-semibold text-xs text-brunswick dark:text-champagne transition flex items-center justify-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save Pass</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="py-2.5 px-4 rounded-full border border-brunswick/15 dark:border-champagne/15 bg-champagne/20 hover:bg-champagne/40 dark:bg-brunswick-800 dark:hover:bg-brunswick-750 font-semibold text-xs text-brunswick dark:text-champagne transition flex items-center justify-center gap-1.5"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share Details</span>
              </button>
            </div>

            {isSoftHold && (
              <button
                type="button"
                onClick={() => confirmAttendance(selectedBookingForPass.id)}
                className="w-full py-2.5 px-4 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition flex items-center justify-center gap-1.5 shadow-md active:scale-95"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirm I&apos;m Coming (Lock Against 90-Min Auto-Release)</span>
              </button>
            )}

            {(isSoftHold || isConfirmed || isPendingApproval) && (
              <button
                type="button"
                onClick={() => cancelBooking(selectedBookingForPass.id)}
                className="w-full py-2 px-4 rounded-full border border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-bold text-xs transition"
              >
                Cancel Pass (Release Slot Without Penalty)
              </button>
            )}

            {/* Test Simulation Button: Jump to Owner View or Simulate Gate Check-In */}
            {isCheckInEligible ? (
              <button
                type="button"
                onClick={handleSimulateCheckIn}
                className="w-full py-2.5 px-4 rounded-full bg-moss hover:bg-moss-600 text-white font-bold text-xs transition flex items-center justify-center gap-1.5 shadow-md active:scale-95"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Simulate Venue Check-In (Marks Regular + Collects ₹{selectedBookingForPass.balanceDue})</span>
              </button>
            ) : isOnOwnerPortal ? (
              <button
                type="button"
                onClick={closePassModal}
                className="w-full py-2.5 px-4 rounded-full bg-brunswick text-champagne hover:bg-brunswick-800 dark:bg-champagne dark:text-brunswick dark:hover:bg-champagne/90 font-bold text-xs transition flex items-center justify-center gap-1.5 shadow-md active:scale-95"
              >
                <span>Done &amp; Return to Partner Dashboard</span>
              </button>
            ) : (
              <Link
                href="/owner-portal"
                onClick={closePassModal}
                className="w-full py-2.5 px-4 rounded-full bg-brunswick text-champagne hover:bg-brunswick-800 dark:bg-champagne dark:text-brunswick dark:hover:bg-champagne/90 font-bold text-xs transition flex items-center justify-center gap-1.5 shadow-md active:scale-95"
              >
                <span>View in Turf Owner Portal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
