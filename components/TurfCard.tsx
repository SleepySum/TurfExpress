'use client';

import React, { useState } from 'react';
import { Turf, TimeSlot, SportType } from '@/types/turf';
import { useTurf } from '@/context/TurfContext';
import { Star, MapPin, ArrowUpRight, Clock, Lock, Users, X, CheckCircle2, AlertCircle } from 'lucide-react';

interface TurfCardProps {
  turf: Turf;
  slots: TimeSlot[];
}

const BURST_VECTORS = [
  { dx: '-26px', dy: '-22px' },
  { dx: '0px', dy: '-30px' },
  { dx: '26px', dy: '-22px' },
  { dx: '-30px', dy: '0px' },
  { dx: '30px', dy: '0px' },
  { dx: '-22px', dy: '22px' },
  { dx: '0px', dy: '26px' },
  { dx: '22px', dy: '22px' },
];

function triggerEightBitBall(button: HTMLButtonElement, sport: SportType) {
  if (typeof document === 'undefined') return;

  const ballType = sport === 'box_cricket' ? 'cricket' : 'football';
  const rect = button.getBoundingClientRect();

  const fxContainer = document.createElement('div');
  fxContainer.className = 'pixel-fx-layer';
  fxContainer.style.left = `${rect.left + rect.width / 2}px`;
  fxContainer.style.top = `${rect.top + 6}px`;

  const ball = document.createElement('div');
  ball.className = `pixel-ball ${ballType}`;
  fxContainer.appendChild(ball);

  const sparkColors =
    ballType === 'football'
      ? ['#ffffff', '#8ce032', '#f5ebd6', '#111111']
      : ['#ff5959', '#f5ebd6', '#ffd166', '#d92b2b'];

  BURST_VECTORS.forEach((vec, idx) => {
    const spark = document.createElement('div');
    spark.className = 'pixel-spark';
    spark.style.setProperty('--dx', vec.dx);
    spark.style.setProperty('--dy', vec.dy);
    spark.style.backgroundColor = sparkColors[idx % sparkColors.length];
    fxContainer.appendChild(spark);
  });

  document.body.appendChild(fxContainer);

  window.setTimeout(() => {
    fxContainer.remove();
  }, 900);
}

const AmenityIcon: React.FC<{ label: string }> = ({ label }) => {
  const lower = label.toLowerCase();

  if (lower.includes('floodlight') || lower.includes('light')) {
    return (
      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 stroke-current fill-none" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1V17h6v-.2c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2z" />
      </svg>
    );
  }
  if (lower.includes('turf') || lower.includes('pitch')) {
    return (
      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 stroke-current fill-none" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <line x1="12" y1="5" x2="12" y2="19" />
        <circle cx="12" cy="12" r="2.5" />
      </svg>
    );
  }
  if (lower.includes('parking')) {
    return (
      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 stroke-current fill-none" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 17h14v-5l-2-5H7l-2 5v5z" />
        <circle cx="7.5" cy="17" r="1.5" />
        <circle cx="16.5" cy="17" r="1.5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 stroke-current fill-none" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3a14.5 14.5 0 0 0 0 18M3 12h18" />
    </svg>
  );
};

export const TurfCard: React.FC<TurfCardProps> = ({ turf, slots }) => {
  const { openBookingModal, joinSlotStandby, filterState, isHydrated } = useTurf();
  const [customSport, setCustomSport] = useState<{
    forFilter: string;
    sport: SportType;
  } | null>(null);
  const [showAllSlots, setShowAllSlots] = useState(false);
  const [standbySlot, setStandbySlot] = useState<TimeSlot | null>(null);
  const [standbyName, setStandbyName] = useState('');
  const [standbyPhone, setStandbyPhone] = useState('');
  const [standbyFeedback, setStandbyFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const selectedSport: SportType =
    customSport &&
    customSport.forFilter === filterState.sport &&
    turf.sports.includes(customSport.sport)
      ? customSport.sport
      : filterState.sport !== 'all' && turf.sports.includes(filterState.sport)
      ? filterState.sport
      : turf.sports[0];

  const handleSelectSport = (sport: SportType, buttonEl: HTMLButtonElement) => {
    setCustomSport({ forFilter: filterState.sport, sport });
    triggerEightBitBall(buttonEl, sport);
  };

  const operatingHoursDisplay = turf.operatingHours.toLowerCase().includes('24')
    ? 'Open 24 Hours'
    : `Open until ${turf.operatingHours.split(/[-–]/)[1]?.trim() || '11:30 PM'}`;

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
    <div className="rounded-[20px] sm:rounded-[24px] bg-white dark:bg-[#132119] border border-brunswick/15 dark:border-[#22352a] overflow-hidden shadow-subtle hover:shadow-float transition-all duration-300 flex flex-col justify-between group">
      
      {/* Top Media & Tile Content */}
      <div>
        {/* Turf Photo & Floating Badges */}
        <div className="relative h-52 sm:h-60 w-full overflow-hidden bg-brunswick-950">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={turf.heroImage}
            alt={turf.name}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src =
                'https://images.unsplash.com/photo-1551958219-acbc608c6377?auto=format&fit=crop&w=900&q=80';
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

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

          {/* Top Right Rating Pill */}
          <div className="absolute top-4 right-4">
            <span className="px-3 py-1 rounded-full bg-champagne text-brunswick font-black text-xs flex items-center gap-1 shadow-sm border border-brunswick/10">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              <span>{turf.rating}</span>
              <span className="text-brunswick/70 font-normal">({turf.reviewsCount})</span>
            </span>
          </div>

          {/* Bottom Photo Overlay */}
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-moss text-white shadow-xs">
                {turf.surfaceType.includes('FIFA') ? 'FIFA Certified' : 'Pro Synthetic Grass'}
              </span>
              <span className="text-xs text-slate-200">{operatingHoursDisplay}</span>
            </div>
            <h3 className="text-xl font-bold tracking-tight text-white leading-snug">
              {turf.name}
            </h3>
            <p className="text-xs text-slate-300 line-clamp-1 mt-0.5 font-light">
              {turf.tagline}
            </p>
          </div>
        </div>

        {/* Card Body: Two-Column Top Grid + Slots & Amenities */}
        <div className="p-6 sm:p-7 space-y-5">
          
          {/* Top Two-Column Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-[1.05fr_0.95fr] gap-6 sm:gap-7 pb-6 border-b border-brunswick/10 dark:border-white/[0.06]">
            
            {/* Left Column: Total Court Fee & Token Box */}
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-paynes dark:text-[#8c9e92] mb-2">
                Total Court Fee
              </div>
              <div className="flex items-baseline gap-1.5 mb-4">
                <span className="text-3xl sm:text-4xl font-bold tracking-tight text-brunswick dark:text-white">
                  ₹{turf.baseHourlyPrice}
                </span>
                <span className="text-sm sm:text-base text-paynes dark:text-[#8c9e92] font-normal">
                  / hr
                </span>
              </div>

              <div className="rounded-xl bg-champagne/45 dark:bg-[#293e1e] border border-brunswick/10 dark:border-transparent px-4 py-3.5">
                <div className="text-[11px] font-bold uppercase tracking-[0.05em] text-moss-700 dark:text-[#8ce032] mb-1">
                  Zero-Gateway Booking
                </div>
                <div className="text-xl font-bold text-brunswick dark:text-white leading-tight mb-0.5">
                  ₹0 Due Online
                </div>
                <div className="text-xs sm:text-[13px] text-paynes dark:text-[#9eb09a]">
                  Full ₹{turf.baseHourlyPrice} payable at venue
                </div>
              </div>
            </div>

            {/* Right Column: Sport Selector & Availability Status Badge */}
            <div className="sm:border-l sm:border-brunswick/10 dark:sm:border-white/[0.08] sm:pl-7 border-t sm:border-t-0 border-brunswick/10 dark:border-white/[0.08] pt-5 sm:pt-0 flex flex-col items-start">
              <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-paynes dark:text-[#8c9e92] mb-2.5">
                Select Sport
              </div>

              <div className="flex flex-wrap gap-2.5 mb-4">
                {turf.sports.map((sp) => {
                  const isActive = selectedSport === sp;
                  return (
                    <button
                      type="button"
                      key={sp}
                      onClick={(e) => handleSelectSport(sp, e.currentTarget)}
                      className={`relative inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-[13.5px] font-semibold transition-all duration-150 active:scale-95 select-none ${
                        isActive
                          ? 'bg-brunswick text-champagne border border-brunswick dark:bg-[#f5ebd6] dark:text-[#142119] dark:border-[#f5ebd6] shadow-xs'
                          : 'border border-brunswick/20 bg-white text-brunswick hover:bg-champagne/25 dark:border-[#2e4236] dark:bg-[#16261d] dark:text-[#e6ede8] dark:hover:bg-[#1d3126]'
                      }`}
                    >
                      {isActive && (
                        <span className="inline-flex w-4 h-4 rounded-full bg-champagne text-brunswick dark:bg-[#142119] dark:text-[#f5ebd6] items-center justify-center text-[10px] font-extrabold shrink-0">
                          ✓
                        </span>
                      )}
                      <span>
                        {sp === 'football' && 'Football'}
                        {sp === 'box_cricket' && 'Box Cricket'}
                        {sp === 'padel_tennis' && 'Padel / Tennis'}
                        {sp === 'pickleball' && 'Pickleball'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {!isHydrated || slots.length === 0 ? (
                <div className="inline-flex items-center gap-1.5 bg-champagne/40 text-paynes dark:bg-[#1a2c22] dark:text-[#8c9e92] text-xs font-medium px-3.5 py-1.5 rounded-lg">
                  <span>Syncing slots...</span>
                </div>
              ) : availableCount > 0 ? (
                <div className="inline-flex items-center gap-1.5 bg-moss/15 text-moss-800 dark:bg-[#23381c] dark:text-[#8ce032] text-xs font-semibold px-3.5 py-1.5 rounded-lg">
                  <span className="w-1.5 h-1.5 rounded-full bg-moss dark:bg-[#8ce032] animate-pulse" />
                  <span>{availableCount} available</span>
                </div>
              ) : filteredSlots.length === 0 ? (
                <div className="inline-block bg-champagne/40 text-paynes dark:bg-[#1a2c22] dark:text-[#8c9e92] text-xs font-medium px-3.5 py-1.5 rounded-lg">
                  No slots in window
                </div>
              ) : (
                <div className="inline-block bg-rose-100 text-rose-700 dark:bg-[#3b2321] dark:text-[#e06c65] text-xs font-medium px-3.5 py-1.5 rounded-lg">
                  Sold out in window
                </div>
              )}
            </div>
          </div>

          {/* Middle Section: Live Remaining Slots & Amenities */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-brunswick dark:text-white">
              <Clock className="w-4 h-4 text-paynes dark:text-[#8c9e92]" />
              <span>Live Remaining Slots</span>
            </div>

            {filteredSlots.length === 0 ? (
              <div className="text-xs sm:text-[13.5px] text-paynes dark:text-[#8c9e92] pb-1">
                No slots match your selected time window.
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(showAllSlots ? filteredSlots : filteredSlots.slice(0, 6)).map((slot) => {
                    const isAvailable = slot.status === 'available';
                    const isSoftHold = slot.status === 'soft_hold';
                    const isBlockedOffline = slot.status === 'booked_offline';
                    const standbyCount = slot.standbyQueue?.length || 0;

                    return (
                      <button
                        type="button"
                        key={slot.id}
                        disabled={!isAvailable && !isSoftHold}
                        onClick={() => {
                          if (isAvailable) {
                            openBookingModal(slot);
                          } else if (isSoftHold) {
                            setStandbySlot(slot);
                            setStandbyFeedback(null);
                          }
                        }}
                        className={`relative p-2.5 rounded-xl border text-left transition-all duration-200 flex flex-col justify-between ${
                          isAvailable
                            ? 'border-brunswick/15 dark:border-[#2e4236] bg-champagne/15 dark:bg-[#16261d] hover:border-moss dark:hover:border-[#8ce032]/60 hover:bg-champagne/35 dark:hover:bg-[#1d3126] text-brunswick dark:text-white cursor-pointer hover:shadow-xs active:scale-95'
                            : isSoftHold
                            ? 'border-amber-400/60 dark:border-amber-500/45 bg-amber-50/70 dark:bg-amber-950/35 hover:bg-amber-100/80 dark:hover:bg-amber-950/55 text-amber-950 dark:text-amber-100 cursor-pointer active:scale-95'
                            : isBlockedOffline
                            ? 'border-buff/30 dark:border-[#3b2e26] bg-buff/10 dark:bg-[#18211c] text-paynes dark:text-[#6f8277] cursor-not-allowed opacity-75'
                            : 'border-brunswick/10 dark:border-[#22352a] bg-champagne/10 dark:bg-[#111c16] text-paynes dark:text-[#6f8277] cursor-not-allowed opacity-60'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full gap-1">
                          <span className="text-[11px] font-bold tracking-tight text-brunswick dark:text-white">
                            {slot.startTime} - {slot.endTime}
                          </span>
                          {isAvailable ? (
                            <span className="w-2 h-2 rounded-full bg-moss dark:bg-[#8ce032] animate-pulse" />
                          ) : isSoftHold ? (
                            <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30">
                              Held
                            </span>
                          ) : (
                            <Lock className="w-3 h-3 text-paynes dark:text-[#6f8277] shrink-0" />
                          )}
                        </div>

                        <div className="mt-1.5 pt-1.5 border-t border-brunswick/10 dark:border-white/[0.07] flex items-center justify-between text-[10px]">
                          {isAvailable ? (
                            <>
                              <span className="text-moss-700 dark:text-[#8ce032] font-bold">
                                ₹0 Hold
                              </span>
                              <span className="text-paynes dark:text-[#9eb09a]">
                                ₹{slot.price} venue
                              </span>
                            </>
                          ) : isSoftHold ? (
                            <span className="font-bold text-amber-800 dark:text-amber-300 flex items-center justify-between w-full gap-1">
                              <span className="truncate">Join Free Standby</span>
                              {standbyCount > 0 && (
                                <span className="inline-flex items-center gap-0.5 shrink-0">
                                  <Users className="w-2.5 h-2.5" />
                                  {standbyCount}
                                </span>
                              )}
                            </span>
                          ) : isBlockedOffline ? (
                            <span className="italic opacity-80">Offline Booked</span>
                          ) : (
                            <span className="line-through opacity-80">Completed</span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Inline Standby Waitlist Form when clicking a Held (Unconfirmed) slot */}
                {standbySlot && (
                  <div className="p-3.5 rounded-2xl bg-amber-50/90 dark:bg-[#232114] border border-amber-400/50 dark:border-amber-500/40 space-y-2.5 animate-fadeIn">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-amber-800 dark:text-amber-300">
                          <Users className="w-3 h-3" />
                          Held (Unconfirmed) • {standbySlot.displayTime}
                        </span>
                        <p className="text-[11px] text-amber-900/80 dark:text-amber-100/80 mt-0.5">
                          Auto-releases 90 mins before kickoff if unconfirmed. Join free standby:
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label="Close standby form"
                        onClick={() => {
                          setStandbySlot(null);
                          setStandbyFeedback(null);
                        }}
                        className="p-1 rounded-full hover:bg-amber-200/60 dark:hover:bg-amber-900/50 text-amber-800 dark:text-amber-200"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Your Name"
                        maxLength={80}
                        value={standbyName}
                        onChange={(e) => setStandbyName(e.target.value)}
                        className="px-3 py-2 rounded-xl bg-white dark:bg-[#132119] border border-amber-400/40 dark:border-amber-500/30 text-xs font-semibold text-brunswick dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400/50"
                      />
                      <input
                        type="tel"
                        placeholder="10-digit mobile"
                        maxLength={14}
                        value={standbyPhone}
                        onChange={(e) => setStandbyPhone(e.target.value)}
                        className="px-3 py-2 rounded-xl bg-white dark:bg-[#132119] border border-amber-400/40 dark:border-amber-500/30 text-xs font-semibold text-brunswick dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400/50"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const res = joinSlotStandby(standbySlot.id, standbyName, standbyPhone);
                          setStandbyFeedback({
                            type: res.success ? 'success' : 'error',
                            text: res.message,
                          });
                          if (res.success) {
                            setStandbyName('');
                            setStandbyPhone('');
                          }
                        }}
                        className="px-4 py-2 rounded-full bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition shadow-xs"
                      >
                        Join Free Standby
                      </button>
                      <span className="text-[10px] font-semibold text-amber-800 dark:text-amber-300">
                        {(slots.find((s) => s.id === standbySlot.id)?.standbyQueue?.length) ??
                          (standbySlot.standbyQueue?.length || 0)}{' '}
                        in queue
                      </span>
                    </div>

                    {standbyFeedback && (
                      <div
                        className={`p-2 rounded-xl text-[11px] font-semibold flex items-center gap-1.5 ${
                          standbyFeedback.type === 'success'
                            ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200'
                            : 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200'
                        }`}
                      >
                        {standbyFeedback.type === 'success' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span>{standbyFeedback.text}</span>
                      </div>
                    )}
                  </div>
                )}

                {filteredSlots.length > 6 && (
                  <div className="text-center pt-0.5">
                    <button
                      type="button"
                      onClick={() => setShowAllSlots((prev) => !prev)}
                      className="text-[11px] font-bold text-moss dark:text-[#8ce032] hover:text-brunswick dark:hover:text-[#f5ebd6] transition underline underline-offset-4"
                    >
                      {showAllSlots
                        ? 'Show fewer slots'
                        : `+ ${filteredSlots.length - 6} more slots available for this turf`}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Amenities Row */}
            <div className="pt-1 flex flex-wrap gap-2">
              {turf.amenities.slice(0, 4).map((amenity, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-brunswick/15 dark:border-[#283b30] bg-champagne/25 dark:bg-white/[0.02] text-xs text-brunswick dark:text-[#d6e0d9]"
                >
                  <span className="text-paynes dark:text-[#8c9e92]">
                    <AmenityIcon label={amenity.label} />
                  </span>
                  <span>{amenity.label}</span>
                </span>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Card Footer */}
      <div className="px-6 sm:px-7 py-3.5 bg-champagne/25 dark:bg-[#172721] border-t border-brunswick/10 dark:border-white/[0.06] flex items-center justify-between gap-4 text-xs sm:text-[13px] text-paynes dark:text-[#96a89e]">
        <div className="flex items-center gap-2 min-w-0">
          <MapPin className="w-3.5 h-3.5 text-paynes dark:text-[#8c9e92] shrink-0" />
          <span className="truncate">{turf.address}</span>
        </div>

        {!isHydrated || slots.length === 0 ? (
          <span className="italic text-paynes/80 dark:text-[#889b91] whitespace-nowrap shrink-0">
            Syncing...
          </span>
        ) : availableCount > 0 ? (
          <button
            type="button"
            onClick={() => {
              const firstAvailable = filteredSlots.find((s) => s.status === 'available');
              if (firstAvailable) openBookingModal(firstAvailable);
            }}
            className="inline-flex items-center gap-1 font-bold text-brunswick dark:text-[#8ce032] hover:text-moss dark:hover:text-[#f5ebd6] whitespace-nowrap shrink-0 group transition-colors"
          >
            <span>Lock Slot</span>
            <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        ) : (
          <span className="italic text-paynes/80 dark:text-[#889b91] whitespace-nowrap shrink-0">
            {filteredSlots.length === 0 ? 'No Slots' : 'Sold Out'}
          </span>
        )}
      </div>

    </div>
  );
};
