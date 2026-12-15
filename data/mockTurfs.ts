import { Turf, TimeSlot, Booking, SportType } from '@/types/turf';

// Format date helper in local time: returns "YYYY-MM-DD"
const formatLocalDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getTodayDateString = (): string => {
  return formatLocalDate(new Date());
};

export const getTomorrowDateString = (): string => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return formatLocalDate(tomorrow);
};

// Exact Raw Data provided by User
export const NASHIK_TURFS = [
  {
    id: "big-bounce-govind-nagar",
    name: "Big Bounce Turf",
    area: "Govind Nagar, Tidke Colony Rd",
    zone: "Central & Govind Nagar / Dwarka Zone",
    sports: ["Football", "Box Cricket"],
    rating: 4.4,
    reviews: 488,
    hourlyRate: 800,
    tokenDeposit: 150,
    timings: "6:00 AM – 11:00 PM",
    thumbnail: "https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=900&q=80",
    address: "Tidke Colony Road, Radha Vasudev Batavia Nagar, Govind Nagar, Nashik",
    tagline: "Dedicated 6v6 football and box cricket astro-turf pitches with pro floodlights.",
    ownerName: "Swapnil Patil",
    contactPhone: "+91 98230 44102",
    surfaceType: "Astro-Turf High-Density Monofilament Grass",
  },
  {
    id: "greenfield-panchavati",
    name: "Green Field The Multisports Turf",
    area: "Amrutdham Rd, Near K.K. Wagh College",
    zone: "Panchavati & Amrutdham / KK Wagh College Zone",
    sports: ["Box Cricket", "Football"],
    rating: 4.4,
    reviews: 148,
    hourlyRate: 700,
    tokenDeposit: 150,
    timings: "6:00 AM – 11:30 PM",
    thumbnail: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=900&q=80",
    address: "Amrutdham Road, Dattatray Nagar, Near K. K. Wagh College, Panchavati, Nashik",
    tagline: "Prime spot for student and league box cricket tournaments with shadowless lights.",
    ownerName: "Akash Gaikwad",
    contactPhone: "+91 97650 18290",
    surfaceType: "Pro Synthetic Multi-Sport Turf",
  },
  {
    id: "maidaan-konark-nagar",
    name: "Maidaan Multi Sports Turf",
    area: "Konark Nagar, Panchavati",
    zone: "Panchavati & Amrutdham / KK Wagh College Zone",
    sports: ["Box Cricket", "Football"],
    rating: 4.2,
    reviews: 244,
    hourlyRate: 750,
    tokenDeposit: 150,
    timings: "6:00 AM – 12:00 AM",
    thumbnail: "https://images.unsplash.com/photo-1543351611-58f69d7c1781?auto=format&fit=crop&w=900&q=80",
    address: "Sri Ram Nagar, Konark Nagar, Panchavati, Nashik",
    tagline: "Extended midnight hours with high-rebound cricket netting and floodlit sessions.",
    ownerName: "Pravin Shinde",
    contactPhone: "+91 99220 83912",
    surfaceType: "Dual Shockpad Resilient Turf",
  },
  {
    id: "kridabhumi-dwarka",
    name: "Kridabhumi - The Multisports Turf",
    area: "Tigrania Road, Dwarka",
    zone: "Central & Govind Nagar / Dwarka Zone",
    sports: ["Box Cricket", "Football"],
    rating: 4.4,
    reviews: 150,
    hourlyRate: 800,
    tokenDeposit: 150,
    timings: "6:00 AM – 11:30 PM",
    thumbnail: "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=900&q=80",
    address: "Tigrania Road, Behind Maruti Wafers, Dwarka Area, Nashik",
    tagline: "Centrally located arena catering heavily to corporate leagues and evening football.",
    ownerName: "Siddharth Deshmukh",
    contactPhone: "+91 94222 71099",
    surfaceType: "Championship Box Turf",
  },
  {
    id: "green-square-mahiravni",
    name: "Green Square Turf",
    area: "Near Sandip University, Mahiravni",
    zone: "Trimbakeshwar Road, Pathardi Phata & Nashik Road Zone",
    sports: ["Football", "Box Cricket"],
    rating: 5.0,
    reviews: 116,
    hourlyRate: 700,
    tokenDeposit: 100,
    timings: "Open 24 Hours",
    thumbnail: "https://images.unsplash.com/photo-1459865264687-595d652de67e?auto=format&fit=crop&w=900&q=80",
    address: "Near Sandip University, Mahiravni, Trimbakeshwar Road, Nashik",
    tagline: "24-Hour non-stop multi-sport arena for midnight and early-morning matches.",
    ownerName: "Gaurav Jadhav",
    contactPhone: "+91 98810 55201",
    surfaceType: "24/7 All-Weather Synthetic Pitch",
  },
  {
    id: "cricket-crest-nashik-road",
    name: "The Cricket Crest Multisports Turf",
    area: "Aute Mala, Nashik Road",
    zone: "Trimbakeshwar Road, Pathardi Phata & Nashik Road Zone",
    sports: ["Box Cricket", "Football"],
    rating: 4.6,
    reviews: 21,
    hourlyRate: 650,
    tokenDeposit: 100,
    timings: "6:00 AM – 12:00 AM",
    thumbnail: "https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=900&q=80",
    address: "Beside Artillery Centre Road, Aute Mala, Nashik Road, Nashik",
    tagline: "Spacious 110ft × 70ft artificial grass arena supporting 5v5 up to 9v9 formats.",
    ownerName: "Nitin Bhalerao",
    contactPhone: "+91 98221 99042",
    surfaceType: "110ft × 70ft Artificial Grass with Shock Underlay",
  },
  {
    id: "turf-rush-pathardi",
    name: "Turf Rush",
    area: "Damodar Nagar, Pathardi Phata",
    zone: "Trimbakeshwar Road, Pathardi Phata & Nashik Road Zone",
    sports: ["Box Cricket", "Football"],
    rating: 4.7,
    reviews: 23,
    hourlyRate: 750,
    tokenDeposit: 150,
    timings: "6:00 AM – 12:00 AM",
    thumbnail: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=900&q=80",
    address: "Damodar Nagar, Pathardi Phata Highway Hub, Nashik",
    tagline: "Floodlit box cricket and football facility with high-velocity rebound netting.",
    ownerName: "Sameer Kadam",
    contactPhone: "+91 97660 33819",
    surfaceType: "High-Rebound Synthetic Turf",
  },
  {
    id: "chak-de-pakhal-road",
    name: "Chak De Turf",
    area: "Pakhal Road, Near Nasardi Bridge",
    zone: "Central & Govind Nagar / Dwarka Zone",
    sports: ["Box Cricket", "Football"],
    rating: 4.4,
    reviews: 133,
    hourlyRate: 700,
    tokenDeposit: 150,
    timings: "6:00 AM – 11:30 PM",
    thumbnail: "https://images.unsplash.com/photo-1551958219-acbc608c6377?auto=format&fit=crop&w=900&q=80",
    address: "Near Nasardi Bridge, Royal Colony, Pakhal Road, Rehnuma Nagar, Nashik",
    tagline: "Strong neighborhood favorite for after-work and late-evening box cricket matches.",
    ownerName: "Tauseef Khan",
    contactPhone: "+91 98900 12845",
    surfaceType: "Standard 40mm Box Turf",
  }
];

// Helper to map sports to internal SportType
const mapSportToType = (sportStr: string): SportType => {
  const lower = sportStr.toLowerCase();
  if (lower.includes('cricket')) return 'box_cricket';
  if (lower.includes('padel') || lower.includes('tennis')) return 'padel_tennis';
  if (lower.includes('pickle')) return 'pickleball';
  return 'football';
};

const DETERMINISTIC_DISTANCES: Record<string, number> = {
  'big-bounce-govind-nagar': 2.1,
  'greenfield-panchavati': 3.4,
  'maidaan-konark-nagar': 3.9,
  'kridabhumi-dwarka': 1.8,
  'green-square-mahiravni': 5.2,
  'cricket-crest-nashik-road': 4.6,
  'turf-rush-pathardi': 2.9,
  'chak-de-pakhal-road': 1.5,
};

// Map into the full Turf model
export const INITIAL_TURFS: Turf[] = NASHIK_TURFS.map((raw) => {
  const mappedSports = raw.sports.map(mapSportToType);
  const localityName = raw.area.split(',')[0].trim();

  return {
    id: raw.id,
    name: raw.name,
    tagline: raw.tagline,
    slug: raw.id,
    city: 'Nashik',
    locality: localityName,
    address: raw.address,
    zone: raw.zone,
    distanceKm: DETERMINISTIC_DISTANCES[raw.id] ?? 2.5,
    rating: raw.rating,
    reviewsCount: raw.reviews,
    heroImage: raw.thumbnail,
    galleryImages: [
      raw.thumbnail,
      'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1000&q=80',
    ],
    sports: mappedSports,
    amenities: [
      { icon: 'Zap', label: 'LED Floodlights' },
      { icon: 'ShieldCheck', label: 'Astro-Turf Pitch' },
      { icon: 'Car', label: 'On-Site Parking' },
      { icon: 'Shirt', label: 'Bibs & Match Balls' },
      { icon: 'Droplets', label: 'Drinking Water' },
    ],
    baseHourlyPrice: raw.hourlyRate,
    tokenDepositPrice: raw.tokenDeposit,
    pitchTypes: ['Main Pitch (Box Cricket)', 'Pitch B (Football 5v5/6v6)'],
    ownerName: raw.ownerName,
    contactPhone: raw.contactPhone,
    operatingHours: raw.timings,
    surfaceType: raw.surfaceType,
  };
});

const getCourtNameForSport = (pitchTypes: string[], sport: SportType): string => {
  if (sport === 'football') {
    return pitchTypes[1] || 'Pitch B (Football 5v5/6v6)';
  }
  if (sport === 'padel_tennis') {
    return 'Glass Padel Court';
  }
  if (sport === 'pickleball') {
    return 'Pickleball Championship Court';
  }
  return pitchTypes[0] || 'Main Pitch (Box Cricket)';
};

// Generate initial slots for today and tomorrow for all 8 Nashik Turfs
export const generateInitialSlots = (): TimeSlot[] => {
  const today = getTodayDateString();
  const tomorrow = getTomorrowDateString();
  const dates = [today, tomorrow];

  const baseTimeConfigs: Array<{
    startTime: string;
    endTime: string;
    displayTime: string;
    category: 'morning' | 'afternoon' | 'evening' | 'latenight';
  }> = [
    { startTime: '06:00', endTime: '07:00', displayTime: '6:00 AM - 7:00 AM', category: 'morning' },
    { startTime: '07:00', endTime: '08:00', displayTime: '7:00 AM - 8:00 AM', category: 'morning' },
    { startTime: '08:00', endTime: '09:00', displayTime: '8:00 AM - 9:00 AM', category: 'morning' },
    { startTime: '16:00', endTime: '17:00', displayTime: '4:00 PM - 5:00 PM', category: 'afternoon' },
    { startTime: '17:00', endTime: '18:00', displayTime: '5:00 PM - 6:00 PM', category: 'evening' },
    { startTime: '18:00', endTime: '19:00', displayTime: '6:00 PM - 7:00 PM', category: 'evening' },
    { startTime: '19:00', endTime: '20:00', displayTime: '7:00 PM - 8:00 PM', category: 'evening' },
    { startTime: '20:00', endTime: '21:00', displayTime: '8:00 PM - 9:00 PM', category: 'evening' },
    { startTime: '21:00', endTime: '22:00', displayTime: '9:00 PM - 10:00 PM', category: 'evening' },
    { startTime: '22:00', endTime: '23:00', displayTime: '10:00 PM - 11:00 PM', category: 'latenight' },
    { startTime: '23:00', endTime: '00:00', displayTime: '11:00 PM - 12:00 AM', category: 'latenight' },
  ];

  const extra24HrEarlySlots: typeof baseTimeConfigs = [
    { startTime: '00:00', endTime: '01:00', displayTime: '12:00 AM - 1:00 AM', category: 'latenight' },
    { startTime: '01:00', endTime: '02:00', displayTime: '1:00 AM - 2:00 AM', category: 'latenight' },
    { startTime: '12:00', endTime: '13:00', displayTime: '12:00 PM - 1:00 PM', category: 'afternoon' },
    { startTime: '13:00', endTime: '14:00', displayTime: '1:00 PM - 2:00 PM', category: 'afternoon' },
  ];

  const slots: TimeSlot[] = [];

  dates.forEach((dateStr) => {
    INITIAL_TURFS.forEach((turf) => {
      const is24Hours = turf.operatingHours.toLowerCase().includes('24');
      const closesAt11Pm = turf.operatingHours.includes('11:00 PM');
      const closesAt1130Pm = turf.operatingHours.includes('11:30 PM');

      const venueTimeConfigs = is24Hours
        ? [...extra24HrEarlySlots.slice(0, 2), ...baseTimeConfigs.slice(0, 3), ...extra24HrEarlySlots.slice(2), ...baseTimeConfigs.slice(3)]
        : closesAt11Pm || closesAt1130Pm
        ? baseTimeConfigs.filter((c) => c.startTime !== '23:00')
        : baseTimeConfigs;

      turf.sports.forEach((sport) => {
        venueTimeConfigs.forEach((cfg) => {
          const slotId = `${turf.id}-${sport}-${dateStr}-${cfg.startTime.replace(':', '')}`;
          const isPeak = cfg.category === 'evening' || cfg.category === 'latenight';
          const price = isPeak ? turf.baseHourlyPrice + 100 : turf.baseHourlyPrice;
          const tokenDeposit = turf.tokenDepositPrice;
          const balanceDue = price - tokenDeposit;

          slots.push({
            id: slotId,
            turfId: turf.id,
            sport,
            date: dateStr,
            startTime: cfg.startTime,
            endTime: cfg.endTime,
            displayTime: cfg.displayTime,
            timeCategory: cfg.category,
            courtName: getCourtNameForSport(turf.pitchTypes, sport),
            price,
            tokenDeposit,
            balanceDue,
            status: 'available',
          });
        });
      });
    });
  });

  return slots;
};

// Start with zero predefined mock bookings; all slots open for real user reservations
export const INITIAL_BOOKINGS: Booking[] = [];
