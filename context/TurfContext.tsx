'use client';

import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  Turf,
  TimeSlot,
  Booking,
  FilterState,
  OwnerKPIs,
  SportType,
} from '@/types/turf';
import {
  INITIAL_TURFS,
  generateInitialSlots,
  INITIAL_BOOKINGS,
  getTodayDateString,
} from '@/data/mockTurfs';

interface TurfContextType {
  turfs: Turf[];
  slots: TimeSlot[];
  bookings: Booking[];
  activeRole: 'player' | 'owner';
  setRole: (role: 'player' | 'owner') => void;
  selectedTurfForOwner: string;
  setSelectedTurfForOwner: (turfId: string) => void;

  // Owner Auth Gate
  isOwnerAuthenticated: boolean;
  ownerLogin: (pin: string) => boolean;
  ownerLogout: () => void;
  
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
  ownerKPIs: OwnerKPIs;
  totalAvailableSlotsToday: number;
}

const TurfContext = createContext<TurfContextType | undefined>(undefined);

// Generate 6-char token like #TR-8492K
const generateTokenId = (): string => {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let code = '';
  for (let i = 0; i < 5; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `#TR-${code}`;
};

export const TurfProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [turfs] = useState<Turf[]>(INITIAL_TURFS);
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [activeRole, setActiveRole] = useState<'player' | 'owner'>('player');
  const [selectedTurfForOwner, setSelectedTurfForOwner] = useState<string>('big-bounce-govind-nagar');

  // Owner Authentication Gate State
  const [isOwnerAuthenticated, setIsOwnerAuthenticated] = useState<boolean>(false);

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

  // Initialize from LocalStorage or Defaults
  useEffect(() => {
    const savedSlots = localStorage.getItem('turf_slots_nashik_v3');
    const savedBookings = localStorage.getItem('turf_bookings_nashik_v3');
    const savedTheme = localStorage.getItem('turf_theme_v1');
    const savedOwnerAuth = localStorage.getItem('turf_owner_auth_v1');

    if (savedOwnerAuth === 'true') {
      setIsOwnerAuthenticated(true);
    }

    if (savedSlots) {
      try {
        setSlots(JSON.parse(savedSlots));
      } catch {
        setSlots(generateInitialSlots());
      }
    } else {
      setSlots(generateInitialSlots());
    }

    if (savedBookings) {
      try {
        setBookings(JSON.parse(savedBookings));
      } catch {
        setBookings(INITIAL_BOOKINGS);
      }
    } else {
      setBookings(INITIAL_BOOKINGS);
    }

    if (savedTheme === 'dark') {
      setTheme('dark');
      document.documentElement.classList.add('dark');
    } else {
      setTheme('light');
      document.documentElement.classList.remove('dark');
    }
  }, []);

  // Save to LocalStorage
  useEffect(() => {
    if (slots.length > 0) {
      localStorage.setItem('turf_slots_nashik_v3', JSON.stringify(slots));
    }
  }, [slots]);

  useEffect(() => {
    if (bookings.length > 0) {
      localStorage.setItem('turf_bookings_nashik_v3', JSON.stringify(bookings));
    }
  }, [bookings]);

  // Owner Login with PIN
  const ownerLogin = (pin: string): boolean => {
    const validPins = ['8492', '1234', 'admin', '8492K'];
    if (validPins.includes(pin.trim())) {
      setIsOwnerAuthenticated(true);
      localStorage.setItem('turf_owner_auth_v1', 'true');
      return true;
    }
    return false;
  };

  const ownerLogout = () => {
    setIsOwnerAuthenticated(false);
    localStorage.removeItem('turf_owner_auth_v1');
  };

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      localStorage.setItem('turf_theme_v1', next);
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

    const turf = turfs.find((t) => t.id === slot.turfId);
    if (!turf) throw new Error('Turf not found');

    const additionalSlots = (params.additionalSlotIds || [])
      .map((id) => slots.find((s) => s.id === id))
      .filter((s): s is TimeSlot => Boolean(s));

    const allSlots = [slot, ...additionalSlots];
    const allSlotIds = allSlots.map((s) => s.id);

    const totalAmount = allSlots.reduce((sum, s) => sum + s.price, 0);
    const depositPaid = allSlots.reduce((sum, s) => sum + s.tokenDeposit, 0);
    const balanceDue = totalAmount - depositPaid;

    const startDisplay = slot.displayTime.split('-')[0]?.trim() || slot.startTime;
    const lastSlot = allSlots[allSlots.length - 1];
    const endDisplay = lastSlot.displayTime.split('-')[1]?.trim() || lastSlot.endTime;
    const durationCount = allSlots.length;
    const timeSlotDisplay =
      durationCount > 1
        ? `${startDisplay} - ${endDisplay} (${durationCount} Hours Session)`
        : slot.displayTime;

    const newBookingId = `book-${Date.now()}`;
    const tokenId = generateTokenId();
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
      additionalSlotIds: params.additionalSlotIds,
      durationHours: durationCount,
      timeSlotDisplay,
      playerName: params.playerName,
      playerPhone: params.playerPhone,
      playerEmail: params.playerEmail,
      teamSize: params.teamSize || 10,
      specialNotes: params.specialNotes,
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
    if (!booking) return;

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
    localStorage.removeItem('turf_slots_v1');
    localStorage.removeItem('turf_bookings_v1');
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
        activeRole,
        setRole: setActiveRole,
        selectedTurfForOwner,
        setSelectedTurfForOwner,
        isOwnerAuthenticated,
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
