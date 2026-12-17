'use client';

import React, { createContext, useContext, useState, useEffect, useMemo, useRef, useCallback, useSyncExternalStore } from 'react';
import {
  Turf,
  TimeSlot,
  Booking,
  FilterState,
  OwnerKPIs,
  PlayerTrustRecord,
} from '@/types/turf';
import {
  INITIAL_TURFS,
  generateInitialSlots,
  INITIAL_BOOKINGS,
  getTodayDateString,
} from '@/data/mockTurfs';
import {
  safeStorageGet,
  safeStorageSet,
  safeStorageRemove,
  sanitizeText,
  normalizePhone,
  validateAndSanitizeSlots,
  validateAndSanitizeBookings,
  validateAndSanitizeTrustRecords,
} from '@/lib/storageValidation';

interface TurfContextType {
  turfs: Turf[];
  slots: TimeSlot[];
  bookings: Booking[];
  playerTrust: Record<string, PlayerTrustRecord>;
  deviceId: string;
  selectedTurfForOwner: string;
  setSelectedTurfForOwner: (turfId: string) => void;

  // Owner Auth Gate
  isOwnerAuthenticated: boolean;
  isOwnerAuthChecking: boolean;
  authenticatedTurfId: string | null;
  ownerLogin: (params: {
    turfId: string;
    authCode: string;
    pin: string;
  }) => Promise<{ success: boolean; turfId?: string; error?: string }>;
  ownerLogout: () => Promise<void>;
  
  // Modals & Active Drawers
  selectedSlotForBooking: TimeSlot | null;
  openBookingModal: (slot: TimeSlot) => void;
  closeBookingModal: () => void;
  selectedBookingForPass: Booking | null;
  openPassModal: (booking: Booking) => void;
  closePassModal: () => void;
  isHowItWorksOpen: boolean;
  setIsHowItWorksOpen: (open: boolean) => void;
  isMyBookingsOpen: boolean;
  setIsMyBookingsOpen: (open: boolean) => void;

  // Anti-Abuse Helpers
  getPlayerTrust: (phone: string) => PlayerTrustRecord;
  hasActiveBookingForIdentity: (phone: string) => {
    blocked: boolean;
    reason?: string;
    existingBooking?: Booking;
  };
  getRecentTurfBookingsCount: (turfId: string) => number;

  // Actions
  createBooking: (params: {
    slotId: string;
    additionalSlotIds?: string[];
    durationHours?: number;
    playerName: string;
    playerPhone: string;
    playerEmail: string;
    teamSize?: number;
    specialNotes?: string;
    paymentMethod?: Booking['paymentMethod'];
  }) => Booking;
  confirmAttendance: (bookingId: string) => void;
  joinSlotStandby: (
    slotId: string,
    playerName: string,
    playerPhone: string
  ) => { success: boolean; message: string };
  approveBooking: (bookingId: string) => { success: boolean; message: string };
  rejectBooking: (bookingId: string) => { success: boolean; message: string };
  markNoShow: (bookingId: string) => { success: boolean; message: string };
  toggleSlotOfflineBlock: (slotId: string, reason?: string) => void;
  verifyToken: (tokenId: string) => Booking | null;
  checkInBooking: (tokenId: string) => { success: boolean; message: string; booking?: Booking };
  cancelBooking: (bookingId: string) => void;
  resetDemoData: () => void;

  // Filters & Theme
  filterState: FilterState;
  setFilterState: React.Dispatch<React.SetStateAction<FilterState>>;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  themeTransition: { targetTheme: 'light' | 'dark'; id: number } | null;
  isTransitioningTheme: boolean;
  themeFlashSignal: number;
  triggerThemeTransition: (targetTheme?: 'light' | 'dark') => void;
  commitThemeTransitionTarget: (targetTheme: 'light' | 'dark') => void;
  finishThemeTransition: () => void;

  // Computed
  isHydrated: boolean;
  ownerKPIs: OwnerKPIs;
  totalAvailableSlotsToday: number;
}

const TurfContext = createContext<TurfContextType | undefined>(undefined);

// Generate unique 6-char token like #TR-8492K without collisions
const generateTokenId = (existingTokens: Set<string>): string => {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  for (let attempt = 0; attempt < 25; attempt++) {
    let code = '';
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const bytes = new Uint32Array(5);
      crypto.getRandomValues(bytes);
      for (let i = 0; i < 5; i++) {
        code += chars.charAt(bytes[i] % chars.length);
      }
    } else {
      for (let i = 0; i < 5; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
      }
    }
    const candidate = `#TR-${code}`;
    if (!existingTokens.has(candidate)) {
      return candidate;
    }
  }
  return `#TR-${Date.now().toString(36).slice(-5).toUpperCase()}`;
};

const createDeviceId = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `dev-${crypto.randomUUID()}`;
  }
  return `dev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
};

const parseSlotStartDate = (dateStr: string, startTime: string): Date => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = startTime.split(':').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, hh || 0, mm || 0, 0, 0);
};

export const TurfProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [turfs] = useState<Turf[]>(INITIAL_TURFS);
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [playerTrust, setPlayerTrust] = useState<Record<string, PlayerTrustRecord>>({});
  const [deviceId, setDeviceId] = useState<string>('');
  const [selectedTurfForOwner, setSelectedTurfForOwner] = useState<string>('big-bounce-govind-nagar');

  // Owner Authentication Gate State
  const [isOwnerAuthenticated, setIsOwnerAuthenticated] = useState<boolean>(false);
  const [isOwnerAuthChecking, setIsOwnerAuthChecking] = useState<boolean>(true);
  const [authenticatedTurfId, setAuthenticatedTurfId] = useState<string | null>(null);

  // Modals
  const [selectedSlotForBooking, setSelectedSlotForBooking] = useState<TimeSlot | null>(null);
  const [selectedBookingForPass, setSelectedBookingForPass] = useState<Booking | null>(null);
  const [isHowItWorksOpen, setIsHowItWorksOpen] = useState<boolean>(false);
  const [isMyBookingsOpen, setIsMyBookingsOpen] = useState<boolean>(false);

  // Filters
  const [filterState, setFilterState] = useState<FilterState>({
    sport: 'all',
    locality: 'all',
    date: getTodayDateString(),
    timeBucket: 'all',
    searchQuery: '',
    sortBy: 'recommended',
  });

  // Dark/Light Theme
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [themeTransition, setThemeTransition] = useState<{
    targetTheme: 'light' | 'dark';
    id: number;
  } | null>(null);
  const [themeFlashSignal, setThemeFlashSignal] = useState<number>(0);
  const isTransitioningTheme = themeTransition !== null;
  const hasLoadedStorageRef = useRef<boolean>(false);
  const isHydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  // Initialize from LocalStorage or Defaults
  useEffect(() => {
    // Purge legacy keys containing old predefined mock passes/dates
    safeStorageRemove('turf_slots_v1');
    safeStorageRemove('turf_bookings_v1');
    safeStorageRemove('turf_slots_nashik_v3');
    safeStorageRemove('turf_bookings_nashik_v3');
    safeStorageRemove('turf_owner_auth_v1');

    const savedSlots = safeStorageGet('turf_slots_nashik_v4');
    const savedBookings = safeStorageGet('turf_bookings_nashik_v4');
    const savedTrust = safeStorageGet('turf_player_trust_v1');
    const savedDeviceId = safeStorageGet('turf_device_id_v1');
    const savedTheme = safeStorageGet('turf_theme_v1');

    let cancelled = false;

    // Hydrate local state asynchronously so effect doesn't trigger synchronous cascading renders
    Promise.resolve().then(() => {
      if (cancelled) return;
      const canonicalSlots = generateInitialSlots();
      const hydratedSlots = validateAndSanitizeSlots(savedSlots, canonicalSlots);
      const hydratedBookings = validateAndSanitizeBookings(
        savedBookings,
        INITIAL_TURFS,
        canonicalSlots,
        INITIAL_BOOKINGS
      );
      const hydratedTrust = validateAndSanitizeTrustRecords(savedTrust);
      const resolvedDeviceId =
        savedDeviceId && savedDeviceId.trim().length >= 8
          ? savedDeviceId.trim()
          : createDeviceId();

      if (!savedDeviceId) {
        safeStorageSet('turf_device_id_v1', resolvedDeviceId);
      }

      hasLoadedStorageRef.current = true;
      setSlots(hydratedSlots);
      setBookings(hydratedBookings);
      setPlayerTrust(hydratedTrust);
      setDeviceId(resolvedDeviceId);

      if (savedTheme === 'dark') {
        setTheme('dark');
        document.documentElement.classList.add('dark');
      } else {
        setTheme('light');
        document.documentElement.classList.remove('dark');
      }
    });

    // Verify HttpOnly session cookie with server
    fetch('/api/owner/auth', { method: 'GET', credentials: 'same-origin' })
      .then((res) => (res.ok ? res.json() : { authenticated: false, turfId: null }))
      .then((data: { authenticated?: boolean; turfId?: string | null }) => {
        if (!cancelled) {
          const isAuth = Boolean(data.authenticated);
          setIsOwnerAuthenticated(isAuth);
          setAuthenticatedTurfId(isAuth ? data.turfId || null : null);
          if (isAuth && data.turfId && data.turfId !== 'all') {
            setSelectedTurfForOwner(data.turfId);
          }
          setIsOwnerAuthChecking(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setIsOwnerAuthenticated(false);
          setAuthenticatedTurfId(null);
          setIsOwnerAuthChecking(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Save to LocalStorage only after storage hydration has completed
  useEffect(() => {
    if (hasLoadedStorageRef.current && slots.length > 0) {
      safeStorageSet('turf_slots_nashik_v4', JSON.stringify(slots));
    }
  }, [slots]);

  useEffect(() => {
    if (hasLoadedStorageRef.current) {
      safeStorageSet('turf_bookings_nashik_v4', JSON.stringify(bookings));
    }
  }, [bookings]);

  useEffect(() => {
    if (hasLoadedStorageRef.current) {
      safeStorageSet('turf_player_trust_v1', JSON.stringify(playerTrust));
    }
  }, [playerTrust]);

  // Owner Login via Server-Side HttpOnly Session Cookie (Auth Code + PIN)
  const ownerLogin = async (params: {
    turfId: string;
    authCode: string;
    pin: string;
  }): Promise<{ success: boolean; turfId?: string; error?: string }> => {
    try {
      const res = await fetch('/api/owner/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          turfId: params.turfId.trim(),
          authCode: params.authCode.trim().toUpperCase(),
          pin: params.pin.trim(),
        }),
      });
      const data = (await res.json()) as {
        authenticated?: boolean;
        turfId?: string;
        error?: string;
      };
      if (res.ok && data.authenticated) {
        const resolvedTurfId = data.turfId || params.turfId;
        setIsOwnerAuthenticated(true);
        setAuthenticatedTurfId(resolvedTurfId);
        if (resolvedTurfId === 'all') {
          setSelectedTurfForOwner(params.turfId || 'all');
        } else {
          setSelectedTurfForOwner(resolvedTurfId);
        }
        return { success: true, turfId: resolvedTurfId };
      }
      return {
        success: false,
        error: data.error || 'Access Denied: Invalid Owner Auth Code or Security PIN.',
      };
    } catch {
      return {
        success: false,
        error: 'Unable to reach authentication server. Please try again.',
      };
    }
  };

  const ownerLogout = async (): Promise<void> => {
    setIsOwnerAuthenticated(false);
    setAuthenticatedTurfId(null);
    try {
      await fetch('/api/owner/auth', { method: 'DELETE', credentials: 'same-origin' });
    } catch {
      // Ignore network errors during client state clear
    }
  };

  const commitThemeTransitionTarget = useCallback((targetTheme: 'light' | 'dark') => {
    safeStorageSet('turf_theme_v1', targetTheme);
    if (targetTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    setTheme(targetTheme);
  }, []);

  const finishThemeTransition = useCallback(() => {
    setThemeTransition(null);
    setThemeFlashSignal((s) => s + 1);
  }, []);

  const triggerThemeTransition = useCallback(
    (targetTheme?: 'light' | 'dark') => {
      if (themeTransition !== null) return;
      const next: 'light' | 'dark' = targetTheme ?? (theme === 'light' ? 'dark' : 'light');
      if (next === theme) return;

      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (reducedMotion) {
        commitThemeTransitionTarget(next);
        setThemeFlashSignal((s) => s + 1);
        return;
      }

      setThemeTransition({ targetTheme: next, id: Date.now() });
    },
    [theme, themeTransition, commitThemeTransitionTarget]
  );

  const toggleTheme = () => {
    triggerThemeTransition();
  };

  const openBookingModal = (slot: TimeSlot) => {
    setSelectedSlotForBooking(slot);
  };

  const closeBookingModal = () => {
    setSelectedSlotForBooking(null);
  };

  const openPassModal = (booking: Booking) => {
    setSelectedBookingForPass(booking);
  };

  const closePassModal = () => {
    setSelectedBookingForPass(null);
  };

  const getPlayerTrust = useCallback(
    (phone: string): PlayerTrustRecord => {
      const normalized = normalizePhone(phone);
      const existing = normalized ? playerTrust[normalized] : undefined;
      if (existing) {
        return existing;
      }
      return {
        phone: normalized,
        completedCheckIns: 0,
        noShowStrikes: 0,
        isBanned: false,
      };
    },
    [playerTrust]
  );

  const hasActiveBookingForIdentity = useCallback(
    (phone: string): { blocked: boolean; reason?: string; existingBooking?: Booking } => {
      const normalized = normalizePhone(phone);
      const activeStatuses = new Set<Booking['status']>(['pending_approval', 'soft_hold', 'confirmed']);

      const matchingPhoneBooking =
        normalized.length === 10
          ? bookings.find(
              (b) => activeStatuses.has(b.status) && normalizePhone(b.playerPhone) === normalized
            )
          : undefined;

      if (matchingPhoneBooking) {
        return {
          blocked: true,
          reason: `This mobile number already holds an active pass (${matchingPhoneBooking.tokenId}) at ${matchingPhoneBooking.turfName}. Confirm or cancel it first.`,
          existingBooking: matchingPhoneBooking,
        };
      }

      const matchingDeviceBooking = deviceId
        ? bookings.find((b) => activeStatuses.has(b.status) && b.deviceId === deviceId)
        : undefined;

      if (matchingDeviceBooking) {
        return {
          blocked: true,
          reason: `This device already holds an active pass (${matchingDeviceBooking.tokenId}) at ${matchingDeviceBooking.turfName}. Only 1 active pass per device is allowed.`,
          existingBooking: matchingDeviceBooking,
        };
      }

      return { blocked: false };
    },
    [bookings, deviceId]
  );

  const getRecentTurfBookingsCount = useCallback(
    (turfId: string): number => {
      const tenMinsAgo = Date.now() - 10 * 60 * 1000;
      return bookings.filter(
        (b) => b.turfId === turfId && new Date(b.createdAt).getTime() >= tenMinsAgo
      ).length;
    },
    [bookings]
  );

  // Shared helper: promote first standby player or free all slots for a booking
  const releaseSlotsOrPromoteStandby = useCallback(
    (
      booking: Booking,
      currentSlots: TimeSlot[],
      currentBookings: Booking[],
      currentTrust: Record<string, PlayerTrustRecord>
    ): {
      nextSlots: TimeSlot[];
      promotedBooking: Booking | null;
    } => {
      const primarySlot = currentSlots.find((s) => s.id === booking.slotId);
      const queue = primarySlot?.standbyQueue || [];

      // Find first non-banned standby candidate without another active pass
      let candidateIndex = -1;
      for (let i = 0; i < queue.length; i++) {
        const entry = queue[i];
        const candidateTrust = currentTrust[entry.phone];
        if (candidateTrust?.isBanned || (candidateTrust?.noShowStrikes ?? 0) >= 2) {
          continue;
        }
        const alreadyActive = currentBookings.some(
          (b) =>
            b.id !== booking.id &&
            (b.status === 'pending_approval' || b.status === 'soft_hold' || b.status === 'confirmed') &&
            normalizePhone(b.playerPhone) === entry.phone
        );
        if (!alreadyActive) {
          candidateIndex = i;
          break;
        }
      }

      if (primarySlot && candidateIndex >= 0) {
        const promoted = queue[candidateIndex];
        const remainingQueue = queue.slice(candidateIndex + 1);
        const existingTokens = new Set(currentBookings.map((b) => b.tokenId.toUpperCase()));
        const promotedTokenId = generateTokenId(existingTokens);
        const promotedId = `book-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const turf = turfs.find((t) => t.id === primarySlot.turfId);

        const slotStart = parseSlotStartDate(primarySlot.date, primarySlot.startTime);
        const minutesUntilStart = (slotStart.getTime() - Date.now()) / 60000;

        const promotedBooking: Booking = {
          id: promotedId,
          tokenId: promotedTokenId,
          turfId: primarySlot.turfId,
          turfName: turf?.name || booking.turfName,
          turfLocality: turf?.locality || booking.turfLocality,
          turfAddress: turf?.address || booking.turfAddress,
          courtName: primarySlot.courtName,
          sport: primarySlot.sport,
          date: primarySlot.date,
          slotId: primarySlot.id,
          durationHours: 1,
          timeSlotDisplay: primarySlot.displayTime,
          playerName: promoted.playerName,
          playerPhone: `+91 ${promoted.phone.slice(0, 5)} ${promoted.phone.slice(5)}`,
          playerEmail: `${promoted.playerName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'player'}@turfsync.in`,
          teamSize: 10,
          specialNotes: 'Auto-promoted from Free Standby Queue',
          totalAmount: primarySlot.price,
          depositPaid: 0,
          balanceDue: primarySlot.price,
          status: minutesUntilStart <= 90 ? 'confirmed' : 'soft_hold',
          confirmedAt: minutesUntilStart <= 90 ? new Date().toISOString() : undefined,
          createdAt: new Date().toISOString(),
          paymentMethod: 'Pay at Venue',
          paymentTxnId: 'STANDBY-PROMOTED',
        };

        const nextSlots = currentSlots.map((s) => {
          if (s.id === primarySlot.id) {
            return {
              ...s,
              status: 'soft_hold' as const,
              bookingId: promotedId,
              standbyQueue: remainingQueue.length > 0 ? remainingQueue : undefined,
            };
          }
          if (s.bookingId === booking.id) {
            return {
              ...s,
              status: 'available' as const,
              bookingId: undefined,
              standbyQueue: undefined,
            };
          }
          return s;
        });

        return { nextSlots, promotedBooking };
      }

      const nextSlots = currentSlots.map((s) =>
        s.bookingId === booking.id
          ? { ...s, status: 'available' as const, bookingId: undefined, standbyQueue: undefined }
          : s
      );
      return { nextSlots, promotedBooking: null };
    },
    [turfs]
  );

  // Create booking with 5-layer anti-abuse protection & zero-gateway Pay-at-Venue flow
  const createBooking = (params: {
    slotId: string;
    playerName: string;
    playerPhone: string;
    playerEmail: string;
    teamSize?: number;
    specialNotes?: string;
    paymentMethod?: Booking['paymentMethod'];
    additionalSlotIds?: string[];
    durationHours?: number;
  }): Booking => {
    const slot = slots.find((s) => s.id === params.slotId);
    if (!slot) throw new Error('Slot not found');
    if (slot.status !== 'available') {
      throw new Error('This time slot is no longer available. Please select another slot.');
    }

    const turf = turfs.find((t) => t.id === slot.turfId);
    if (!turf) throw new Error('Turf not found');

    const cleanName = sanitizeText(params.playerName, 80);
    if (!cleanName) throw new Error('Please enter a valid player name.');

    const normalizedPhone = normalizePhone(params.playerPhone);
    if (!/^\d{10}$/.test(normalizedPhone)) {
      throw new Error('Please enter a valid 10-digit mobile number.');
    }

    // Layer 1: No-Show Strike Ban (2+ strikes)
    const trust = getPlayerTrust(normalizedPhone);
    if (trust.isBanned || trust.noShowStrikes >= 2) {
      throw new Error(
        `Booking restricted: ${normalizedPhone} has ${trust.noShowStrikes} unconfirmed no-show strikes. Please book directly in person at ${turf.name}.`
      );
    }

    // Layer 2: 1 Active Pass per Phone & Device
    const identityCheck = hasActiveBookingForIdentity(normalizedPhone);
    if (identityCheck.blocked) {
      throw new Error(identityCheck.reason || 'Only 1 active booking pass is allowed per phone or device.');
    }

    // Deduplicate and validate consecutive adjacent slots on same turf/sport/date
    const uniqueExtraIds = Array.from(new Set(params.additionalSlotIds || []))
      .filter((id) => id !== slot.id)
      .slice(0, 3);

    const additionalSlots: TimeSlot[] = [];
    let prevSlot = slot;
    for (const extraId of uniqueExtraIds) {
      const candidate = slots.find((s) => s.id === extraId);
      if (
        !candidate ||
        candidate.status !== 'available' ||
        candidate.turfId !== slot.turfId ||
        candidate.sport !== slot.sport ||
        candidate.date !== slot.date ||
        candidate.startTime !== prevSlot.endTime
      ) {
        throw new Error('One or more selected consecutive hours are no longer available.');
      }
      additionalSlots.push(candidate);
      prevSlot = candidate;
    }

    const allSlots = [slot, ...additionalSlots];
    const allSlotIds = allSlots.map((s) => s.id);
    const durationCount = allSlots.length;

    // Layer 3: Unverified Rookie Caps (completedCheckIns === 0)
    const isRookie = trust.completedCheckIns === 0;
    if (isRookie && (durationCount > 1 || (params.durationHours ?? 1) > 1)) {
      throw new Error(
        'First-Time Players are limited to 1 hour per reservation. Complete 1 venue check-in to unlock multi-hour (2-4 hr) sessions.'
      );
    }

    const flaggedReasons: string[] = [];
    const touchesPrimeEvening = allSlots.some(
      (s) => s.startTime >= '18:00' && s.startTime <= '23:00'
    );
    if (isRookie && touchesPrimeEvening) {
      flaggedReasons.push('First-Time Player prime-hour request (6 PM – 11 PM)');
    }

    // Layer 4: Velocity Circuit Breaker (>= 3 bookings on this turf in last 10 mins)
    const recentTurfBookings = getRecentTurfBookingsCount(turf.id);
    if (recentTurfBookings >= 3) {
      flaggedReasons.push('High-demand surge guard (3+ bookings in 10 mins)');
    }

    const initialStatus: Booking['status'] =
      flaggedReasons.length > 0 ? 'pending_approval' : 'soft_hold';

    const cleanEmail = sanitizeText(params.playerEmail, 120);
    const cleanNotes = sanitizeText(params.specialNotes, 200);
    const clampedTeamSize =
      typeof params.teamSize === 'number' && Number.isFinite(params.teamSize)
        ? Math.min(30, Math.max(1, Math.round(params.teamSize)))
        : 10;

    const totalAmount = allSlots.reduce((sum, s) => sum + s.price, 0);
    const depositPaid = 0;
    const balanceDue = totalAmount;

    const startDisplay = slot.displayTime.split('-')[0]?.trim() || slot.startTime;
    const lastSlot = allSlots[allSlots.length - 1];
    const endDisplay = lastSlot.displayTime.split('-')[1]?.trim() || lastSlot.endTime;
    const timeSlotDisplay =
      durationCount > 1
        ? `${startDisplay} - ${endDisplay} (${durationCount} Hours Session)`
        : slot.displayTime;

    const newBookingId = `book-${Date.now()}`;
    const existingTokens = new Set(bookings.map((b) => b.tokenId.toUpperCase()));
    const tokenId = generateTokenId(existingTokens);

    const newBooking: Booking = {
      id: newBookingId,
      tokenId,
      turfId: turf.id,
      turfName: turf.name,
      turfLocality: turf.locality,
      turfAddress: turf.address,
      courtName: slot.courtName,
      sport: slot.sport,
      date: slot.date,
      slotId: slot.id,
      additionalSlotIds: uniqueExtraIds.length > 0 ? uniqueExtraIds : undefined,
      durationHours: durationCount,
      timeSlotDisplay,
      playerName: cleanName,
      playerPhone: `+91 ${normalizedPhone.slice(0, 5)} ${normalizedPhone.slice(5)}`,
      playerEmail: cleanEmail || `${cleanName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'player'}@turfsync.in`,
      teamSize: clampedTeamSize,
      specialNotes: cleanNotes || undefined,
      totalAmount,
      depositPaid,
      balanceDue,
      status: initialStatus,
      createdAt: new Date().toISOString(),
      deviceId: deviceId || undefined,
      flaggedReason: flaggedReasons.length > 0 ? flaggedReasons.join(' • ') : undefined,
      paymentMethod: params.paymentMethod || 'Pay at Venue',
      paymentTxnId: 'PAY-AT-VENUE',
    };

    // Update all booked slots status to soft_hold so no one else claims them
    setSlots((prevSlots) =>
      prevSlots.map((s) =>
        allSlotIds.includes(s.id)
          ? { ...s, status: 'soft_hold', bookingId: newBookingId }
          : s
      )
    );

    setBookings((prevBookings) => [newBooking, ...prevBookings]);
    setSelectedSlotForBooking(null);
    setSelectedBookingForPass(newBooking);

    return newBooking;
  };

  // Layer 5a: Player confirms attendance before 90-min auto-release deadline
  const confirmAttendance = (bookingId: string) => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target || target.status !== 'soft_hold') return;

    const updated: Booking = {
      ...target,
      status: 'confirmed',
      confirmedAt: new Date().toISOString(),
    };
    setBookings((prev) => prev.map((b) => (b.id === bookingId ? updated : b)));
    if (selectedBookingForPass?.id === bookingId) {
      setSelectedBookingForPass(updated);
    }
  };

  // Layer 5b: Free Standby Queue on any soft_hold slot
  const joinSlotStandby = (
    slotId: string,
    playerName: string,
    playerPhone: string
  ): { success: boolean; message: string } => {
    const slot = slots.find((s) => s.id === slotId);
    if (!slot || slot.status !== 'soft_hold') {
      return { success: false, message: 'Standby is only available on held (unconfirmed) slots.' };
    }

    const cleanName = sanitizeText(playerName, 80);
    if (!cleanName) {
      return { success: false, message: 'Please enter your name to join standby.' };
    }

    const normalized = normalizePhone(playerPhone);
    if (!/^\d{10}$/.test(normalized)) {
      return { success: false, message: 'Please enter a valid 10-digit mobile number.' };
    }

    const trust = getPlayerTrust(normalized);
    if (trust.isBanned || trust.noShowStrikes >= 2) {
      return {
        success: false,
        message: 'Standby unavailable: this phone number has 2+ no-show strikes.',
      };
    }

    const currentQueue = slot.standbyQueue || [];
    if (currentQueue.some((e) => e.phone === normalized)) {
      return { success: false, message: 'This mobile number is already on the standby waitlist for this slot.' };
    }

    const updatedQueue = [
      ...currentQueue,
      { playerName: cleanName, phone: normalized, joinedAt: new Date().toISOString() },
    ];

    setSlots((prev) =>
      prev.map((s) => (s.id === slotId ? { ...s, standbyQueue: updatedQueue } : s))
    );

    return {
      success: true,
      message: `Added #${updatedQueue.length} on standby for ${slot.displayTime}. If the holder fails to confirm 90 mins before kickoff, you'll be auto-promoted!`,
    };
  };

  // Owner approval for flagged pending_approval requests
  const approveBooking = (bookingId: string): { success: boolean; message: string } => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target) return { success: false, message: 'Booking not found.' };
    if (target.status !== 'pending_approval') {
      return { success: false, message: 'Booking is no longer awaiting approval.' };
    }

    const updated: Booking = { ...target, status: 'soft_hold' };
    setBookings((prev) => prev.map((b) => (b.id === bookingId ? updated : b)));
    if (selectedBookingForPass?.id === bookingId) {
      setSelectedBookingForPass(updated);
    }

    return {
      success: true,
      message: `Approved ${target.playerName}! Digital Pass ${target.tokenId} is now active.`,
    };
  };

  // Owner rejects flagged booking -> frees slot or promotes standby
  const rejectBooking = (bookingId: string): { success: boolean; message: string } => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target || target.status !== 'pending_approval') {
      return { success: false, message: 'Booking is not pending approval.' };
    }

    const { nextSlots, promotedBooking } = releaseSlotsOrPromoteStandby(
      target,
      slots,
      bookings,
      playerTrust
    );
    setSlots(nextSlots);
    setBookings((prev) => {
      const updated = prev.map((b) =>
        b.id === bookingId ? { ...b, status: 'cancelled' as const } : b
      );
      return promotedBooking ? [promotedBooking, ...updated] : updated;
    });

    return {
      success: true,
      message: promotedBooking
        ? `Rejected ${target.tokenId} and promoted standby player ${promotedBooking.playerName} (${promotedBooking.tokenId}).`
        : `Rejected ${target.tokenId} and reopened slot inventory.`,
    };
  };

  // Owner marks unconfirmed/ghost player as No-Show (+1 strike, bans at >= 2)
  const markNoShow = (bookingId: string): { success: boolean; message: string } => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target || target.status === 'checked_in' || target.status === 'cancelled' || target.status === 'no_show') {
      return { success: false, message: 'Cannot mark this booking as a no-show.' };
    }

    const phoneKey = normalizePhone(target.playerPhone);
    const prevRecord = getPlayerTrust(phoneKey);
    const nextStrikes = prevRecord.noShowStrikes + 1;
    const nextTrust: Record<string, PlayerTrustRecord> =
      phoneKey.length === 10
        ? {
            ...playerTrust,
            [phoneKey]: {
              phone: phoneKey,
              completedCheckIns: prevRecord.completedCheckIns,
              noShowStrikes: nextStrikes,
              isBanned: nextStrikes >= 2,
            },
          }
        : playerTrust;

    const { nextSlots, promotedBooking } = releaseSlotsOrPromoteStandby(
      target,
      slots,
      bookings,
      nextTrust
    );

    setPlayerTrust(nextTrust);
    setSlots(nextSlots);
    setBookings((prev) => {
      const updated = prev.map((b) =>
        b.id === bookingId ? { ...b, status: 'no_show' as const } : b
      );
      return promotedBooking ? [promotedBooking, ...updated] : updated;
    });

    if (selectedBookingForPass?.id === bookingId) {
      setSelectedBookingForPass({ ...target, status: 'no_show' });
    }

    return {
      success: true,
      message: promotedBooking
        ? `Marked ${target.tokenId} as No-Show (Strike #${nextStrikes}). Promoted ${promotedBooking.playerName} from standby!`
        : `Marked ${target.tokenId} as No-Show (Strike #${nextStrikes}${nextStrikes >= 2 ? ' — Account Banned' : ''}). Slot reopened.`,
    };
  };

  // Toggle offline block for turf owners
  const toggleSlotOfflineBlock = (slotId: string, reason = 'Booked Offline / Phone Reservation') => {
    setSlots((prevSlots) =>
      prevSlots.map((s) => {
        if (s.id !== slotId) return s;
        if (s.status === 'booked_offline') {
          return { ...s, status: 'available', blockedReason: undefined };
        } else if (s.status === 'available') {
          return { ...s, status: 'booked_offline', blockedReason: reason };
        }
        return s;
      })
    );
  };

  // Verify token
  const verifyToken = (inputToken: string): Booking | null => {
    const cleaned = inputToken.trim().toUpperCase();
    const found = bookings.find((b) => {
      const bTokenClean = b.tokenId.replace('#', '').toUpperCase();
      const inputClean = cleaned.replace('#', '').toUpperCase();
      return b.tokenId.toUpperCase() === cleaned || bTokenClean === inputClean;
    });
    return found || null;
  };

  // Check in booking, increment completedCheckIns, and collect full balance at venue
  const checkInBooking = (tokenId: string): { success: boolean; message: string; booking?: Booking } => {
    const booking = verifyToken(tokenId);
    if (!booking) {
      return { success: false, message: `Token "${tokenId}" not found in system.` };
    }
    if (booking.status === 'checked_in') {
      return {
        success: false,
        message: `Token ${booking.tokenId} was already checked in at ${new Date(booking.checkedInAt || '').toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`,
        booking,
      };
    }
    if (booking.status === 'cancelled') {
      return { success: false, message: `Token ${booking.tokenId} is cancelled.`, booking };
    }
    if (booking.status === 'no_show') {
      return { success: false, message: `Token ${booking.tokenId} expired as a No-Show.`, booking };
    }
    if (booking.status === 'pending_approval') {
      return {
        success: false,
        message: `Token ${booking.tokenId} is still Pending Owner Approval. Approve it in the Pending Approvals queue first.`,
        booking,
      };
    }

    const updatedBooking: Booking = {
      ...booking,
      status: 'checked_in',
      checkedInAt: new Date().toISOString(),
    };

    const phoneKey = normalizePhone(booking.playerPhone);
    if (phoneKey.length === 10) {
      setPlayerTrust((prev) => {
        const existing = prev[phoneKey] || {
          phone: phoneKey,
          completedCheckIns: 0,
          noShowStrikes: 0,
          isBanned: false,
        };
        return {
          ...prev,
          [phoneKey]: {
            ...existing,
            completedCheckIns: existing.completedCheckIns + 1,
          },
        };
      });
    }

    setBookings((prev) => prev.map((b) => (b.id === booking.id ? updatedBooking : b)));
    setSlots((prev) =>
      prev.map((s) =>
        s.bookingId === booking.id ? { ...s, status: 'completed', standbyQueue: undefined } : s
      )
    );

    if (selectedBookingForPass?.id === booking.id) {
      setSelectedBookingForPass(updatedBooking);
    }

    return {
      success: true,
      message: `Verified! Pass ${booking.tokenId} checked in. ₹${booking.balanceDue} court fee collected & Verified Regular status updated.`,
      booking: updatedBooking,
    };
  };

  // Player self-cancellation (zero strike penalty)
  const cancelBooking = (bookingId: string) => {
    const booking = bookings.find((b) => b.id === bookingId);
    if (
      !booking ||
      booking.status === 'checked_in' ||
      booking.status === 'cancelled' ||
      booking.status === 'no_show'
    ) {
      return;
    }

    const { nextSlots, promotedBooking } = releaseSlotsOrPromoteStandby(
      booking,
      slots,
      bookings,
      playerTrust
    );
    setSlots(nextSlots);
    setBookings((prev) => {
      const updated = prev.map((b) =>
        b.id === bookingId ? { ...b, status: 'cancelled' as const } : b
      );
      return promotedBooking ? [promotedBooking, ...updated] : updated;
    });

    if (selectedBookingForPass?.id === bookingId) {
      setSelectedBookingForPass({ ...booking, status: 'cancelled' });
    }
  };

  const resetDemoData = () => {
    safeStorageRemove('turf_slots_v1');
    safeStorageRemove('turf_bookings_v1');
    safeStorageRemove('turf_slots_nashik_v3');
    safeStorageRemove('turf_bookings_nashik_v3');
    safeStorageRemove('turf_slots_nashik_v4');
    safeStorageRemove('turf_bookings_nashik_v4');
    safeStorageRemove('turf_player_trust_v1');
    setSelectedSlotForBooking(null);
    setSelectedBookingForPass(null);
    setFilterState((prev) => ({ ...prev, date: getTodayDateString() }));
    setSlots(generateInitialSlots());
    setBookings(INITIAL_BOOKINGS);
    setPlayerTrust({});
  };

  // Layer 5c: Automatic 90-minute unconfirmed soft_hold sweep on mount + every 60 seconds
  const latestStateRef = useRef({ slots, bookings, playerTrust });
  useEffect(() => {
    latestStateRef.current = { slots, bookings, playerTrust };
  }, [slots, bookings, playerTrust]);

  const runAutoReleaseSweep = useCallback(() => {
    const { slots: curSlots, bookings: curBookings, playerTrust: curTrust } = latestStateRef.current;
    if (curSlots.length === 0 || curBookings.length === 0) return;

    const nowMs = Date.now();
    const slotMap = new Map(curSlots.map((s) => [s.id, s]));
    const expiredBookings = curBookings.filter((b) => {
      if (b.status !== 'soft_hold') return false;
      const slot = slotMap.get(b.slotId);
      if (!slot) return false;
      const slotStartMs = parseSlotStartDate(slot.date, slot.startTime).getTime();
      const createdAtMs = new Date(b.createdAt).getTime();
      const minutesUntilStart = (slotStartMs - nowMs) / 60000;
      // Trigger auto-release within 90 mins of kickoff (ignoring past-hour slots booked well after start for demo browsing)
      return minutesUntilStart <= 90 && slotStartMs >= createdAtMs - 90 * 60 * 1000;
    });

    if (expiredBookings.length === 0) return;

    let nextSlots = [...curSlots];
    let nextBookings = [...curBookings];
    const nextTrust: Record<string, PlayerTrustRecord> = { ...curTrust };

    for (const expired of expiredBookings) {
      const phoneKey = normalizePhone(expired.playerPhone);
      if (phoneKey.length === 10) {
        const rec = nextTrust[phoneKey] || {
          phone: phoneKey,
          completedCheckIns: 0,
          noShowStrikes: 0,
          isBanned: false,
        };
        const strikes = rec.noShowStrikes + 1;
        nextTrust[phoneKey] = {
          ...rec,
          noShowStrikes: strikes,
          isBanned: strikes >= 2,
        };
      }

      const promotedResult = releaseSlotsOrPromoteStandby(
        expired,
        nextSlots,
        nextBookings,
        nextTrust
      );
      nextSlots = promotedResult.nextSlots;
      nextBookings = nextBookings.map((b) =>
        b.id === expired.id ? { ...b, status: 'no_show' as const } : b
      );
      if (promotedResult.promotedBooking) {
        nextBookings = [promotedResult.promotedBooking, ...nextBookings];
      }
    }

    setSlots(nextSlots);
    setBookings(nextBookings);
    setPlayerTrust(nextTrust);
  }, [releaseSlotsOrPromoteStandby]);

  const didInitialSweepRef = useRef(false);
  useEffect(() => {
    if (!hasLoadedStorageRef.current || slots.length === 0) return;
    if (!didInitialSweepRef.current) {
      didInitialSweepRef.current = true;
      const timer = setTimeout(() => {
        runAutoReleaseSweep();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [slots.length, runAutoReleaseSweep]);

  useEffect(() => {
    const interval = setInterval(() => {
      runAutoReleaseSweep();
    }, 60000);
    return () => clearInterval(interval);
  }, [runAutoReleaseSweep]);

  // Calculate Owner KPIs for selected turf (or all turfs)
  const ownerKPIs = useMemo<OwnerKPIs>(() => {
    const today = getTodayDateString();
    const relevantSlots = slots.filter(
      (s) => s.date === today && (selectedTurfForOwner === 'all' || s.turfId === selectedTurfForOwner)
    );
    const relevantBookings = bookings.filter(
      (b) => b.date === today && (selectedTurfForOwner === 'all' || b.turfId === selectedTurfForOwner)
    );

    const confirmedBookingsCount = relevantBookings.filter(
      (b) => b.status === 'soft_hold' || b.status === 'confirmed' || b.status === 'checked_in'
    ).length;

    const pendingApprovalsCount = bookings.filter(
      (b) =>
        b.status === 'pending_approval' &&
        (selectedTurfForOwner === 'all' || b.turfId === selectedTurfForOwner)
    ).length;

    const totalDepositsCollected = 0;

    const pendingVenueBalance = relevantBookings
      .filter((b) => b.status === 'soft_hold' || b.status === 'confirmed')
      .reduce((sum, b) => sum + b.balanceDue, 0);

    const collectedVenueBalance = relevantBookings
      .filter((b) => b.status === 'checked_in')
      .reduce((sum, b) => sum + b.balanceDue, 0);

    const checkedInBookingsCount = relevantBookings.filter((b) => b.status === 'checked_in').length;

    const remainingOpenSlots = relevantSlots.filter((s) => s.status === 'available').length;

    return {
      confirmedBookingsCount,
      pendingApprovalsCount,
      totalDepositsCollected,
      pendingVenueBalance,
      remainingOpenSlots,
      checkedInBookingsCount,
      collectedVenueBalance,
    };
  }, [slots, bookings, selectedTurfForOwner]);

  const totalAvailableSlotsToday = useMemo(() => {
    const today = getTodayDateString();
    return slots.filter((s) => s.date === today && s.status === 'available').length;
  }, [slots]);

  return (
    <TurfContext.Provider
      value={{
        turfs,
        slots,
        bookings,
        playerTrust,
        deviceId,
        selectedTurfForOwner,
        setSelectedTurfForOwner,
        isOwnerAuthenticated,
        isOwnerAuthChecking,
        authenticatedTurfId,
        ownerLogin,
        ownerLogout,
        selectedSlotForBooking,
        openBookingModal,
        closeBookingModal,
        selectedBookingForPass,
        openPassModal,
        closePassModal,
        isHowItWorksOpen,
        setIsHowItWorksOpen,
        isMyBookingsOpen,
        setIsMyBookingsOpen,
        getPlayerTrust,
        hasActiveBookingForIdentity,
        getRecentTurfBookingsCount,
        createBooking,
        confirmAttendance,
        joinSlotStandby,
        approveBooking,
        rejectBooking,
        markNoShow,
        toggleSlotOfflineBlock,
        verifyToken,
        checkInBooking,
        cancelBooking,
        resetDemoData,
        filterState,
        setFilterState,
        theme,
        toggleTheme,
        themeTransition,
        isTransitioningTheme,
        themeFlashSignal,
        triggerThemeTransition,
        commitThemeTransitionTarget,
        finishThemeTransition,
        isHydrated,
        ownerKPIs,
        totalAvailableSlotsToday,
      }}
    >
      {children}
    </TurfContext.Provider>
  );
};

export const useTurf = () => {
  const context = useContext(TurfContext);
  if (!context) {
    throw new Error('useTurf must be used within a TurfProvider');
  }
  return context;
};
