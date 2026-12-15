'use client';

import React from 'react';
import { useTurf } from '@/context/TurfContext';
import { SportType, FilterState } from '@/types/turf';
import { getTodayDateString, getTomorrowDateString } from '@/data/mockTurfs';
import { Search, MapPin, Calendar, Clock, SlidersHorizontal } from 'lucide-react';

export const QuickFilterBar: React.FC = () => {
  const { filterState, setFilterState } = useTurf();
  const today = getTodayDateString();
  const tomorrow = getTomorrowDateString();

  const sportsList: Array<{ id: 'all' | SportType; label: string }> = [
    { id: 'all', label: 'All Sports' },
    { id: 'football', label: 'Football' },
    { id: 'box_cricket', label: 'Box Cricket' },
    { id: 'padel_tennis', label: 'Padel / Tennis' },
    { id: 'pickleball', label: 'Pickleball' },
  ];

  const localities = [
    'All Areas',
    'Govind Nagar',
    'Dwarka',
    'Panchavati',
    'Amrutdham Rd',
    'Konark Nagar',
    'Pathardi Phata',
    'Nashik Road',
    'Mahiravni',
    'Pakhal Road',
  ];

  const timeBuckets: Array<{
    id: 'all' | 'morning' | 'afternoon' | 'evening' | 'latenight';
    label: string;
    sublabel: string;
  }> = [
    { id: 'all', label: 'All Times', sublabel: '24 Hours' },
    { id: 'morning', label: 'Morning', sublabel: '6 AM - 11 AM' },
    { id: 'afternoon', label: 'Afternoon', sublabel: '12 PM - 4 PM' },
    { id: 'evening', label: 'Evening Lights', sublabel: '5 PM - 9 PM' },
    { id: 'latenight', label: 'Late Night', sublabel: '10 PM - 1 AM' },
  ];

  return (
    <div className="w-full bg-champagne/25 dark:bg-brunswick-900/40 rounded-[28px] border border-brunswick/15 dark:border-champagne/15 p-4 sm:p-6 shadow-subtle space-y-5 transition-colors">
      
      {/* Top Row: Search Input & Sport Pill Filter */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        
        {/* Search Bar */}
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-paynes" />
          <input
            type="text"
            value={filterState.searchQuery}
            onChange={(e) => setFilterState((prev) => ({ ...prev, searchQuery: e.target.value }))}
            placeholder="Search by turf name, locality, or features (e.g. FIFA turf, floodlights)..."
            className="w-full pl-11 pr-4 py-2.5 rounded-full bg-white/90 dark:bg-brunswick-950/90 border border-brunswick/15 dark:border-champagne/15 text-sm text-brunswick dark:text-champagne placeholder-paynes/60 focus:outline-none focus:ring-2 focus:ring-moss/40 focus:border-moss transition"
          />
          {filterState.searchQuery && (
            <button
              onClick={() => setFilterState((prev) => ({ ...prev, searchQuery: '' }))}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-paynes hover:text-brunswick dark:hover:text-champagne"
            >
              Clear
            </button>
          )}
        </div>

        {/* Sport Selection Pills (Connected Capsule Tabs) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
          {sportsList.map((s) => (
            <button
              key={s.id}
              onClick={() => setFilterState((prev) => ({ ...prev, sport: s.id }))}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 ${
                filterState.sport === s.id
                  ? 'bg-brunswick text-champagne shadow-xs dark:bg-champagne dark:text-brunswick font-bold'
                  : 'border border-brunswick/15 dark:border-champagne/15 bg-white/70 dark:bg-brunswick-800/60 text-brunswick dark:text-champagne hover:bg-white dark:hover:bg-brunswick-800'
              }`}
            >
              <span>{s.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Bottom Filter Controls: Locality, Date, and Time Slots Bucket */}
      <div className="pt-4 border-t border-brunswick/15 dark:border-champagne/15 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 items-center">
        
        {/* Locality Selector */}
        <div className="relative">
          <label
            htmlFor="filter-locality"
            className="text-[11px] font-semibold uppercase tracking-wider text-paynes dark:text-champagne/70 mb-1 flex items-center gap-1"
          >
            <MapPin className="w-3 h-3 text-moss" />
            <span>Locality / Area</span>
          </label>
          <select
            id="filter-locality"
            value={filterState.locality === 'all' ? 'All Areas' : filterState.locality}
            onChange={(e) =>
              setFilterState((prev) => ({
                ...prev,
                locality: e.target.value === 'All Areas' ? 'all' : e.target.value,
              }))
            }
            className="w-full px-3.5 py-2 rounded-xl bg-white/90 dark:bg-brunswick-950/90 border border-brunswick/15 dark:border-champagne/15 text-xs sm:text-sm font-medium text-brunswick dark:text-champagne focus:outline-none focus:ring-1 focus:ring-moss cursor-pointer"
          >
            {localities.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>

        {/* Date Selector (Today / Tomorrow) */}
        <div>
          <label className="text-[11px] font-semibold uppercase tracking-wider text-paynes dark:text-champagne/70 mb-1 flex items-center gap-1">
            <Calendar className="w-3 h-3 text-moss" />
            <span>Match Date</span>
          </label>
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white/90 dark:bg-brunswick-950/90 border border-brunswick/15 dark:border-champagne/15">
            <button
              onClick={() => setFilterState((prev) => ({ ...prev, date: today }))}
              className={`flex-1 py-1 px-2 rounded-lg text-xs font-semibold transition ${
                filterState.date === today
                  ? 'bg-brunswick text-champagne dark:bg-champagne dark:text-brunswick shadow-xs font-bold'
                  : 'text-paynes hover:text-brunswick dark:text-champagne/70'
              }`}
            >
              Today
            </button>
            <button
              onClick={() => setFilterState((prev) => ({ ...prev, date: tomorrow }))}
              className={`flex-1 py-1 px-2 rounded-lg text-xs font-semibold transition ${
                filterState.date === tomorrow
                  ? 'bg-brunswick text-champagne dark:bg-champagne dark:text-brunswick shadow-xs font-bold'
                  : 'text-paynes hover:text-brunswick dark:text-champagne/70'
              }`}
            >
              Tomorrow
            </button>
          </div>
        </div>

        {/* Time Bucket Selector */}
        <div>
          <label
            htmlFor="filter-time-window"
            className="text-[11px] font-semibold uppercase tracking-wider text-paynes dark:text-champagne/70 mb-1 flex items-center gap-1"
          >
            <Clock className="w-3 h-3 text-moss" />
            <span>Time Window</span>
          </label>
          <select
            id="filter-time-window"
            value={filterState.timeBucket}
            onChange={(e) =>
              setFilterState((prev) => ({
                ...prev,
                timeBucket: e.target.value as FilterState['timeBucket'],
              }))
            }
            className="w-full px-3.5 py-2 rounded-xl bg-white/90 dark:bg-brunswick-950/90 border border-brunswick/15 dark:border-champagne/15 text-xs sm:text-sm font-medium text-brunswick dark:text-champagne focus:outline-none focus:ring-1 focus:ring-moss cursor-pointer"
          >
            {timeBuckets.map((tb) => (
              <option key={tb.id} value={tb.id}>
                {tb.label} ({tb.sublabel})
              </option>
            ))}
          </select>
        </div>

        {/* Sort Order Selector */}
        <div>
          <label
            htmlFor="filter-sort-by"
            className="text-[11px] font-semibold uppercase tracking-wider text-paynes dark:text-champagne/70 mb-1 flex items-center gap-1"
          >
            <SlidersHorizontal className="w-3 h-3 text-moss" />
            <span>Sort By</span>
          </label>
          <select
            id="filter-sort-by"
            value={filterState.sortBy}
            onChange={(e) =>
              setFilterState((prev) => ({
                ...prev,
                sortBy: e.target.value as FilterState['sortBy'],
              }))
            }
            className="w-full px-3.5 py-2 rounded-xl bg-white/90 dark:bg-brunswick-950/90 border border-brunswick/15 dark:border-champagne/15 text-xs sm:text-sm font-medium text-brunswick dark:text-champagne focus:outline-none focus:ring-1 focus:ring-moss cursor-pointer"
          >
            <option value="recommended">Recommended & Prime Turfs</option>
            <option value="price_low">Lowest Hourly Price</option>
            <option value="price_high">Highest Hourly Price</option>
            <option value="rating">Top Rated (4.8+ ★)</option>
          </select>
        </div>

      </div>

    </div>
  );
};
