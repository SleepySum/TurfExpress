'use client';

import React, { useState } from 'react';
import { Turf, TimeSlot, SportType } from '@/types/turf';
import { useTurf } from '@/context/TurfContext';
import { Star, MapPin, Zap, Shield, ArrowUpRight, Clock, Info, CheckCircle2, Lock } from 'lucide-react';

interface TurfCardProps {
  turf: Turf;
  slots: TimeSlot[];
}

export const TurfCard: React.FC<TurfCardProps> = ({ turf, slots }) => {
  const { openBookingModal, filterState } = useTurf();
  const [selectedSport, setSelectedSport] = useState<SportType>(
    filterState.sport !== 'all' && turf.sports.includes(filterState.sport)
      ? filterState.sport
      : turf.sports[0]
  );

  // Filter slots for this turf, active date, active sport, and active time bucket
  const filteredSlots = slots.filter((s) => {
    if (s.turfId !== turf.id) return false;
    if (s.date !== filterState.date) return false;
    if (s.sport !== selectedSport) return false;
    if (filterState.timeBucket !== 'all' && s.timeCategory !== filterState.timeBucket) return false;
    return true;
  });

  const availableCount = filteredSlots.filter((s) => s.status === 'available').length;

  return (
    <div className="rounded-[32px] bg-white dark:bg-brunswick-950/90 border border-brunswick/15 dark:border-champagne/15 overflow-hidden shadow-subtle hover:shadow-float transition-all duration-300 flex flex-col justify-between group">
      
      {/* Top Media & Information Container */}
      <div>
        {/* Turf Photo & Floating Badges */}
        <div className="relative h-56 sm:h-64 w-full overflow-hidden bg-slate-950">
          <img
            src={turf.heroImage}
            alt={turf.name}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src =
                'https://images.unsplash.com/photo-1551958219-acbc608c6377?auto=format&fit=crop&w=900&q=80';
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

          {/* Top Left Locality & Distance Pill */}
          <div className="absolute top-4 left-4 flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-brunswick/85 text-champagne backdrop-blur-md border border-champagne/20 text-xs font-semibold flex items-center gap-1.5 shadow-xs">
              <MapPin className="w-3 h-3 text-buff" />
              <span>{turf.locality}</span>
              {turf.distanceKm && (
                <>
                  <span className="text-champagne/60">•</span>
                  <span className="text-champagne/90">{turf.distanceKm} km</span>
                </>
              )}
            </span>
          </div>

          {/* Top Right Rating Pill (Champagne & Brunswick Accent) */}
          <div className="absolute top-4 right-4">
            <span className="px-3 py-1 rounded-full bg-champagne text-brunswick font-black text-xs flex items-center gap-1 shadow-sm border border-brunswick/10">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              <span>{turf.rating}</span>
              <span className="text-brunswick/70 font-normal">({turf.reviewsCount})</span>
            </span>
          </div>

          {/* Bottom Photo Overlay: Turf Name & Surface specs */}
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-moss text-white shadow-xs">
                {turf.surfaceType.includes('FIFA') ? 'FIFA Certified' : 'Pro Synthetic Grass'}
              </span>
              <span className="text-xs text-slate-200">
                Open until {turf.operatingHours.split('-')[1]?.trim() || '02:00 AM'}
              </span>
            </div>
            <h3 className="text-xl font-bold tracking-tight text-white leading-snug">
              {turf.name}
            </h3>
            <p className="text-xs text-slate-300 line-clamp-1 mt-0.5 font-light">
              {turf.tagline}
            </p>
          </div>
        </div>

        {/* Details & Transparent Deposit Price Callout */}
        <div className="p-5 sm:p-6 space-y-5">
          
          {/* Price Breakdown Banner (Golf Club Aesthetic: Warm Champagne & Brunswick) */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-champagne/50 dark:bg-brunswick-900/60 border border-brunswick/15 dark:border-champagne/20 flex items-center justify-between shadow-xs">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-paynes dark:text-champagne/70 block mb-0.5">
                Total Court Fee
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-black text-brunswick dark:text-champagne">
                  ₹{turf.baseHourlyPrice}
                </span>
                <span className="text-xs font-normal text-paynes dark:text-champagne/60">/ hr</span>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-moss dark:text-moss-400 block mb-0.5">
                Pay Online to Lock
              </span>
              <span className="text-base sm:text-lg font-black text-brunswick dark:text-champagne block">
                ₹{turf.tokenDepositPrice} Token
              </span>
              <span className="text-[10px] text-paynes dark:text-champagne/60 block">
                Pay ₹{turf.baseHourlyPrice - turf.tokenDepositPrice} balance at venue
              </span>
            </div>
          </div>

          {/* Sport Selector Pills if Multi-Sport Turf */}
          {turf.sports.length > 1 && (
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-paynes dark:text-champagne/60 uppercase tracking-wider">
                Select Sport:
              </span>
              <div className="flex items-center gap-2">
                {turf.sports.map((sp) => (
                  <button
                    key={sp}
                    onClick={() => setSelectedSport(sp)}
                    className={`px-3 py-1 rounded-xl text-xs font-semibold transition ${
                      selectedSport === sp
                        ? 'bg-brunswick text-champagne dark:bg-champagne dark:text-brunswick shadow-xs'
                        : 'border border-brunswick/15 dark:border-champagne/15 bg-white/70 dark:bg-brunswick-800/60 text-brunswick dark:text-champagne hover:bg-white dark:hover:bg-brunswick-800'
                    }`}
                  >
                    {sp === 'football' && 'Football'}
                    {sp === 'box_cricket' && 'Box Cricket'}
                    {sp === 'padel_tennis' && 'Padel / Tennis'}
                    {sp === 'pickleball' && 'Pickleball'}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Live Remaining Slots Grid */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-brunswick dark:text-champagne flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-moss" />
                <span>Live Remaining Slots</span>
              </span>
              <span className="text-xs">
                {availableCount > 0 ? (
                  <span className="text-moss-700 dark:text-moss-300 font-bold">
                    {availableCount} available
                  </span>
                ) : (
                  <span className="text-rose-500 font-medium">Sold out in window</span>
                )}
              </span>
            </div>

            {/* Time Slot Pills */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {filteredSlots.length === 0 ? (
                <div className="col-span-3 py-4 text-center text-xs text-paynes dark:text-champagne/60">
                  No slots match your selected time window.
                </div>
              ) : (
                filteredSlots.slice(0, 6).map((slot) => {
                  const isAvailable = slot.status === 'available';
                  const isBookedToken = slot.status === 'booked_token';
                  const isBlockedOffline = slot.status === 'booked_offline';

                  return (
                    <button
                      key={slot.id}
                      disabled={!isAvailable}
                      onClick={() => isAvailable && openBookingModal(slot)}
                      className={`relative p-2.5 rounded-xl border text-left transition-all duration-200 flex flex-col justify-between ${
                        isAvailable
                          ? 'border-brunswick/15 dark:border-champagne/15 bg-champagne/15 dark:bg-brunswick-900/50 hover:border-moss hover:bg-champagne/35 dark:hover:bg-brunswick-800/80 text-brunswick dark:text-champagne cursor-pointer hover:shadow-xs active:scale-95'
                          : isBlockedOffline
                          ? 'border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-800/40 text-slate-400 dark:text-slate-500 cursor-not-allowed opacity-75'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-800/40 text-slate-400 dark:text-slate-500 cursor-not-allowed opacity-60'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="text-[11px] font-bold tracking-tight text-brunswick dark:text-champagne">
                          {slot.startTime} - {slot.endTime}
                        </span>
                        {isAvailable ? (
                          <span className="w-2 h-2 rounded-full bg-moss animate-pulse" />
                        ) : (
                          <Lock className="w-3 h-3 text-slate-400 shrink-0" />
                        )}
                      </div>

                      <div className="mt-1.5 pt-1.5 border-t border-brunswick/10 dark:border-champagne/15 flex items-center justify-between text-[10px]">
                        {isAvailable ? (
                          <>
                            <span className="text-moss-700 dark:text-moss-400 font-bold">
                              ₹{slot.tokenDeposit} Lock
                            </span>
                            <span className="text-paynes dark:text-champagne/60">
                              ₹{slot.balanceDue} due
                            </span>
                          </>
                        ) : isBlockedOffline ? (
                          <span className="text-slate-400 italic">Offline Booked</span>
                        ) : (
                          <span className="text-slate-400 line-through">Booked</span>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
            
            {filteredSlots.length > 6 && (
              <p className="text-[11px] text-paynes dark:text-champagne/60 text-center pt-1">
                + {filteredSlots.length - 6} more slots available for this turf
              </p>
            )}
          </div>

          {/* Turf Key Amenities Badges */}
          <div className="pt-2 flex flex-wrap gap-1.5">
            {turf.amenities.slice(0, 4).map((amenity, i) => (
              <span
                key={i}
                className="px-2.5 py-1 rounded-full text-[11px] font-medium border border-brunswick/15 dark:border-champagne/15 bg-champagne/30 dark:bg-brunswick-900/60 text-brunswick dark:text-champagne"
              >
                {amenity.label}
              </span>
            ))}
          </div>

        </div>
      </div>

      {/* Card Footer: Address & Quick Action */}
      <div className="p-4 sm:p-5 bg-slate-50/70 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
        <span className="text-slate-500 dark:text-slate-400 line-clamp-1 pr-2">
          {turf.address}
        </span>

        {availableCount > 0 ? (
          <button
            onClick={() => {
              const firstAvailable = filteredSlots.find((s) => s.status === 'available');
              if (firstAvailable) openBookingModal(firstAvailable);
            }}
            className="inline-flex items-center gap-1 font-semibold text-turf dark:text-emerald-400 hover:text-turf-700 dark:hover:text-emerald-300 whitespace-nowrap shrink-0 group"
          >
            <span>Lock Slot</span>
            <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        ) : (
          <span className="text-slate-400 italic shrink-0">Sold Out</span>
        )}
      </div>

    </div>
  );
};
