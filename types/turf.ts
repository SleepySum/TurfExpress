export type SportType = 'football' | 'box_cricket' | 'padel_tennis' | 'pickleball';

export type SlotStatus = 'available' | 'soft_hold' | 'booked_token' | 'booked_offline' | 'completed';

export interface StandbyEntry {
  playerName: string;
  phone: string;
  joinedAt: string;
}

export interface TimeSlot {
  id: string;
  turfId: string;
  sport: SportType;
  date: string; // YYYY-MM-DD
  startTime: string; // e.g. "18:00"
  endTime: string; // e.g. "19:00"
  displayTime: string; // e.g. "6:00 PM - 7:00 PM"
  timeCategory: 'morning' | 'afternoon' | 'evening' | 'latenight';
  courtName: string; // e.g. "Pitch 1 (FIFA Pro)"
  price: number; // e.g. 1200
  tokenDeposit: number; // legacy field retained as 0 for zero-gateway pricing
  balanceDue: number; // full court fee payable at venue
  status: SlotStatus;
  bookingId?: string;
  blockedReason?: string; // e.g. "Phone booking from Vikram"
  standbyQueue?: StandbyEntry[];
}

export interface TurfAmenity {
  icon: string;
  label: string;
}

export interface Turf {
  id: string;
  name: string;
  tagline: string;
  slug: string;
  city: string;
  locality: string;
  address: string;
  distanceKm?: number;
  rating: number;
  reviewsCount: number;
  heroImage: string;
  galleryImages: string[];
  sports: SportType[];
  amenities: TurfAmenity[];
  baseHourlyPrice: number;
  tokenDepositPrice: number;
  pitchTypes: string[];
  ownerName: string;
  contactPhone: string;
  operatingHours: string;
  surfaceType: string;
  zone?: string;
}

export type BookingStatus =
  | 'pending_approval'
  | 'soft_hold'
  | 'confirmed'
  | 'checked_in'
  | 'cancelled'
  | 'no_show';

export interface PlayerTrustRecord {
  phone: string;
  completedCheckIns: number;
  noShowStrikes: number;
  isBanned: boolean;
}

export interface Booking {
  id: string;
  tokenId: string; // e.g. "#TR-8492K"
  turfId: string;
  turfName: string;
  turfLocality: string;
  turfAddress: string;
  courtName: string;
  sport: SportType;
  date: string;
  slotId: string;
  additionalSlotIds?: string[];
  durationHours?: number;
  timeSlotDisplay: string;
  playerName: string;
  playerPhone: string;
  playerEmail: string;
  teamSize?: number;
  specialNotes?: string;
  totalAmount: number;
  depositPaid: number;
  balanceDue: number;
  status: BookingStatus;
  createdAt: string;
  confirmedAt?: string;
  checkedInAt?: string;
  deviceId?: string;
  flaggedReason?: string;
  paymentMethod: 'Pay at Venue' | 'UPI' | 'GPay' | 'PhonePe' | 'Card';
  paymentTxnId: string;
}

export interface FilterState {
  sport: 'all' | SportType;
  locality: string;
  date: string;
  timeBucket: 'all' | 'morning' | 'afternoon' | 'evening' | 'latenight';
  searchQuery: string;
  sortBy: 'recommended' | 'price_low' | 'price_high' | 'rating';
}

export interface OwnerKPIs {
  confirmedBookingsCount: number;
  pendingApprovalsCount: number;
  totalDepositsCollected: number;
  pendingVenueBalance: number;
  remainingOpenSlots: number;
  checkedInBookingsCount: number;
  collectedVenueBalance: number;
}
