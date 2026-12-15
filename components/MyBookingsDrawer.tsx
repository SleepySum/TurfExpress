'use client';

import React, { useEffect } from 'react';
import { useTurf } from '@/context/TurfContext';
import { X, Ticket, Calendar, Clock, MapPin, CheckCircle2 } from 'lucide-react';

export const MyBookingsDrawer: React.FC = () => {
  const { isMyBookingsOpen, setIsMyBookingsOpen, bookings, openPassModal } = useTurf();

  useEffect(() => {
    if (!isMyBookingsOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMyBookingsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMyBookingsOpen, setIsMyBookingsOpen]);

  if (!isMyBookingsOpen) return null;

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
                Lock your first court with a ₹150 pre-booking deposit to generate your digital boarding pass.
              </p>
            </div>
          ) : (
            bookings.map((booking) => {
              const isCheckedIn = booking.status === 'checked_in';

              return (
                <div
                  key={booking.id}
                  onClick={() => {
                    setIsMyBookingsOpen(false);
                    openPassModal(booking);
                  }}
                  className="p-4 rounded-2xl border border-brunswick/15 dark:border-champagne/15 bg-white dark:bg-brunswick-900/60 hover:border-moss transition cursor-pointer space-y-3 group shadow-xs"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-brunswick text-champagne dark:bg-champagne dark:text-brunswick">
                        {booking.tokenId}
                      </span>
                      <h4 className="font-bold text-sm text-brunswick dark:text-champagne mt-1.5 group-hover:text-moss transition">
                        {booking.turfName}
                      </h4>
                      <p className="text-xs text-paynes dark:text-champagne/70 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-moss" />
                        <span>{booking.turfLocality}</span>
                      </p>
                    </div>

                    {isCheckedIn ? (
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-moss/20 text-moss-800 dark:bg-moss/30 dark:text-moss-300 flex items-center gap-1 border border-moss/30">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Checked-In</span>
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-champagne/60 dark:bg-brunswick-950 text-brunswick dark:text-champagne border border-brunswick/20 dark:border-champagne/20">
                        Active Token
                      </span>
                    )}
                  </div>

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
                      {isCheckedIn ? '₹0 Due' : `₹${booking.balanceDue} due`}
                    </span>
                  </div>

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
            Present your 6-character token or QR code at venue reception to check in.
          </p>
        </div>

      </div>
    </div>
  );
};
