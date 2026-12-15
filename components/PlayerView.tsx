'use client';

import React from 'react';
import { useTurf } from '@/context/TurfContext';
import { QuickFilterBar } from '@/components/QuickFilterBar';
import { TurfCard } from '@/components/TurfCard';
import { MapPin } from 'lucide-react';

export const PlayerView: React.FC = () => {
  const { turfs, slots, filterState, setFilterState, isHydrated } = useTurf();

  // Filter turfs based on filterState
  const filteredTurfs = turfs.filter((turf) => {
    // Locality filter (fuzzy match on locality, address, or zone)
    if (filterState.locality !== 'all') {
      const target = filterState.locality.toLowerCase();
      const matchLocality = turf.locality.toLowerCase().includes(target);
      const matchAddress = turf.address.toLowerCase().includes(target);
      const matchZone = turf.zone ? turf.zone.toLowerCase().includes(target) : false;
      if (!matchLocality && !matchAddress && !matchZone) {
        return false;
      }
    }

    // Sport filter
    if (filterState.sport !== 'all' && !turf.sports.includes(filterState.sport)) {
      return false;
    }

    // Search query filter (turf name, address, pitch types, amenities)
    if (filterState.searchQuery.trim()) {
      const q = filterState.searchQuery.toLowerCase();
      const matchName = turf.name.toLowerCase().includes(q);
      const matchLocality = turf.locality.toLowerCase().includes(q);
      const matchAddress = turf.address.toLowerCase().includes(q);
      const matchTagline = turf.tagline.toLowerCase().includes(q);
      const matchAmenities = turf.amenities.some((a) => a.label.toLowerCase().includes(q));
      if (!matchName && !matchLocality && !matchAddress && !matchTagline && !matchAmenities) {
        return false;
      }
    }

    return true;
  });

  // Sort turfs
  const sortedTurfs = [...filteredTurfs].sort((a, b) => {
    if (filterState.sortBy === 'price_low') {
      return a.baseHourlyPrice - b.baseHourlyPrice;
    }
    if (filterState.sortBy === 'price_high') {
      return b.baseHourlyPrice - a.baseHourlyPrice;
    }
    if (filterState.sortBy === 'rating') {
      return b.rating - a.rating;
    }
    return (a.distanceKm || 0) - (b.distanceKm || 0); // Recommended: nearest first
  });

  // Total available slots matching active filters (including locality & searchQuery)
  const filteredTurfIds = new Set(sortedTurfs.map((t) => t.id));
  const totalSlotsMatching = slots.filter((s) => {
    if (!filteredTurfIds.has(s.turfId)) return false;
    if (s.date !== filterState.date) return false;
    if (s.status !== 'available') return false;
    if (filterState.sport !== 'all' && s.sport !== filterState.sport) return false;
    if (filterState.timeBucket !== 'all' && s.timeCategory !== filterState.timeBucket) return false;
    return true;
  }).length;

  return (
    <div id="booking-engine" className="space-y-8 animate-fadeIn">
      
      {/* Interactive Quick-Filter Bar */}
      <QuickFilterBar />

      {/* Grid Header & Live Status */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-moss animate-pulse" />
            <h2 className="text-xl sm:text-2xl font-black text-brunswick dark:text-champagne tracking-tight">
              Live Remaining Slots in Nashik
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-paynes dark:text-champagne/70 mt-0.5">
            Showing {sortedTurfs.length} verified arenas •{' '}
            {isHydrated ? `${totalSlotsMatching} remaining slots available for booking` : 'Syncing live slots...'}
          </p>
        </div>

        {/* Live Filter Summary Badge */}
        <div className="flex items-center gap-2 text-xs">
          <span className="px-3 py-1 rounded-full border border-brunswick/15 dark:border-champagne/15 bg-champagne/40 dark:bg-brunswick-900/60 text-brunswick dark:text-champagne font-semibold">
            Date: <strong>{filterState.date}</strong>
          </span>
          {filterState.sport !== 'all' && (
            <span className="px-3 py-1 rounded-full bg-moss text-white font-bold capitalize shadow-xs">
              {filterState.sport.replace('_', ' ')}
            </span>
          )}
        </div>
      </div>

      {/* Turf Grid */}
      {sortedTurfs.length === 0 ? (
        <div className="py-20 text-center rounded-[32px] bg-champagne/25 dark:bg-brunswick-900/50 border border-brunswick/15 dark:border-champagne/15 space-y-4">
          <div className="w-14 h-14 rounded-full bg-champagne dark:bg-brunswick-800 flex items-center justify-center mx-auto text-brunswick dark:text-champagne">
            <MapPin className="w-6 h-6 text-moss" />
          </div>
          <h3 className="text-lg font-black text-brunswick dark:text-champagne">
            No City Turfs Found Matching Your Filters
          </h3>
          <p className="text-xs text-paynes dark:text-champagne/70 max-w-sm mx-auto">
            Try switching to &ldquo;All Sports&rdquo; or &ldquo;All Areas&rdquo; to explore other Nashik turfs.
          </p>
          <button
            onClick={() =>
              setFilterState({
                sport: 'all',
                locality: 'all',
                date: filterState.date,
                timeBucket: 'all',
                searchQuery: '',
                sortBy: 'recommended',
              })
            }
            className="px-6 py-2.5 rounded-full bg-brunswick text-champagne dark:bg-champagne dark:text-brunswick text-xs font-bold transition hover:bg-brunswick-800 dark:hover:bg-white shadow-sm"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {sortedTurfs.map((turf) => (
            <TurfCard key={turf.id} turf={turf} slots={slots} />
          ))}
        </div>
      )}

    </div>
  );
};
