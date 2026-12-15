'use client';

import React, { createContext, useContext, useState, useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import {
  Turf,
  TimeSlot,
  Booking,
  FilterState,
  OwnerKPIs,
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
  validateAndSanitizeSlots,
  validateAndSanitizeBookings,
} from '@/lib/storageValidation';

interface TurfContextType {
  turfs: Turf[];
  slots: TimeSlot[];
  bookings: Booking[];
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
    paymentMethod: 'UPI' | 'GPay' | 'PhonePe' | 'Card';
  }) => Booking;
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

export const TurfProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [turfs] = useState<Turf[]>(INITIAL_TURFS);
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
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

      hasLoadedStorageRef.current = true;
      setSlots(hydratedSlots);
      setBookings(hydratedBookings);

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

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      safeStorageSet('turf_theme_v1', next);
      if (next === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return next;
    });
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

  // Create booking with instant token generation
  const createBooking = (params: {
    slotId: string;
    playerName: string;
    playerPhone: string;
    playerEmail: string;
    teamSize?: number;
    specialNotes?: string;
    paymentMethod: 'UPI' | 'GPay' | 'PhonePe' | 'Card';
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

    // Deduplicate and strictly validate consecutive adjacent slots on same turf/sport/date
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

    const cleanName = sanitizeText(params.playerName, 80);
    if (!cleanName) throw new Error('Please enter a valid player name.');

    const digitsOnly = params.playerPhone.replace(/\D/g, '');
    const normalizedPhone =
      digitsOnly.length === 12 && digitsOnly.startsWith('91')
        ? digitsOnly.slice(2)
        : digitsOnly;
    if (!/^\d{10}$/.test(normalizedPhone)) {
      throw new Error('Please enter a valid 10-digit mobile number.');
    }

    const cleanEmail = sanitizeText(params.playerEmail, 120);
    const cleanNotes = sanitizeText(params.specialNotes, 200);
    const clampedTeamSize =
      typeof params.teamSize === 'number' && Number.isFinite(params.teamSize)
        ? Math.min(30, Math.max(1, Math.round(params.teamSize)))
        : 10;

    const allSlots = [slot, ...additionalSlots];
    const allSlotIds = allSlots.map((s) => s.id);

    const totalAmount = allSlots.reduce((sum, s) => sum + s.price, 0);
    const depositPaid = allSlots.reduce((sum, s) => sum + s.tokenDeposit, 0);
    const balanceDue = Math.max(0, totalAmount - depositPaid);

    const startDisplay = slot.displayTime.split('-')[0]?.trim() || slot.startTime;
    const lastSlot = allSlots[allSlots.length - 1];
    const endDisplay = lastSlot.displayTime.split('-')[1]?.trim() || lastSlot.endTime;
    const durationCount = allSlots.length;
    const timeSlotDisplay =
      durationCount > 1
        ? `${startDisplay} - ${endDisplay} (${durationCount} Hours Session)`
        : slot.displayTime;

    const newBookingId = `book-${Date.now()}`;
    const existingTokens = new Set(bookings.map((b) => b.tokenId.toUpperCase()));
    const tokenId = generateTokenId(existingTokens);
    const txnId = `UPI-${Math.floor(1000000000 + Math.random() * 9000000000)}`;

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
      status: 'token_active',
      createdAt: new Date().toISOString(),
      paymentMethod: params.paymentMethod,
      paymentTxnId: txnId,
    };

    // Update all booked slots status
    setSlots((prevSlots) =>
      prevSlots.map((s) =>
        allSlotIds.includes(s.id)
          ? { ...s, status: 'booked_token', bookingId: newBookingId }
          : s
      )
    );

    // Add to bookings list
    setBookings((prevBookings) => [newBooking, ...prevBookings]);

    // Open pass modal immediately
    setSelectedSlotForBooking(null);
    setSelectedBookingForPass(newBooking);

    return newBooking;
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

  // Check in booking and collect balance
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

    const updatedBooking: Booking = {
      ...booking,
      status: 'checked_in',
      checkedInAt: new Date().toISOString(),
    };

    setBookings((prev) => prev.map((b) => (b.id === booking.id ? updatedBooking : b)));
    setSlots((prev) =>
      prev.map((s) => (s.bookingId === booking.id ? { ...s, status: 'completed' } : s))
    );

    // If modal is currently viewing this pass, update it
    if (selectedBookingForPass?.id === booking.id) {
      setSelectedBookingForPass(updatedBooking);
    }

    return {
      success: true,
      message: `Verified! Token ${booking.tokenId} checked in. ₹${booking.balanceDue} venue balance marked collected.`,
      booking: updatedBooking,
    };
  };

  const cancelBooking = (bookingId: string) => {
    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking || booking.status === 'checked_in' || booking.status === 'cancelled') return;

    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: 'cancelled' } : b))
    );
    setSlots((prev) =>
      prev.map((s) =>
        s.bookingId === bookingId
          ? { ...s, status: 'available', bookingId: undefined }
          : s
      )
    );
  };

  const resetDemoData = () => {
    safeStorageRemove('turf_slots_v1');
    safeStorageRemove('turf_bookings_v1');
    safeStorageRemove('turf_slots_nashik_v3');
    safeStorageRemove('turf_bookings_nashik_v3');
    safeStorageRemove('turf_slots_nashik_v4');
    safeStorageRemove('turf_bookings_nashik_v4');
    setSelectedSlotForBooking(null);
    setSelectedBookingForPass(null);
    setFilterState((prev) => ({ ...prev, date: getTodayDateString() }));
    setSlots(generateInitialSlots());
    setBookings(INITIAL_BOOKINGS);
  };

  // Calculate Owner KPIs for selected turf (or all turfs)
  const ownerKPIs = useMemo<OwnerKPIs>(() => {
    const today = getTodayDateString();
    const relevantSlots = slots.filter(
      (s) => s.date === today && (selectedTurfForOwner === 'all' || s.turfId === selectedTurfForOwner)
    );
    const relevantBookings = bookings.filter(
      (b) => b.date === today && (selectedTurfForOwner === 'all' || b.turfId === selectedTurfForOwner)
    );

    const confirmedBookingsCount = relevantBookings.filter((b) => b.status !== 'cancelled').length;
    const totalDepositsCollected = relevantBookings
      .filter((b) => b.status !== 'cancelled')
      .reduce((sum, b) => sum + b.depositPaid, 0);

    const pendingVenueBalance = relevantBookings
      .filter((b) => b.status === 'token_active')
      .reduce((sum, b) => sum + b.balanceDue, 0);

    const collectedVenueBalance = relevantBookings
      .filter((b) => b.status === 'checked_in')
      .reduce((sum, b) => sum + b.balanceDue, 0);

    const checkedInBookingsCount = relevantBookings.filter((b) => b.status === 'checked_in').length;

    const remainingOpenSlots = relevantSlots.filter((s) => s.status === 'available').length;

    return {
      confirmedBookingsCount,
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
        createBooking,
        toggleSlotOfflineBlock,
        verifyToken,
        checkInBooking,
        cancelBooking,
        resetDemoData,
        filterState,
        setFilterState,
        theme,
        toggleTheme,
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
