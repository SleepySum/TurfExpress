import {
  Booking,
  BookingStatus,
  PlayerTrustRecord,
  SlotStatus,
  SportType,
  StandbyEntry,
  TimeSlot,
  Turf,
} from '@/types/turf';

const VALID_SPORTS: ReadonlySet<SportType> = new Set([
  'football',
  'box_cricket',
  'padel_tennis',
  'pickleball',
]);

const VALID_SLOT_STATUSES: ReadonlySet<SlotStatus> = new Set([
  'available',
  'soft_hold',
  'booked_token',
  'booked_offline',
  'completed',
]);

const VALID_BOOKING_STATUSES: ReadonlySet<BookingStatus> = new Set([
  'pending_approval',
  'soft_hold',
  'confirmed',
  'checked_in',
  'cancelled',
  'no_show',
]);

const VALID_PAYMENT_METHODS: ReadonlySet<Booking['paymentMethod']> = new Set([
  'Pay at Venue',
  'UPI',
  'GPay',
  'PhonePe',
  'Card',
]);

export function normalizePhone(phone: unknown): string {
  if (typeof phone !== 'string') return '';
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits.slice(0, 10);
}

export function safeStorageGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeStorageSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore QuotaExceededError or disabled storage
  }
}

export function safeStorageRemove(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage access errors
  }
}

export function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLength);
}

/**
 * Validates and reconciles persisted slots against canonical generated slots
 * so tampered localStorage prices, deposits, or malformed records cannot break UI or pricing.
 */
export function validateAndSanitizeSlots(
  rawJson: string | null,
  canonicalSlots: TimeSlot[]
): TimeSlot[] {
  if (!rawJson) return canonicalSlots;

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return canonicalSlots;
  }

  if (!Array.isArray(parsed)) return canonicalSlots;

  const canonicalById = new Map<string, TimeSlot>(canonicalSlots.map((s) => [s.id, s]));
  const statusMap = new Map<
    string,
    { status: SlotStatus; bookingId?: string; blockedReason?: string; standbyQueue?: StandbyEntry[] }
  >();

  for (const item of parsed) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const id = typeof rec.id === 'string' ? rec.id : '';
    if (!canonicalById.has(id)) continue;

    const status = typeof rec.status === 'string' && VALID_SLOT_STATUSES.has(rec.status as SlotStatus)
      ? (rec.status as SlotStatus)
      : 'available';

    const bookingId =
      typeof rec.bookingId === 'string' && rec.bookingId.length > 0 && rec.bookingId.length <= 64
        ? rec.bookingId
        : undefined;

    const blockedReason =
      typeof rec.blockedReason === 'string' ? sanitizeText(rec.blockedReason, 120) : undefined;

    const standbyQueue: StandbyEntry[] | undefined = Array.isArray(rec.standbyQueue)
      ? rec.standbyQueue
          .map((entry): StandbyEntry | null => {
            if (!entry || typeof entry !== 'object') return null;
            const eRec = entry as Record<string, unknown>;
            const playerName = sanitizeText(eRec.playerName, 80);
            const phone = normalizePhone(eRec.phone);
            const joinedAt = sanitizeText(eRec.joinedAt, 40) || new Date().toISOString();
            if (!playerName || phone.length !== 10) return null;
            return { playerName, phone, joinedAt };
          })
          .filter((e): e is StandbyEntry => Boolean(e))
          .slice(0, 10)
      : undefined;

    statusMap.set(id, { status, bookingId, blockedReason, standbyQueue });
  }

  if (statusMap.size === 0) return canonicalSlots;

  return canonicalSlots.map((canonical) => {
    const saved = statusMap.get(canonical.id);
    if (!saved) return canonical;
    return {
      ...canonical,
      status: saved.status,
      bookingId:
        saved.status === 'soft_hold' || saved.status === 'booked_token' || saved.status === 'completed'
          ? saved.bookingId
          : undefined,
      blockedReason: saved.status === 'booked_offline' ? saved.blockedReason : undefined,
      standbyQueue:
        saved.status === 'soft_hold' && saved.standbyQueue && saved.standbyQueue.length > 0
          ? saved.standbyQueue
          : undefined,
    };
  });
}

/**
 * Validates persisted bookings and enforces canonical pricing invariants
 * derived from the matched slots and turf definitions.
 */
export function validateAndSanitizeBookings(
  rawJson: string | null,
  turfs: Turf[],
  canonicalSlots: TimeSlot[],
  fallbackBookings: Booking[]
): Booking[] {
  if (!rawJson) return fallbackBookings;

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return fallbackBookings;
  }

  if (!Array.isArray(parsed)) return fallbackBookings;

  const turfById = new Map<string, Turf>(turfs.map((t) => [t.id, t]));
  const slotById = new Map<string, TimeSlot>(canonicalSlots.map((s) => [s.id, s]));
  const sanitized: Booking[] = [];
  const seenIds = new Set<string>();

  for (const item of parsed) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;

    const id = sanitizeText(rec.id, 64);
    const tokenId = sanitizeText(rec.tokenId, 16).toUpperCase();
    const turfId = sanitizeText(rec.turfId, 64);
    const slotId = sanitizeText(rec.slotId, 96);

    if (!id || seenIds.has(id)) continue;
    if (!/^#TR-[A-Z0-9]{4,8}$/.test(tokenId)) continue;

    const turf = turfById.get(turfId);
    if (!turf) continue;

    const sport =
      typeof rec.sport === 'string' && VALID_SPORTS.has(rec.sport as SportType)
        ? (rec.sport as SportType)
        : null;
    if (!sport) continue;

    const rawStatus = typeof rec.status === 'string' ? rec.status : '';
    const status: BookingStatus = VALID_BOOKING_STATUSES.has(rawStatus as BookingStatus)
      ? (rawStatus as BookingStatus)
      : rawStatus === 'token_active'
        ? 'soft_hold'
        : 'soft_hold';

    const paymentMethod =
      typeof rec.paymentMethod === 'string' &&
      VALID_PAYMENT_METHODS.has(rec.paymentMethod as Booking['paymentMethod'])
        ? (rec.paymentMethod as Booking['paymentMethod'])
        : 'Pay at Venue';

    const playerName = sanitizeText(rec.playerName, 80);
    const playerPhone = sanitizeText(rec.playerPhone, 24);
    const playerEmail = sanitizeText(rec.playerEmail, 120);
    const date = sanitizeText(rec.date, 16);
    const timeSlotDisplay = sanitizeText(rec.timeSlotDisplay, 64);
    const courtName = sanitizeText(rec.courtName, 80) || turf.pitchTypes[0] || 'Main Turf';

    if (!playerName || !playerPhone || !date || !timeSlotDisplay) continue;

    const additionalSlotIds = Array.isArray(rec.additionalSlotIds)
      ? rec.additionalSlotIds
          .filter((sid): sid is string => typeof sid === 'string' && slotById.has(sid))
          .slice(0, 3)
      : undefined;

    // Recompute canonical financial totals from matching slots when available
    const primarySlot = slotById.get(slotId);
    let totalAmount: number;
    let depositPaid: number;

    if (primarySlot) {
      const allMatched = [
        primarySlot,
        ...(additionalSlotIds || [])
          .map((sid) => slotById.get(sid))
          .filter((s): s is TimeSlot => Boolean(s)),
      ];
      totalAmount = allMatched.reduce((sum, s) => sum + s.price, 0);
      depositPaid =
        paymentMethod === 'Pay at Venue' ? 0 : allMatched.reduce((sum, s) => sum + s.tokenDeposit, 0);
    } else {
      const hours =
        typeof rec.durationHours === 'number' &&
        Number.isInteger(rec.durationHours) &&
        rec.durationHours >= 1 &&
        rec.durationHours <= 4
          ? rec.durationHours
          : 1;
      totalAmount = turf.baseHourlyPrice * hours;
      depositPaid = paymentMethod === 'Pay at Venue' ? 0 : turf.tokenDepositPrice * hours;
    }

    const balanceDue = Math.max(0, totalAmount - depositPaid);
    const teamSize =
      typeof rec.teamSize === 'number' && Number.isFinite(rec.teamSize) && rec.teamSize >= 1 && rec.teamSize <= 30
        ? Math.round(rec.teamSize)
        : 10;

    seenIds.add(id);
    sanitized.push({
      id,
      tokenId,
      turfId: turf.id,
      turfName: turf.name,
      turfLocality: turf.locality,
      turfAddress: turf.address,
      courtName,
      sport,
      date,
      slotId,
      additionalSlotIds,
      durationHours:
        typeof rec.durationHours === 'number' &&
        Number.isInteger(rec.durationHours) &&
        rec.durationHours >= 1 &&
        rec.durationHours <= 4
          ? rec.durationHours
          : 1,
      timeSlotDisplay,
      playerName,
      playerPhone,
      playerEmail: playerEmail || 'guest@turfsync.in',
      teamSize,
      specialNotes: rec.specialNotes ? sanitizeText(rec.specialNotes, 200) : undefined,
      totalAmount,
      depositPaid,
      balanceDue,
      status,
      createdAt: sanitizeText(rec.createdAt, 40) || new Date().toISOString(),
      confirmedAt: rec.confirmedAt ? sanitizeText(rec.confirmedAt, 40) : undefined,
      checkedInAt: rec.checkedInAt ? sanitizeText(rec.checkedInAt, 40) : undefined,
      deviceId: rec.deviceId ? sanitizeText(rec.deviceId, 64) : undefined,
      flaggedReason: rec.flaggedReason ? sanitizeText(rec.flaggedReason, 160) : undefined,
      paymentMethod,
      paymentTxnId: sanitizeText(rec.paymentTxnId, 40) || 'PAY-AT-VENUE',
    });
  }

  return sanitized;
}

export function validateAndSanitizeTrustRecords(rawJson: string | null): Record<string, PlayerTrustRecord> {
  if (!rawJson) return {};

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return {};
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};

  const result: Record<string, PlayerTrustRecord> = {};
  for (const [rawKey, rawVal] of Object.entries(parsed as Record<string, unknown>)) {
    const phone = normalizePhone(rawKey);
    if (phone.length !== 10 || !rawVal || typeof rawVal !== 'object') continue;
    const rec = rawVal as Record<string, unknown>;
    const completedCheckIns =
      typeof rec.completedCheckIns === 'number' && Number.isFinite(rec.completedCheckIns) && rec.completedCheckIns >= 0
        ? Math.floor(rec.completedCheckIns)
        : 0;
    const noShowStrikes =
      typeof rec.noShowStrikes === 'number' && Number.isFinite(rec.noShowStrikes) && rec.noShowStrikes >= 0
        ? Math.floor(rec.noShowStrikes)
        : 0;
    result[phone] = {
      phone,
      completedCheckIns,
      noShowStrikes,
      isBanned: noShowStrikes >= 2,
    };
  }

  return result;
}
