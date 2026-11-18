import {
  BarberProfile,
  BookingRecord,
  PortfolioPhoto,
  ServiceItem,
  ShopConfig,
} from '../types/barber';

// Imported so Vite bundles them: the old '/src/assets/...' strings only worked on the dev server.
import heroStudioImage from '../assets/images/hero_barber_studio_1794480944926.jpg';
import cutSkinFadeImage from '../assets/images/cut_skin_fade_1794480945576.jpg';
import cutZeroBuzzImage from '../assets/images/cut_zero_buzz_1794480945766.jpg';
import cutScissorClassicImage from '../assets/images/cut_scissor_classic_1794480947176.jpg';
import cutBeardSculptImage from '../assets/images/cut_beard_sculpt_1794480948039.jpg';

export const HERO_STUDIO_IMAGE = heroStudioImage;
export const CUT_SKIN_FADE_IMAGE = cutSkinFadeImage;
export const CUT_ZERO_BUZZ_IMAGE = cutZeroBuzzImage;
export const CUT_SCISSOR_CLASSIC_IMAGE = cutScissorClassicImage;
export const CUT_BEARD_SCULPT_IMAGE = cutBeardSculptImage;

export const INITIAL_SHOP_CONFIG: ShopConfig = {
  legalName: 'ANGEELAKO BARBER SHOP PTY LTD',
  brandName: 'ANGEELAKO',
  subtitle: 'Barber in Annerley',
  addressLine: 'Shop 11/478 Ipswich Rd',
  suburbStatePostcode: 'Annerley Queensland 4103',
  distanceNote: '< 1 km',
  phone: '0400 192 206',
  fixedDepositAud: 15,
  statusMode: 'force_closed',
  customStatusMessage: 'Opens tomorrow 9 am · Walk-ins & online bookings available',
  afterHoursNote: 'After-hours appointments available on request (surcharge applies).',
  tradingHours: [
    {
      day: 'Monday',
      shortDay: 'Mon',
      isClosed: false,
      openTime: '09:00',
      closeTime: '17:00',
    },
    {
      day: 'Tuesday',
      shortDay: 'Tue',
      isClosed: true,
      openTime: '09:00',
      closeTime: '17:00',
    },
    {
      day: 'Wednesday',
      shortDay: 'Wed',
      isClosed: false,
      openTime: '09:00',
      closeTime: '19:00',
    },
    {
      day: 'Thursday',
      shortDay: 'Thu',
      isClosed: false,
      openTime: '09:00',
      closeTime: '19:00',
    },
    {
      day: 'Friday',
      shortDay: 'Fri',
      isClosed: false,
      openTime: '09:00',
      closeTime: '19:00',
    },
    {
      day: 'Saturday',
      shortDay: 'Sat',
      isClosed: false,
      openTime: '09:00',
      closeTime: '18:00',
    },
    {
      day: 'Sunday',
      shortDay: 'Sun',
      isClosed: false,
      openTime: '09:00',
      closeTime: '17:00',
    },
  ],
};

export const INITIAL_SERVICES: ServiceItem[] = [
  {
    id: 'srv-skin-fade',
    indexNumber: '01',
    name: 'Skin Fade',
    category: 'Fades & Zero',
    priceAud: 40,
    durationMinutes: 40,
    description:
      'Seamless foil shaver and straight-razor skin graduation blended into textured crop, slick back, or natural top.',
    active: true,
  },
  {
    id: 'srv-zero-haircut',
    indexNumber: '02',
    name: 'Zero Haircut',
    category: 'Fades & Zero',
    priceAud: 35,
    durationMinutes: 35,
    description:
      'Ultra-close 0.0mm clipper taper around the temples and nape with precision hairline edge-up and neck razor finish.',
    active: true,
  },
  {
    id: 'srv-scissor-haircut',
    indexNumber: '03',
    name: 'Scissor Haircut',
    category: 'Haircuts',
    priceAud: 30,
    durationMinutes: 35,
    description:
      'Full hand-crafted shear work for medium to longer styles, point-cut texture, natural movement, and clean neckline.',
    active: true,
  },
  {
    id: 'srv-standard-haircut',
    indexNumber: '04',
    name: 'Standard Haircut',
    category: 'Haircuts',
    priceAud: 28,
    durationMinutes: 30,
    description:
      'Classic clipper-over-comb back and sides with tailored scissor top, styled with matte clay or pomade.',
    active: true,
  },
  {
    id: 'srv-beard-trim-lineup',
    indexNumber: '05',
    name: 'Beard Trim & Line Up',
    category: 'Beard & Shave',
    priceAud: 25,
    durationMinutes: 20,
    description:
      'Geometric cheek and neck straight-razor line-up, graduated beard fade, and conditioning beard oil finish.',
    active: true,
  },
  {
    id: 'srv-beard-shave',
    indexNumber: '06',
    name: 'Beard Shave',
    category: 'Beard & Shave',
    priceAud: 25,
    durationMinutes: 25,
    description:
      'Traditional hot-towel lather and straight-razor close shave followed by cold-towel soothing balm.',
    active: true,
  },
  {
    id: 'srv-head-shave',
    indexNumber: '07',
    name: 'Head Shave',
    category: 'Beard & Shave',
    priceAud: 25,
    durationMinutes: 25,
    description:
      'Full scalp foil and straight-razor smooth shave with hot-towel prep and matte hydrating finish.',
    active: true,
  },
  {
    id: 'srv-colour-wash',
    indexNumber: '08',
    name: 'Hair Colour & Wash',
    category: 'Colour',
    priceAud: 35,
    durationMinutes: 45,
    description:
      'Targeted grey blending or tone refresh paired with a deep invigorating scalp wash and blow-dry style.',
    active: true,
  },
  {
    id: 'srv-senior-haircut',
    indexNumber: '09',
    name: 'Senior Haircut',
    category: 'Senior & Kids',
    priceAud: 25,
    durationMinutes: 25,
    description:
      'Respectful, unhurried classic gentleman cut with eyebrow and ear tidy included.',
    active: true,
  },
  {
    id: 'srv-kids-haircut',
    indexNumber: '10',
    name: "Kid's Haircut (Under 12)",
    category: 'Senior & Kids',
    priceAud: 25,
    durationMinutes: 25,
    description:
      'Sharp school-ready taper, burst fade, or classic crew cut for juniors under 12 years.',
    active: true,
  },
];

export const INITIAL_BARBERS: BarberProfile[] = [
  {
    id: 'barber-angeelako',
    name: 'Angeelako (Master Barber)',
    role: 'Founder & Lead Fade Specialist',
    experienceYears: 12,
    specialties: ['Skin Fades', 'Razor Line-Ups', 'Beard Sculpting'],
    bio: 'Lead master barber at Shop 11 Ipswich Rd. Known across Annerley and South Brisbane for surgical skin fades and crisp straight-razor geometry.',
    avatarUrl: HERO_STUDIO_IMAGE,
    workingDays: [
      'Monday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
      'Sunday',
    ],
    shiftStart: '09:00',
    shiftEnd: '19:00',
    active: true,
  },
  {
    id: 'barber-marcus',
    name: 'Marcus V.',
    role: 'Senior Street & Crop Stylist',
    experienceYears: 7,
    specialties: ['Zero Tapers', 'French Crops', 'Hair Colour & Wash'],
    bio: 'Specialises in high-contrast street crops, zero fades, and natural texture work with zero grow-out shelf.',
    avatarUrl: CUT_SKIN_FADE_IMAGE,
    workingDays: ['Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    shiftStart: '09:00',
    shiftEnd: '18:30',
    active: true,
  },
  {
    id: 'barber-tariq',
    name: 'Tariq K.',
    role: 'Scissor & Traditional Shave Barber',
    experienceYears: 8,
    specialties: ['Scissor Haircuts', 'Hot Towel Shaves', 'Classic Tapers'],
    bio: 'Precision shear specialist focused on tailored scissor cuts, executive contours, and hot-towel straight-razor beard work.',
    avatarUrl: CUT_BEARD_SCULPT_IMAGE,
    workingDays: ['Monday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    shiftStart: '09:30',
    shiftEnd: '18:00',
    active: true,
  },
];

export const INITIAL_PORTFOLIO: PortfolioPhoto[] = [
  {
    id: 'port-1',
    title: 'Surgical Mid Skin Fade & Textured Crop',
    category: 'Skin Fades',
    imageUrl: CUT_SKIN_FADE_IMAGE,
    barberName: 'Angeelako',
    serviceName: 'Skin Fade',
    durationLabel: '40 min',
    dateLabel: 'Ipswich Rd Studio',
    featuredSpan: true,
  },
  {
    id: 'port-2',
    title: 'Zero Temple Taper & Geometric Razor Line-Up',
    category: 'Zero & Buzz',
    imageUrl: CUT_ZERO_BUZZ_IMAGE,
    barberName: 'Marcus V.',
    serviceName: 'Zero Haircut',
    durationLabel: '35 min',
    dateLabel: 'Annerley Lookbook',
    featuredSpan: false,
  },
  {
    id: 'port-3',
    title: 'Architectural Shear Crop & Low Taper',
    category: 'Scissor & Classic',
    imageUrl: CUT_SCISSOR_CLASSIC_IMAGE,
    barberName: 'Tariq K.',
    serviceName: 'Scissor Haircut',
    durationLabel: '35 min',
    dateLabel: 'Annerley Lookbook',
    featuredSpan: false,
  },
  {
    id: 'port-4',
    title: 'Straight-Razor Cheek Line & Full Beard Sculpt',
    category: 'Beard Work',
    imageUrl: CUT_BEARD_SCULPT_IMAGE,
    barberName: 'Angeelako',
    serviceName: 'Beard Trim & Line Up',
    durationLabel: '20 min',
    dateLabel: 'Ipswich Rd Studio',
    featuredSpan: true,
  },
  {
    id: 'port-5',
    title: 'Chairside Foil Blend & Precision Contour',
    category: 'Skin Fades',
    imageUrl: HERO_STUDIO_IMAGE,
    barberName: 'Angeelako',
    serviceName: 'Skin Fade',
    durationLabel: '40 min',
    dateLabel: 'Live Studio Session',
    featuredSpan: false,
  },
];

// Helper to get tomorrow's date string in YYYY-MM-DD
export function getOffsetDateString(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  // Avoid Tuesday (day index 2) for default sample bookings if needed
  if (d.getDay() === 2) {
    d.setDate(d.getDate() + 1);
  }
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const INITIAL_BOOKINGS: BookingRecord[] = [
  {
    id: 'bk-1001',
    referenceCode: 'ANG-4103',
    clientName: 'Lachlan Miller',
    clientPhone: '0412 884 319',
    clientNotes: 'Mid skin fade, keep texture on fringe',
    serviceIds: ['srv-skin-fade', 'srv-beard-trim-lineup'],
    serviceNames: ['Skin Fade', 'Beard Trim & Line Up'],
    barberId: 'barber-angeelako',
    barberName: 'Angeelako (Master Barber)',
    wasAnyBarberSelected: false,
    date: getOffsetDateString(1),
    timeSlot: '10:00',
    totalDurationMinutes: 60,
    totalPriceAud: 65,
    depositPaidAud: 15,
    balanceDueInShopAud: 50,
    cardLast4: '4821',
    paymentReceiptId: 'DEP-90841A',
    status: 'confirmed',
    createdAt: '2026-11-12T01:30:00Z',
  },
  {
    id: 'bk-1002',
    referenceCode: 'ANG-7742',
    clientName: 'Damon Kosta',
    clientPhone: '0403 519 204',
    clientNotes: 'Zero fade + sharp line up',
    serviceIds: ['srv-zero-haircut'],
    serviceNames: ['Zero Haircut'],
    barberId: 'barber-marcus',
    barberName: 'Marcus V.',
    wasAnyBarberSelected: true,
    date: getOffsetDateString(1),
    timeSlot: '11:30',
    totalDurationMinutes: 35,
    totalPriceAud: 35,
    depositPaidAud: 15,
    balanceDueInShopAud: 20,
    cardLast4: '9104',
    paymentReceiptId: 'DEP-90882B',
    status: 'confirmed',
    createdAt: '2026-11-12T02:00:00Z',
  },
];
