export type DayOfWeek =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday';

export interface TradingDay {
  day: DayOfWeek;
  shortDay: string;
  isClosed: boolean;
  openTime: string; // "09:00"
  closeTime: string; // "17:00"
}

export type ShopStatusMode = 'auto' | 'force_open' | 'force_closed';

export interface ShopConfig {
  legalName: string;
  brandName: string;
  subtitle: string;
  addressLine: string;
  suburbStatePostcode: string;
  distanceNote: string;
  phone: string;
  fixedDepositAud: number;
  statusMode: ShopStatusMode;
  customStatusMessage: string;
  afterHoursNote: string;
  tradingHours: TradingDay[];
}

export type ServiceCategory =
  | 'All'
  | 'Fades & Zero'
  | 'Haircuts'
  | 'Beard & Shave'
  | 'Senior & Kids'
  | 'Colour';

export interface ServiceItem {
  id: string;
  indexNumber: string; // e.g. "01"
  name: string;
  category: Exclude<ServiceCategory, 'All'>;
  priceAud: number;
  durationMinutes: number;
  description: string;
  active: boolean;
}

export interface BarberProfile {
  id: string;
  name: string;
  role: string;
  experienceYears: number;
  specialties: string[];
  bio: string;
  avatarUrl: string;
  workingDays: DayOfWeek[];
  shiftStart: string; // "09:00"
  shiftEnd: string; // "18:00"
  active: boolean;
}

export type PortfolioCategory =
  | 'All Cuts'
  | 'Skin Fades'
  | 'Zero & Buzz'
  | 'Scissor & Classic'
  | 'Beard Work';

export interface PortfolioPhoto {
  id: string;
  title: string;
  category: Exclude<PortfolioCategory, 'All Cuts'>;
  imageUrl: string;
  barberName: string;
  serviceName: string;
  durationLabel: string;
  dateLabel: string;
  featuredSpan?: boolean;
}

export type BookingStatus = 'confirmed' | 'checked-in' | 'completed' | 'cancelled';

export interface BookingRecord {
  id: string;
  referenceCode: string;
  clientName: string;
  clientPhone: string;
  clientEmail?: string;
  clientNotes?: string;
  serviceIds: string[];
  serviceNames: string[];
  barberId: string; // specific barber id
  barberName: string;
  wasAnyBarberSelected: boolean;
  date: string; // YYYY-MM-DD
  timeSlot: string; // "10:30"
  totalDurationMinutes: number;
  totalPriceAud: number;
  depositPaidAud: number;
  balanceDueInShopAud: number;
  cardLast4: string;
  paymentReceiptId: string;
  status: BookingStatus;
  createdAt: string;
}

export interface ShopStatusResolution {
  isOpen: boolean;
  headlineLabel: string; // e.g. "Closed" or "Open Now"
  detailLabel: string; // e.g. "Opens tomorrow 9 am" or "Open today until 7:00 PM"
  customNotice: string;
  modeUsed: ShopStatusMode;
}
