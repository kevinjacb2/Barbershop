import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_BARBERS,
  INITIAL_BOOKINGS,
  INITIAL_PORTFOLIO,
  INITIAL_SERVICES,
  INITIAL_SHOP_CONFIG,
} from '../data/initialData';
import {
  BarberProfile,
  BookingRecord,
  BookingStatus,
  DayOfWeek,
  PortfolioPhoto,
  ServiceItem,
  ShopConfig,
  ShopStatusMode,
  ShopStatusResolution,
  TradingDay,
} from '../types/barber';

const STORAGE_KEYS = {
  SHOP_CONFIG: 'angeelako_shop_config_v1',
  SERVICES: 'angeelako_services_v1',
  BARBERS: 'angeelako_barbers_v1',
  PORTFOLIO: 'angeelako_portfolio_v1',
  BOOKINGS: 'angeelako_bookings_v1',
};

const JS_DAY_TO_NAME: DayOfWeek[] = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export function formatTime12h(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const h = parseInt(hStr, 10);
  const m = parseInt(mStr || '0', 10);
  if (isNaN(h)) return time24;
  const period = h >= 12 ? 'pm' : 'am';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  if (m === 0) {
    return `${h12} ${period}`;
  }
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

export function timeToMinutes(time24: string): number {
  const [h, m] = time24.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function minutesToTime(totalMin: number): string {
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function getDayNameFromDateString(dateStr: string): DayOfWeek {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dateObj = new Date(y, (m || 1) - 1, d || 1);
  return JS_DAY_TO_NAME[dateObj.getDay()];
}

interface ShopContextValue {
  shopConfig: ShopConfig;
  services: ServiceItem[];
  barbers: BarberProfile[];
  portfolio: PortfolioPhoto[];
  bookings: BookingRecord[];
  shopStatus: ShopStatusResolution;
  isAdminAuthenticated: boolean;
  loginAdmin: (email: string, pinOrPassword: string) => boolean;
  logoutAdmin: () => void;
  updateShopStatusMode: (mode: ShopStatusMode, customMessage?: string) => void;
  updateFixedDeposit: (amountAud: number) => void;
  updateTradingDay: (day: DayOfWeek, updates: Partial<TradingDay>) => void;
  updateService: (id: string, updates: Partial<ServiceItem>) => void;
  addService: (item: Omit<ServiceItem, 'id' | 'indexNumber'>) => void;
  deleteService: (id: string) => void;
  updateBarber: (id: string, updates: Partial<BarberProfile>) => void;
  addBarber: (barber: Omit<BarberProfile, 'id'>) => void;
  addPortfolioPhoto: (photo: Omit<PortfolioPhoto, 'id'>) => void;
  deletePortfolioPhoto: (id: string) => void;
  createBooking: (
    payload: Omit<
      BookingRecord,
      'id' | 'referenceCode' | 'paymentReceiptId' | 'status' | 'createdAt'
    >
  ) => BookingRecord;
  updateBookingStatus: (id: string, status: BookingStatus) => void;
  updateBooking: (id: string, updates: Partial<BookingRecord>) => void;
  deleteBooking: (id: string) => void;
  getAvailableSlotsForDate: (
    dateStr: string,
    barberIdOrAny: string,
    durationMinutes?: number,
    excludeBookingId?: string
  ) => { timeSlot: string; availableBarberIds: string[] }[];
  resetToFactoryDefaults: () => void;
}

const ShopContext = createContext<ShopContextValue | undefined>(undefined);

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const ShopProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [shopConfig, setShopConfig] = useState<ShopConfig>(() =>
    loadFromStorage(STORAGE_KEYS.SHOP_CONFIG, INITIAL_SHOP_CONFIG)
  );
  const [services, setServices] = useState<ServiceItem[]>(() =>
    loadFromStorage(STORAGE_KEYS.SERVICES, INITIAL_SERVICES)
  );
  const [barbers, setBarbers] = useState<BarberProfile[]>(() =>
    loadFromStorage(STORAGE_KEYS.BARBERS, INITIAL_BARBERS)
  );
  const [portfolio, setPortfolio] = useState<PortfolioPhoto[]>(() =>
    loadFromStorage(STORAGE_KEYS.PORTFOLIO, INITIAL_PORTFOLIO)
  );
  const [bookings, setBookings] = useState<BookingRecord[]>(() =>
    loadFromStorage(STORAGE_KEYS.BOOKINGS, INITIAL_BOOKINGS)
  );
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SHOP_CONFIG, JSON.stringify(shopConfig));
    } catch {
      // ignore storage quota errors
    }
  }, [shopConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SERVICES, JSON.stringify(services));
    } catch {
      // ignore
    }
  }, [services]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.BARBERS, JSON.stringify(barbers));
    } catch {
      // ignore
    }
  }, [barbers]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PORTFOLIO, JSON.stringify(portfolio));
    } catch {
      // ignore
    }
  }, [portfolio]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
    } catch {
      // ignore
    }
  }, [bookings]);

  const shopStatus = useMemo<ShopStatusResolution>(() => {
    const now = new Date();
    const currentDayName = JS_DAY_TO_NAME[now.getDay()];
    const todaySchedule =
      shopConfig.tradingHours.find((d) => d.day === currentDayName) ||
      shopConfig.tradingHours[0];

    // Helper to find next open day
    const getNextOpenLabel = (): string => {
      for (let offset = 1; offset <= 7; offset++) {
        const nextIdx = (now.getDay() + offset) % 7;
        const nextDayName = JS_DAY_TO_NAME[nextIdx];
        const nextSched = shopConfig.tradingHours.find(
          (d) => d.day === nextDayName
        );
        if (nextSched && !nextSched.isClosed) {
          const prefix = offset === 1 ? 'tomorrow' : nextDayName;
          return `Opens ${prefix} ${formatTime12h(nextSched.openTime)}`;
        }
      }
      return 'Check weekly hours';
    };

    if (shopConfig.statusMode === 'force_open') {
      return {
        isOpen: true,
        headlineLabel: 'Open Now',
        detailLabel: todaySchedule.isClosed
          ? 'Special Studio Hours Active'
          : `Closes today at ${formatTime12h(todaySchedule.closeTime)}`,
        customNotice: shopConfig.customStatusMessage,
        modeUsed: 'force_open',
      };
    }

    if (shopConfig.statusMode === 'force_closed') {
      return {
        isOpen: false,
        headlineLabel: 'Closed',
        detailLabel: getNextOpenLabel(),
        customNotice: shopConfig.customStatusMessage,
        modeUsed: 'force_closed',
      };
    }

    // Auto mode based on current local time
    if (todaySchedule.isClosed) {
      return {
        isOpen: false,
        headlineLabel: 'Closed',
        detailLabel: getNextOpenLabel(),
        customNotice: shopConfig.customStatusMessage,
        modeUsed: 'auto',
      };
    }

    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    const openMin = timeToMinutes(todaySchedule.openTime);
    const closeMin = timeToMinutes(todaySchedule.closeTime);

    if (nowMinutes >= openMin && nowMinutes < closeMin) {
      return {
        isOpen: true,
        headlineLabel: 'Open Now',
        detailLabel: `Open until ${formatTime12h(todaySchedule.closeTime)}`,
        customNotice: shopConfig.customStatusMessage,
        modeUsed: 'auto',
      };
    }

    if (nowMinutes < openMin) {
      return {
        isOpen: false,
        headlineLabel: 'Closed',
        detailLabel: `Opens today ${formatTime12h(todaySchedule.openTime)}`,
        customNotice: shopConfig.customStatusMessage,
        modeUsed: 'auto',
      };
    }

    return {
      isOpen: false,
      headlineLabel: 'Closed',
      detailLabel: getNextOpenLabel(),
      customNotice: shopConfig.customStatusMessage,
      modeUsed: 'auto',
    };
  }, [shopConfig]);

  const loginAdmin = (email: string, pinOrPassword: string): boolean => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = pinOrPassword.trim();
    if (
      (cleanEmail === 'admin@angeelako.com.au' ||
        cleanEmail === 'barber@angeelako.com.au' ||
        cleanEmail === 'admin') &&
      (cleanPass === 'barber4103' || cleanPass === '4103' || cleanPass === 'admin123')
    ) {
      setIsAdminAuthenticated(true);
      return true;
    }
    return false;
  };

  const logoutAdmin = () => {
    setIsAdminAuthenticated(false);
  };

  const updateShopStatusMode = (mode: ShopStatusMode, customMessage?: string) => {
    setShopConfig((prev) => ({
      ...prev,
      statusMode: mode,
      customStatusMessage:
        customMessage !== undefined ? customMessage : prev.customStatusMessage,
    }));
  };

  const updateFixedDeposit = (amountAud: number) => {
    const safeAmount = Math.max(5, Math.min(100, Math.round(amountAud)));
    setShopConfig((prev) => ({
      ...prev,
      fixedDepositAud: safeAmount,
    }));
  };

  const updateTradingDay = (day: DayOfWeek, updates: Partial<TradingDay>) => {
    setShopConfig((prev) => ({
      ...prev,
      tradingHours: prev.tradingHours.map((item) =>
        item.day === day ? { ...item, ...updates } : item
      ),
    }));
  };

  const updateService = (id: string, updates: Partial<ServiceItem>) => {
    setServices((prev) =>
      prev.map((srv) => (srv.id === id ? { ...srv, ...updates } : srv))
    );
  };

  const addService = (item: Omit<ServiceItem, 'id' | 'indexNumber'>) => {
    setServices((prev) => {
      const nextNum = String(prev.length + 1).padStart(2, '0');
      const newSrv: ServiceItem = {
        ...item,
        id: `srv-${Date.now()}`,
        indexNumber: nextNum,
      };
      return [...prev, newSrv];
    });
  };

  const deleteService = (id: string) => {
    setServices((prev) =>
      prev
        .filter((s) => s.id !== id)
        .map((s, idx) => ({
          ...s,
          indexNumber: String(idx + 1).padStart(2, '0'),
        }))
    );
  };

  const updateBarber = (id: string, updates: Partial<BarberProfile>) => {
    setBarbers((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...updates } : b))
    );
  };

  const addBarber = (barber: Omit<BarberProfile, 'id'>) => {
    const newBarber: BarberProfile = {
      ...barber,
      id: `barber-${Date.now()}`,
    };
    setBarbers((prev) => [...prev, newBarber]);
  };

  const addPortfolioPhoto = (photo: Omit<PortfolioPhoto, 'id'>) => {
    const newPhoto: PortfolioPhoto = {
      ...photo,
      id: `port-${Date.now()}`,
    };
    setPortfolio((prev) => [newPhoto, ...prev]);
  };

  const deletePortfolioPhoto = (id: string) => {
    setPortfolio((prev) => prev.filter((p) => p.id !== id));
  };

  const getAvailableSlotsForDate = (
    dateStr: string,
    barberIdOrAny: string,
    durationMinutes: number = 30,
    excludeBookingId?: string
  ): { timeSlot: string; availableBarberIds: string[] }[] => {
    const dayName = getDayNameFromDateString(dateStr);
    const daySchedule = shopConfig.tradingHours.find((d) => d.day === dayName);
    if (!daySchedule || daySchedule.isClosed) {
      return [];
    }

    const activeBarbersForDay = barbers.filter((b) => {
      if (!b.active) return false;
      if (barberIdOrAny !== 'any' && b.id !== barberIdOrAny) return false;
      return b.workingDays.includes(dayName);
    });

    if (activeBarbersForDay.length === 0) {
      return [];
    }

    // Book in whole 30-min blocks so a 35-min cut holds two slots
    const blockMinutes = Math.max(30, Math.ceil(durationMinutes / 30) * 30);
    const shopOpenMin = timeToMinutes(daySchedule.openTime);
    const shopCloseMin = timeToMinutes(daySchedule.closeTime);

    // Existing non-cancelled bookings on this date, as [start, end) ranges per barber
    const busyByBarber = new Map<string, { start: number; end: number }[]>();
    bookings.forEach((bk) => {
      if (bk.status === 'cancelled' || bk.date !== dateStr) return;
      if (excludeBookingId && bk.id === excludeBookingId) return;
      const start = timeToMinutes(bk.timeSlot);
      const end =
        start + Math.max(30, Math.ceil((bk.totalDurationMinutes || 30) / 30) * 30);
      const list = busyByBarber.get(bk.barberId) || [];
      list.push({ start, end });
      busyByBarber.set(bk.barberId, list);
    });

    const results: { timeSlot: string; availableBarberIds: string[] }[] = [];

    for (let t = shopOpenMin; t + blockMinutes <= shopCloseMin; t += 30) {
      const slotEnd = t + blockMinutes;
      const freeBarbers = activeBarbersForDay.filter((b) => {
        const bStart = timeToMinutes(b.shiftStart);
        const bEnd = timeToMinutes(b.shiftEnd);
        if (t < bStart || slotEnd > bEnd) return false;

        const busy = busyByBarber.get(b.id) || [];
        return !busy.some((r) => t < r.end && slotEnd > r.start);
      });

      if (freeBarbers.length > 0) {
        results.push({
          timeSlot: minutesToTime(t),
          availableBarberIds: freeBarbers.map((fb) => fb.id),
        });
      }
    }

    return results;
  };

  const createBooking = (
    payload: Omit<
      BookingRecord,
      'id' | 'referenceCode' | 'paymentReceiptId' | 'status' | 'createdAt'
    >
  ): BookingRecord => {
    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const receiptSuffix = Math.floor(10000 + Math.random() * 90000);
    const newRecord: BookingRecord = {
      ...payload,
      id: `bk-${Date.now()}`,
      referenceCode: `ANG-${randomCode}`,
      paymentReceiptId: `DEP-${receiptSuffix}Q`,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };
    setBookings((prev) => [newRecord, ...prev]);
    return newRecord;
  };

  const updateBookingStatus = (id: string, status: BookingStatus) => {
    setBookings((prev) =>
      prev.map((bk) => (bk.id === id ? { ...bk, status } : bk))
    );
  };

  const updateBooking = (id: string, updates: Partial<BookingRecord>) => {
    setBookings((prev) =>
      prev.map((bk) => (bk.id === id ? { ...bk, ...updates, id: bk.id } : bk))
    );
  };

  const deleteBooking = (id: string) => {
    setBookings((prev) => prev.filter((bk) => bk.id !== id));
  };

  const resetToFactoryDefaults = () => {
    setShopConfig(INITIAL_SHOP_CONFIG);
    setServices(INITIAL_SERVICES);
    setBarbers(INITIAL_BARBERS);
    setPortfolio(INITIAL_PORTFOLIO);
    setBookings(INITIAL_BOOKINGS);
    Object.values(STORAGE_KEYS).forEach((k) => {
      try {
        localStorage.removeItem(k);
      } catch {
        // ignore
      }
    });
  };

  return (
    <ShopContext.Provider
      value={{
        shopConfig,
        services,
        barbers,
        portfolio,
        bookings,
        shopStatus,
        isAdminAuthenticated,
        loginAdmin,
        logoutAdmin,
        updateShopStatusMode,
        updateFixedDeposit,
        updateTradingDay,
        updateService,
        addService,
        deleteService,
        updateBarber,
        addBarber,
        addPortfolioPhoto,
        deletePortfolioPhoto,
        createBooking,
        updateBookingStatus,
        updateBooking,
        deleteBooking,
        getAvailableSlotsForDate,
        resetToFactoryDefaults,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};

export function useShop(): ShopContextValue {
  const ctx = useContext(ShopContext);
  if (!ctx) {
    throw new Error('useShop must be used within a ShopProvider');
  }
  return ctx;
}
