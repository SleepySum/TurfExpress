import { Turf, TimeSlot, Booking, SportType } from '@/types/turf';

// Format date helper: returns "YYYY-MM-DD"
export const getTodayDateString = (): string => {
  const now = new Date();
  return now.toISOString().split('T')[0];
};

export const getTomorrowDateString = (): string => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split('T')[0];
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
    distanceKm: Number((1.2 + Math.random() * 4.5).toFixed(1)),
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

// Generate initial slots for today and tomorrow for all 8 Nashik Turfs
export const generateInitialSlots = (): TimeSlot[] => {
  const today = getTodayDateString();
  const tomorrow = getTomorrowDateString();
  const dates = [today, tomorrow];

  const timeConfigs: Array<{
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

  const slots: TimeSlot[] = [];

  dates.forEach((dateStr) => {
    INITIAL_TURFS.forEach((turf) => {
      turf.sports.forEach((sport) => {
        timeConfigs.forEach((cfg) => {
          const slotId = `${turf.id}-${sport}-${dateStr}-${cfg.startTime.replace(':', '')}`;
          const isPeak = cfg.category === 'evening' || cfg.category === 'latenight';
          const price = isPeak ? turf.baseHourlyPrice + 100 : turf.baseHourlyPrice;
          const tokenDeposit = turf.tokenDepositPrice;
          const balanceDue = price - tokenDeposit;

          let status: TimeSlot['status'] = 'available';
          let bookingId: string | undefined = undefined;

          // Pre-populate 3 slots matching our mock bookings in Nashik
          if (dateStr === today && turf.id === 'big-bounce-govind-nagar' && cfg.startTime === '19:00' && sport === 'football') {
            status = 'booked_token';
            bookingId = 'book-1';
          } else if (dateStr === today && turf.id === 'big-bounce-govind-nagar' && cfg.startTime === '20:00' && sport === 'box_cricket') {
            status = 'booked_token';
            bookingId = 'book-2';
          } else if (dateStr === today && turf.id === 'kridabhumi-dwarka' && cfg.startTime === '18:00' && sport === 'box_cricket') {
            status = 'booked_token';
            bookingId = 'book-3';
          } else if (dateStr === today && turf.id === 'greenfield-panchavati' && cfg.startTime === '18:00') {
            status = 'booked_offline'; // Walk-in offline booking from college team
          } else if (dateStr === today && turf.id === 'turf-rush-pathardi' && cfg.startTime === '20:00') {
            status = 'booked_offline';
          } else if (dateStr === today && turf.id === 'maidaan-konark-nagar' && cfg.startTime === '19:00') {
            status = 'booked_offline';
          } else if (dateStr === today && turf.id === 'cricket-crest-nashik-road' && cfg.startTime === '19:00') {
            status = 'booked_offline';
          }

          slots.push({
            id: slotId,
            turfId: turf.id,
            sport,
            date: dateStr,
            startTime: cfg.startTime,
            endTime: cfg.endTime,
            displayTime: cfg.displayTime,
            timeCategory: cfg.category,
            courtName: turf.pitchTypes[0] || 'Main Turf',
            price,
            tokenDeposit,
            balanceDue,
            status,
            bookingId,
          });
        });
      });
    });
  });

  return slots;
};

// 3 Pre-populated verified mock bookings with active tokens in Nashik
export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 'book-1',
    tokenId: '#TR-8492K',
    turfId: 'big-bounce-govind-nagar',
    turfName: 'Big Bounce Turf',
    turfLocality: 'Govind Nagar',
    turfAddress: 'Tidke Colony Road, Radha Vasudev Batavia Nagar, Govind Nagar, Nashik',
    courtName: '6v6 Football Pitch (Main)',
    sport: 'football',
    date: getTodayDateString(),
    slotId: `big-bounce-govind-nagar-football-${getTodayDateString()}-1900`,
    timeSlotDisplay: '7:00 PM - 8:00 PM',
    playerName: 'Aditya Sonawane',
    playerPhone: '+91 98220 91823',
    playerEmail: 'aditya.sonawane@gmail.com',
    teamSize: 10,
    specialNotes: 'Need yellow bibs and 1 match football',
    totalAmount: 900,
    depositPaid: 150,
    balanceDue: 750,
    status: 'token_active',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    paymentMethod: 'UPI',
    paymentTxnId: 'UPI-9842103984',
  },
  {
    id: 'book-2',
    tokenId: '#TR-3190M',
    turfId: 'big-bounce-govind-nagar',
    turfName: 'Big Bounce Turf',
    turfLocality: 'Govind Nagar',
    turfAddress: 'Tidke Colony Road, Radha Vasudev Batavia Nagar, Govind Nagar, Nashik',
    courtName: 'Box Cricket Arena',
    sport: 'box_cricket',
    date: getTodayDateString(),
    slotId: `big-bounce-govind-nagar-box_cricket-${getTodayDateString()}-2000`,
    timeSlotDisplay: '8:00 PM - 9:00 PM',
    playerName: 'Rohan Deshmukh',
    playerPhone: '+91 97650 33812',
    playerEmail: 'rohan.d@nashikcorp.in',
    teamSize: 12,
    specialNotes: 'Inter-corporate friendly box cricket match',
    totalAmount: 900,
    depositPaid: 150,
    balanceDue: 750,
    status: 'token_active',
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    paymentMethod: 'GPay',
    paymentTxnId: 'UPI-8712398421',
  },
  {
    id: 'book-3',
    tokenId: '#TR-9041P',
    turfId: 'kridabhumi-dwarka',
    turfName: 'Kridabhumi - The Multisports Turf',
    turfLocality: 'Dwarka',
    turfAddress: 'Tigrania Road, Behind Maruti Wafers, Dwarka Area, Nashik',
    courtName: 'Main Box Cricket Pitch',
    sport: 'box_cricket',
    date: getTodayDateString(),
    slotId: `kridabhumi-dwarka-box_cricket-${getTodayDateString()}-1800`,
    timeSlotDisplay: '6:00 PM - 7:00 PM',
    playerName: 'Nikhil Wagh',
    playerPhone: '+91 94222 18940',
    playerEmail: 'nikhil.wagh@kkwec.edu',
    teamSize: 12,
    specialNotes: 'College team practice session; need 2 tape tennis balls',
    totalAmount: 900,
    depositPaid: 150,
    balanceDue: 750,
    status: 'token_active',
    createdAt: new Date(Date.now() - 3600000 * 6).toISOString(),
    paymentMethod: 'PhonePe',
    paymentTxnId: 'UPI-4491028341',
  },
];
