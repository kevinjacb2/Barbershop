import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  Check,
  Calendar,
  Clock,
  CreditCard,
  ShieldCheck,
  User,
  Printer,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import {
  formatTime12h,
  getDayNameFromDateString,
  useShop,
} from '../context/ShopContext';
import { BookingRecord } from '../types/barber';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialServiceId?: string;
  initialBarberId?: string;
}

function getUpcoming14Days(): {
  dateStr: string;
  dayName: string;
  shortLabel: string;
}[] {
  const days: { dateStr: string; dayName: string; shortLabel: string }[] = [];
  const now = new Date();
  for (let i = 0; i < 14; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}-${mm}-${dd}`;
    const dayName = getDayNameFromDateString(dateStr);
    const shortMonth = d.toLocaleString('en-AU', { month: 'short' });
    days.push({
      dateStr,
      dayName,
      shortLabel: `${dayName.slice(0, 3)} ${dd} ${shortMonth}`,
    });
  }
  return days;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  initialServiceId,
  initialBarberId,
}) => {
  const {
    shopConfig,
    services,
    barbers,
    getAvailableSlotsForDate,
    createBooking,
  } = useShop();

  const activeServices = useMemo(
    () => services.filter((s) => s.active),
    [services]
  );
  const activeBarbers = useMemo(
    () => barbers.filter((b) => b.active),
    [barbers]
  );
  const upcomingDays = useMemo(() => getUpcoming14Days(), []);

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [selectedBarberId, setSelectedBarberId] = useState<string>('any');
  const [selectedDate, setSelectedDate] = useState<string>(
    upcomingDays[1]?.dateStr || upcomingDays[0].dateStr
  );
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('');

  // Step 3: Client + Fixed Deposit Card Checkout
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientNotes, setClientNotes] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [formError, setFormError] = useState('');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [confirmedBooking, setConfirmedBooking] =
    useState<BookingRecord | null>(null);

  // Initialize when modal opens
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setConfirmedBooking(null);
      setFormError('');
      if (initialServiceId) {
        setSelectedServiceIds([initialServiceId]);
      } else if (activeServices.length > 0) {
        setSelectedServiceIds([activeServices[0].id]);
      }
      if (initialBarberId) {
        setSelectedBarberId(initialBarberId);
      } else {
        setSelectedBarberId('any');
      }

      // Pick first open day (prefer tomorrow so "Closed · Opens tomorrow 9 am" flows naturally)
      const firstOpenDay =
        upcomingDays.find((d, idx) => {
          if (idx === 0) return false;
          const sched = shopConfig.tradingHours.find(
            (th) => th.day === d.dayName
          );
          return sched && !sched.isClosed;
        }) || upcomingDays[0];

      if (firstOpenDay) {
        setSelectedDate(firstOpenDay.dateStr);
      }
    }
  }, [isOpen, initialServiceId, initialBarberId, activeServices, upcomingDays, shopConfig.tradingHours]);

  // Available slots for selectedDate + selectedBarberId
  const availableSlots = useMemo(() => {
    if (!selectedDate) return [];
    const duration = services
      .filter((s) => selectedServiceIds.includes(s.id))
      .reduce((acc, s) => acc + s.durationMinutes, 0);
    return getAvailableSlotsForDate(selectedDate, selectedBarberId, duration || 30);
  }, [selectedDate, selectedBarberId, selectedServiceIds, services, getAvailableSlotsForDate]);

  useEffect(() => {
    if (
      availableSlots.length > 0 &&
      !availableSlots.some((s) => s.timeSlot === selectedTimeSlot)
    ) {
      setSelectedTimeSlot(availableSlots[0].timeSlot);
    } else if (availableSlots.length === 0) {
      setSelectedTimeSlot('');
    }
  }, [availableSlots, selectedTimeSlot]);

  if (!isOpen) return null;

  const chosenServices = activeServices.filter((s) =>
    selectedServiceIds.includes(s.id)
  );
  const totalPriceAud = chosenServices.reduce((sum, s) => sum + s.priceAud, 0);
  const totalDurationMinutes = chosenServices.reduce(
    (sum, s) => sum + s.durationMinutes,
    0
  );
  const depositAud = Math.min(totalPriceAud, shopConfig.fixedDepositAud);
  const balanceInShopAud = Math.max(0, totalPriceAud - depositAud);

  const toggleService = (id: string) => {
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleFormatCardNumber = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    const groups = digits.match(/.{1,4}/g);
    setCardNumber(groups ? groups.join(' ') : digits);
  };

  const handleFormatExpiry = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) {
      setCardExpiry(`${digits.slice(0, 2)}/${digits.slice(2)}`);
    } else {
      setCardExpiry(digits);
    }
  };

  const handleQuickFillDemoPayment = () => {
    if (!clientName) setClientName('Jordan Vance');
    if (!clientPhone) setClientPhone('0421 904 118');
    setCardName('JORDAN VANCE');
    setCardNumber('4532 8910 4421 8842');
    setCardExpiry('08/29');
    setCardCvc('410');
    setFormError('');
  };

  const handleConfirmAndPayDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (clientName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    const cleanPhone = clientPhone.replace(/\D/g, '');
    if (cleanPhone.length < 8) {
      setFormError('Please enter a valid Australian contact number (e.g. 0400 192 206).');
      return;
    }
    const rawCardDigits = cardNumber.replace(/\D/g, '');
    if (rawCardDigits.length < 12) {
      setFormError('Please enter a valid 16-digit card number for the deposit.');
      return;
    }
    if (cardExpiry.trim().length < 4 || cardCvc.trim().length < 3) {
      setFormError('Please complete the card expiry (MM/YY) and 3-digit CVC.');
      return;
    }

    const slotEntry = availableSlots.find(
      (s) => s.timeSlot === selectedTimeSlot
    );
    if (!slotEntry) {
      setFormError('Selected time slot is no longer available. Please choose another time.');
      return;
    }

    // Resolve actual barber if "any" was chosen
    const resolvedBarberId =
      selectedBarberId === 'any'
        ? slotEntry.availableBarberIds[0]
        : selectedBarberId;
    const resolvedBarber =
      barbers.find((b) => b.id === resolvedBarberId) || activeBarbers[0];

    setIsProcessingPayment(true);
    setTimeout(() => {
      const created = createBooking({
        clientName: clientName.trim(),
        clientPhone: clientPhone.trim(),
        clientNotes: clientNotes.trim(),
        serviceIds: chosenServices.map((s) => s.id),
        serviceNames: chosenServices.map((s) => s.name),
        barberId: resolvedBarber.id,
        barberName: resolvedBarber.name,
        wasAnyBarberSelected: selectedBarberId === 'any',
        date: selectedDate,
        timeSlot: selectedTimeSlot,
        totalDurationMinutes,
        totalPriceAud,
        depositPaidAud: depositAud,
        balanceDueInShopAud: balanceInShopAud,
        cardLast4: rawCardDigits.slice(-4),
      });
      setIsProcessingPayment(false);
      setConfirmedBooking(created);
      setStep(4);
    }, 350);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-[#121215] border border-zinc-700 my-8 overflow-hidden">
        {/* Top Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#09090B] border-b border-zinc-800">
          <div>
            <p className="text-xs font-mono-tabular text-amber-500">
              {shopConfig.legalName} · ONLINE BOOKING
            </p>
            <h2 className="font-display text-xl font-bold text-zinc-50">
              {step === 1 && 'Step 1 of 3 · Select Your Services'}
              {step === 2 && 'Step 2 of 3 · Choose Barber & Time Slot'}
              {step === 3 &&
                `Step 3 of 3 · Pay $${depositAud}.00 AUD Online Deposit`}
              {step === 4 && 'Booking Confirmed · Studio Deposit Receipt'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-zinc-100 border border-zinc-800 hover:border-zinc-600 transition-colors cursor-pointer"
            aria-label="Close booking window"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stepper Progress Bar (Steps 1-3) */}
        {step < 4 && (
          <div className="grid grid-cols-3 border-b border-zinc-800 bg-zinc-950 text-xs font-mono-tabular">
            <button
              type="button"
              onClick={() => setStep(1)}
              className={`py-3 px-4 text-left border-r border-zinc-800 transition-colors cursor-pointer ${
                step === 1
                  ? 'bg-amber-500/15 text-amber-400 font-semibold'
                  : 'text-zinc-400'
              }`}
            >
              01. Services ({selectedServiceIds.length})
            </button>
            <button
              type="button"
              disabled={selectedServiceIds.length === 0}
              onClick={() => setStep(2)}
              className={`py-3 px-4 text-left border-r border-zinc-800 transition-colors ${
                step === 2
                  ? 'bg-amber-500/15 text-amber-400 font-semibold'
                  : 'text-zinc-400'
              }`}
            >
              02. Barber &amp; Time
            </button>
            <button
              type="button"
              disabled={
                selectedServiceIds.length === 0 || !selectedTimeSlot
              }
              onClick={() => setStep(3)}
              className={`py-3 px-4 text-left transition-colors ${
                step === 3
                  ? 'bg-amber-500/15 text-amber-400 font-semibold'
                  : 'text-zinc-400'
              }`}
            >
              03. ${depositAud} Deposit Checkout
            </button>
          </div>
        )}

        {/* Modal Body */}
        <div className="p-6 max-h-[75vh] overflow-y-auto">
          {/* STEP 1: SERVICE SELECTION */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
                <span>
                  Select one or more services for your appointment at Shop 11/478
                  Ipswich Rd.
                </span>
                <span className="font-mono-tabular text-zinc-200">
                  Fixed Deposit: ${shopConfig.fixedDepositAud}.00 AUD
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeServices.map((srv) => {
                  const isChecked = selectedServiceIds.includes(srv.id);
                  return (
                    <button
                      key={srv.id}
                      type="button"
                      onClick={() => toggleService(srv.id)}
                      className={`p-4 text-left border transition-colors flex flex-col justify-between gap-3 cursor-pointer ${
                        isChecked
                          ? 'border-amber-500 bg-amber-500/10'
                          : 'border-zinc-800 bg-zinc-950/70 hover:border-zinc-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3 w-full">
                        <div>
                          <p className="font-display text-base font-bold text-zinc-50">
                            <span className="font-mono-tabular text-amber-500 mr-1.5 text-xs">
                              {srv.indexNumber}.
                            </span>
                            {srv.name}
                          </p>
                          <p className="text-xs text-zinc-400 mt-1 line-clamp-2">
                            {srv.description}
                          </p>
                        </div>
                        <div className="flex flex-col items-end shrink-0">
                          <span className="font-mono-tabular text-base font-bold text-zinc-50">
                            ${srv.priceAud}
                          </span>
                          <span className="font-mono-tabular text-[11px] text-zinc-400">
                            {srv.durationMinutes}m
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between w-full pt-2 border-t border-zinc-800/80 text-[11px] font-mono-tabular">
                        <span className="text-zinc-400">{srv.category}</span>
                        <span
                          className={
                            isChecked
                              ? 'text-amber-400 font-semibold flex items-center gap-1'
                              : 'text-zinc-500'
                          }
                        >
                          {isChecked ? (
                            <>
                              <Check className="w-3.5 h-3.5" /> Selected
                            </>
                          ) : (
                            'Click to select'
                          )}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2: BARBER & TIME SLOT SELECTION */}
          {step === 2 && (
            <div className="space-y-6">
              {/* Barber Selector ("Any Available" + Specific Barbers) */}
              <div>
                <label className="block text-xs font-mono-tabular text-zinc-400 mb-2.5">
                  1. CHOOSE BARBER OR &ldquo;ANY AVAILABLE&rdquo;
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedBarberId('any')}
                    className={`p-3.5 text-left border transition-colors cursor-pointer ${
                      selectedBarberId === 'any'
                        ? 'border-amber-500 bg-amber-500/10'
                        : 'border-zinc-800 bg-zinc-950 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-base font-bold text-zinc-50">
                        Any Available Barber
                      </span>
                      <span className="text-xs font-mono-tabular text-amber-400">
                        Fastest Slot
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-1">
                      Automatically assigns the first open master barber at your
                      selected time.
                    </p>
                  </button>

                  {activeBarbers.map((b) => {
                    const isSelected = selectedBarberId === b.id;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setSelectedBarberId(b.id)}
                        className={`p-3.5 text-left border transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-amber-500 bg-amber-500/10'
                            : 'border-zinc-800 bg-zinc-950 hover:border-zinc-700'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-display text-base font-bold text-zinc-50">
                            {b.name}
                          </span>
                          <span className="text-[11px] font-mono-tabular text-zinc-400">
                            {formatTime12h(b.shiftStart)}–
                            {formatTime12h(b.shiftEnd)}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-400 mt-1">
                          {b.specialties.join(' · ')}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Date Selector */}
              <div>
                <label className="block text-xs font-mono-tabular text-zinc-400 mb-2.5">
                  2. SELECT APPOINTMENT DATE
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
                  {upcomingDays.map((d) => {
                    const daySched = shopConfig.tradingHours.find(
                      (th) => th.day === d.dayName
                    );
                    const isShopClosedDay = !daySched || daySched.isClosed;
                    const isSelected = selectedDate === d.dateStr;

                    return (
                      <button
                        key={d.dateStr}
                        type="button"
                        onClick={() => setSelectedDate(d.dateStr)}
                        className={`p-2.5 text-center border transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-amber-500 bg-amber-500 text-zinc-950 font-semibold'
                            : isShopClosedDay
                            ? 'border-zinc-800/60 bg-zinc-950/40 text-zinc-600'
                            : 'border-zinc-800 bg-zinc-950 text-zinc-200 hover:border-zinc-600'
                        }`}
                      >
                        <div className="text-xs font-mono-tabular">
                          {d.shortLabel}
                        </div>
                        <div className="text-[10px] mt-0.5 opacity-80">
                          {isShopClosedDay ? 'Closed' : 'Open'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Time Slot Grid */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <label className="text-xs font-mono-tabular text-zinc-400">
                    3. SELECT AVAILABLE TIME SLOT ({selectedDate})
                  </label>
                  <span className="text-xs font-mono-tabular text-zinc-400">
                    {availableSlots.length} open slots
                  </span>
                </div>

                {availableSlots.length === 0 ? (
                  <div className="p-6 border border-zinc-800 bg-zinc-950 text-center space-y-2">
                    <Clock className="w-6 h-6 text-amber-500 mx-auto" />
                    <p className="text-sm font-medium text-zinc-200">
                      No open slots on {selectedDate} (
                      {getDayNameFromDateString(selectedDate)}).
                    </p>
                    <p className="text-xs text-zinc-400">
                      The studio is either closed on this day or your selected
                      barber is off roster. Please select another date above.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                    {availableSlots.map((slot) => {
                      const isChosen = selectedTimeSlot === slot.timeSlot;
                      return (
                        <button
                          key={slot.timeSlot}
                          type="button"
                          onClick={() => setSelectedTimeSlot(slot.timeSlot)}
                          className={`py-2.5 px-3 border text-xs font-mono-tabular transition-colors cursor-pointer ${
                            isChosen
                              ? 'border-amber-500 bg-amber-500 text-zinc-950 font-bold'
                              : 'border-zinc-800 bg-zinc-950 text-zinc-200 hover:border-zinc-600'
                          }`}
                        >
                          {formatTime12h(slot.timeSlot)}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 3: CLIENT DETAILS & FIXED ONLINE DEPOSIT PAYMENT */}
          {step === 3 && (
            <form onSubmit={handleConfirmAndPayDeposit} className="space-y-6">
              {/* Deposit vs Balance Summary Box */}
              <div className="p-4 bg-zinc-950 border border-zinc-800 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-zinc-400">Total Service Value</p>
                  <p className="font-mono-tabular text-lg font-bold text-zinc-100">
                    ${totalPriceAud}.00 AUD
                  </p>
                  <p className="text-[11px] text-zinc-400">
                    {chosenServices.map((s) => s.name).join(' + ')}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-amber-400 font-medium">
                    Fixed Deposit Due Now
                  </p>
                  <p className="font-mono-tabular text-xl font-bold text-amber-400">
                    ${depositAud}.00 AUD
                  </p>
                  <p className="text-[11px] text-zinc-400">
                    Secures your slot on {selectedDate} at{' '}
                    {formatTime12h(selectedTimeSlot)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-zinc-400">Balance Due In-Shop</p>
                  <p className="font-mono-tabular text-lg font-bold text-zinc-100">
                    ${balanceInShopAud}.00 AUD
                  </p>
                  <p className="text-[11px] text-zinc-400">
                    Pay after your cut by Card or Cash
                  </p>
                </div>
              </div>

              {formError && (
                <div className="p-3.5 bg-rose-950/50 border border-rose-700 text-rose-200 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Client Details */}
              <div className="space-y-4">
                <h3 className="font-display text-base font-bold text-zinc-100 flex items-center gap-2">
                  <User className="w-4 h-4 text-amber-500" />
                  <span>Your Contact Details</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="e.g. Jordan Vance"
                      className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">
                      Mobile Number (SMS Confirmation) *
                    </label>
                    <input
                      type="tel"
                      required
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="e.g. 0421 904 118"
                      className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-700 text-sm text-zinc-100 font-mono-tabular focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Cut Notes / Guard Number (Optional)
                  </label>
                  <input
                    type="text"
                    value={clientNotes}
                    onChange={(e) => setClientNotes(e.target.value)}
                    placeholder="e.g. Mid skin fade, keep bulk on crown"
                    className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Card Deposit Section */}
              <div className="space-y-4 pt-4 border-t border-zinc-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-zinc-100 flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-amber-500" />
                    <span>Fixed Deposit Payment (${depositAud}.00 AUD)</span>
                  </h3>
                  <button
                    type="button"
                    onClick={handleQuickFillDemoPayment}
                    className="text-xs font-mono-tabular text-amber-400 hover:text-amber-300 underline cursor-pointer"
                  >
                    Auto-fill test card details
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-zinc-400 mb-1">
                      Name on Card *
                    </label>
                    <input
                      type="text"
                      required
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      placeholder="JORDAN VANCE"
                      className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs text-zinc-400 mb-1">
                      Card Number *
                    </label>
                    <input
                      type="text"
                      required
                      value={cardNumber}
                      onChange={(e) => handleFormatCardNumber(e.target.value)}
                      placeholder="4532 •••• •••• 8842"
                      className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-700 text-sm font-mono-tabular text-zinc-100 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">
                      Expiry (MM/YY) *
                    </label>
                    <input
                      type="text"
                      required
                      value={cardExpiry}
                      onChange={(e) => handleFormatExpiry(e.target.value)}
                      placeholder="08/29"
                      className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-700 text-sm font-mono-tabular text-zinc-100 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">
                      CVC *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={4}
                      value={cardCvc}
                      onChange={(e) =>
                        setCardCvc(e.target.value.replace(/\D/g, ''))
                      }
                      placeholder="410"
                      className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-700 text-sm font-mono-tabular text-zinc-100 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-zinc-400 pt-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    Your ${depositAud}.00 AUD deposit is deducted from your total
                    cut price. Remaining ${balanceInShopAud}.00 AUD is paid in-shop
                    at Shop 11/478 Ipswich Rd.
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-800 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 py-2.5 border border-zinc-700 text-xs font-medium text-zinc-200 hover:border-zinc-500 flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Time Slots</span>
                </button>

                <button
                  type="submit"
                  disabled={isProcessingPayment}
                  className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold tracking-wide transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <span>
                    {isProcessingPayment
                      ? 'Authorising Deposit...'
                      : `Pay $${depositAud}.00 AUD Deposit & Confirm`}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {/* STEP 4: BOOKING PASS CONFIRMATION */}
          {step === 4 && confirmedBooking && (
            <div className="space-y-6">
              <div className="p-6 border border-emerald-500/40 bg-emerald-950/15 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-4">
                  <div>
                    <p className="text-xs font-mono-tabular text-emerald-400 font-semibold">
                      DEPOSIT PAID · CHAIR CONFIRMED
                    </p>
                    <h3 className="font-display text-2xl font-bold text-zinc-50 mt-0.5">
                      Booking Ref: {confirmedBooking.referenceCode}
                    </h3>
                  </div>
                  <div className="text-right font-mono-tabular">
                    <p className="text-xs text-zinc-400">Receipt ID</p>
                    <p className="text-sm text-zinc-200 font-semibold">
                      {confirmedBooking.paymentReceiptId}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-zinc-400">Client</p>
                    <p className="text-zinc-100 font-semibold">
                      {confirmedBooking.clientName} ({confirmedBooking.clientPhone})
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-zinc-400">Assigned Barber</p>
                    <p className="text-zinc-100 font-semibold">
                      {confirmedBooking.barberName}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-zinc-400">Date &amp; Time</p>
                    <p className="font-mono-tabular text-amber-400 font-semibold">
                      {confirmedBooking.date} at{' '}
                      {formatTime12h(confirmedBooking.timeSlot)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-zinc-400">Services Booked</p>
                    <p className="text-zinc-100">
                      {confirmedBooking.serviceNames.join(' + ')} (
                      {confirmedBooking.totalDurationMinutes} mins)
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-zinc-950 border border-zinc-800 flex flex-wrap items-center justify-between gap-4 font-mono-tabular text-xs">
                  <div>
                    <span className="text-zinc-400">Total Cut Price: </span>
                    <span className="text-zinc-100 font-semibold">
                      ${confirmedBooking.totalPriceAud}.00 AUD
                    </span>
                  </div>
                  <div>
                    <span className="text-emerald-400">
                      Online Deposit Paid (Card •••• {confirmedBooking.cardLast4}):{' '}
                    </span>
                    <span className="text-emerald-400 font-bold">
                      ${confirmedBooking.depositPaidAud}.00 AUD
                    </span>
                  </div>
                  <div>
                    <span className="text-amber-400">
                      Balance Due In-Shop:{' '}
                    </span>
                    <span className="text-amber-400 font-bold text-sm">
                      ${confirmedBooking.balanceDueInShopAud}.00 AUD
                    </span>
                  </div>
                </div>

                <p className="text-xs text-zinc-400">
                  Studio Address: {shopConfig.legalName}, {shopConfig.addressLine},{' '}
                  {shopConfig.suburbStatePostcode} · Phone: {shopConfig.phone}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2.5 border border-zinc-700 hover:border-zinc-500 text-xs font-medium text-zinc-200 flex items-center gap-2 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Booking Pass</span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold cursor-pointer"
                >
                  Done · Return to Studio
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer for Steps 1 & 2 */}
        {step < 3 && (
          <div className="px-6 py-4 bg-[#09090B] border-t border-zinc-800 flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs font-mono-tabular">
              <span className="text-zinc-400">Total: </span>
              <span className="text-zinc-50 font-bold">${totalPriceAud} AUD</span>
              <span className="text-zinc-500 mx-2">·</span>
              <span className="text-amber-400 font-semibold">
                ${depositAud} Deposit Now
              </span>
              <span className="text-zinc-500 mx-2">·</span>
              <span className="text-zinc-300">
                ${balanceInShopAud} In-Shop
              </span>
            </div>

            <div className="flex items-center gap-3">
              {step === 2 && (
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2.5 border border-zinc-700 text-xs font-medium text-zinc-200 hover:border-zinc-500 flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
              )}

              {step === 1 && (
                <button
                  type="button"
                  disabled={selectedServiceIds.length === 0}
                  onClick={() => setStep(2)}
                  className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 disabled:bg-zinc-800 disabled:text-zinc-500 text-zinc-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Choose Barber &amp; Time</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}

              {step === 2 && (
                <button
                  type="button"
                  disabled={!selectedTimeSlot}
                  onClick={() => setStep(3)}
                  className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 disabled:bg-zinc-800 disabled:text-zinc-500 text-zinc-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Proceed to ${depositAud} Deposit</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
