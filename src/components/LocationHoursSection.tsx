import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Clock,
  Calendar,
  Search,
  UserCheck,
  Scissors,
  CheckCircle2,
} from 'lucide-react';
import { formatTime12h, useShop } from '../context/ShopContext';
import { DayOfWeek } from '../types/barber';

interface LocationHoursSectionProps {
  onBookWithBarber: (barberId: string) => void;
}

const JS_DAY_TO_NAME: DayOfWeek[] = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export const LocationHoursSection: React.FC<LocationHoursSectionProps> = ({
  onBookWithBarber,
}) => {
  const { shopConfig, shopStatus, barbers, bookings, updateBookingStatus } =
    useShop();
  const [lookupQuery, setLookupQuery] = useState('');
  const [avatarFailed, setAvatarFailed] = useState<Record<string, boolean>>({});

  const todayName = JS_DAY_TO_NAME[new Date().getDay()];

  const matchedBookings = lookupQuery.trim()
    ? bookings.filter(
        (b) =>
          b.referenceCode
            .toLowerCase()
            .includes(lookupQuery.trim().toLowerCase()) ||
          b.clientPhone.replace(/\s+/g, '').includes(lookupQuery.replace(/\s+/g, ''))
      )
    : [];

  return (
    <section
      id="hours-location"
      className="py-16 lg:py-24 border-b border-zinc-800 bg-[#09090B]"
    >
      <div className="max-w-[1280px] mx-auto px-6 space-y-16">
        {/* Part 1: Barber Roster & Individual Schedules */}
        <div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono-tabular text-zinc-400 mb-2">
                <span>Annerley Studio Team</span>
                <span aria-hidden="true">·</span>
                <span>Individual Rosters &amp; &ldquo;Any Available&rdquo; Booking</span>
              </div>
              <h2
                className="font-display text-3xl sm:text-4xl font-bold text-zinc-50 tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Meet the Barbers &amp; Weekly Shifts
              </h2>
            </div>
            <p className="text-xs text-zinc-400 max-w-md">
              Choose your regular barber below to lock in their chair, or pick
              &ldquo;Any Available Barber&rdquo; in the booking window for the
              earliest open slot.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {barbers.map((barber) => {
              const hasFailed = !!avatarFailed[barber.id];
              return (
                <div
                  key={barber.id}
                  className="border border-zinc-800 bg-[#121215] p-6 flex flex-col justify-between gap-6"
                >
                  <div>
                    <div className="flex items-center gap-4 mb-5">
                      <div className="w-16 h-16 border border-zinc-700 bg-zinc-900 overflow-hidden shrink-0 flex items-center justify-center">
                        {!hasFailed ? (
                          <img
                            src={barber.avatarUrl}
                            alt={barber.name}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setAvatarFailed((prev) => ({
                                ...prev,
                                [barber.id]: true,
                              }))
                            }
                            className="w-full h-full object-cover grayscale contrast-125"
                          />
                        ) : (
                          <Scissors className="w-6 h-6 text-amber-500" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-display text-xl font-bold text-zinc-50">
                          {barber.name}
                        </h3>
                        <p className="text-xs text-zinc-400 mt-0.5">
                          {barber.role} · {barber.experienceYears} yrs exp
                        </p>
                        <p
                          className={`text-xs font-mono-tabular mt-1 ${
                            barber.active ? 'text-emerald-400' : 'text-zinc-500'
                          }`}
                        >
                          {barber.active ? 'Active Roster' : 'Currently Off Roster'}
                        </p>
                      </div>
                    </div>

                    <p className="text-sm text-zinc-300 leading-relaxed mb-4">
                      {barber.bio}
                    </p>

                    {/* Clean Unboxed Metadata */}
                    <div className="space-y-2 pt-4 border-t border-zinc-800 text-xs">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-zinc-400">Specialties</span>
                        <span className="text-zinc-200 text-right">
                          {barber.specialties.join(' · ')}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-zinc-400">Shift Hours</span>
                        <span className="font-mono-tabular text-zinc-200">
                          {formatTime12h(barber.shiftStart)} –{' '}
                          {formatTime12h(barber.shiftEnd)}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-zinc-400">Working Days</span>
                        <span className="text-zinc-200 text-right">
                          {barber.workingDays
                            .map((d) => d.slice(0, 3))
                            .join(' · ')}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={!barber.active}
                    onClick={() => onBookWithBarber(barber.id)}
                    className={`w-full py-3 px-4 text-xs font-semibold transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 ${
                      barber.active
                        ? 'bg-zinc-900 border border-zinc-700 text-zinc-100 hover:bg-amber-500 hover:border-amber-500 hover:text-zinc-950 cursor-pointer'
                        : 'bg-zinc-900/50 border border-zinc-800 text-zinc-500 cursor-not-allowed'
                    }`}
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>
                      {barber.active
                        ? `Book with ${barber.name.split(' ')[0]}`
                        : 'Unavailable for Booking'}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Part 2: Trading Hours & Ipswich Rd Studio Details + Booking Lookup */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Weekly Trading Hours Table */}
          <div className="lg:col-span-6 border border-zinc-800 bg-[#121215] p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4 pb-5 mb-5 border-b border-zinc-800">
              <div>
                <p className="text-xs font-mono-tabular text-zinc-400">
                  WEEKLY STUDIO SCHEDULE
                </p>
                <h3 className="font-display text-2xl font-bold text-zinc-50 mt-1">
                  Opening Hours
                </h3>
              </div>
              <div className="text-right">
                <p
                  className={`text-sm font-semibold ${
                    shopStatus.isOpen ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {shopStatus.headlineLabel}
                </p>
                <p className="text-xs text-zinc-400">{shopStatus.detailLabel}</p>
              </div>
            </div>

            {shopStatus.customNotice && (
              <div className="mb-5 p-3.5 bg-zinc-900/90 border border-zinc-700 text-xs text-zinc-200 flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-amber-500 shrink-0" />
                <span>
                  <strong className="text-amber-400 font-medium">
                    Barber Notice:
                  </strong>{' '}
                  {shopStatus.customNotice}
                </span>
              </div>
            )}

            <div className="divide-y divide-zinc-800/80">
              {shopConfig.tradingHours.map((item) => {
                const isToday = item.day === todayName;
                return (
                  <div
                    key={item.day}
                    className={`py-3 flex items-center justify-between text-sm ${
                      isToday ? 'text-amber-400 font-semibold' : 'text-zinc-300'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>{item.day}</span>
                      {isToday && (
                        <span className="text-xs font-mono-tabular text-zinc-400">
                          (Today)
                        </span>
                      )}
                    </div>
                    <div className="font-mono-tabular">
                      {item.isClosed ? (
                        <span className="text-zinc-500">Closed</span>
                      ) : (
                        <span>
                          {formatTime12h(item.openTime)} –{' '}
                          {formatTime12h(item.closeTime)}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Annerley Location Card + Client Booking Pass Lookup */}
          <div className="lg:col-span-6 space-y-6">
            {/* Location & Contact */}
            <div className="border border-zinc-800 bg-[#121215] p-6 sm:p-8">
              <p className="text-xs font-mono-tabular text-zinc-400">
                ANNERLEY STUDIO ADDRESS
              </p>
              <h3 className="font-display text-2xl font-bold text-zinc-50 mt-1 mb-5">
                {shopConfig.legalName}
              </h3>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-amber-500 mt-1 shrink-0" />
                  <div>
                    <p className="text-zinc-100 font-medium">
                      {shopConfig.addressLine}, {shopConfig.suburbStatePostcode}
                    </p>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Located directly on Ipswich Road in Annerley ({shopConfig.distanceNote}) · Street &amp; rear parking nearby
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-amber-500 mt-1 shrink-0" />
                  <div>
                    <p className="font-mono-tabular text-zinc-100 font-semibold">
                      <a
                        href={`tel:${shopConfig.phone.replace(/\s+/g, '')}`}
                        className="hover:text-amber-400 transition-colors"
                      >
                        {shopConfig.phone}
                      </a>
                    </p>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Call directly for same-day walk-in queue checks or after-hours
                      requests
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Client Booking Pass Lookup */}
            <div className="border border-zinc-800 bg-[#121215] p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-mono-tabular text-zinc-400 mb-1">
                <Calendar className="w-3.5 h-3.5 text-amber-500" />
                <span>MANAGE EXISTING APPOINTMENT</span>
              </div>
              <h3 className="font-display text-xl font-bold text-zinc-50 mb-2">
                Check Your Booking Pass &amp; Deposit Receipt
              </h3>
              <p className="text-xs text-zinc-400 mb-4">
                Enter your booking reference (e.g. <span className="font-mono-tabular text-zinc-200">ANG-4103</span>) or mobile number to check your appointment status.
              </p>

              <div className="relative">
                <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={lookupQuery}
                  onChange={(e) => setLookupQuery(e.target.value)}
                  placeholder="Enter ANG-4103 or 0412 884 319..."
                  className="w-full pl-10 pr-4 py-2.5 bg-zinc-950 border border-zinc-700 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              {lookupQuery.trim() !== '' && (
                <div className="mt-4 space-y-3">
                  {matchedBookings.length === 0 ? (
                    <p className="text-xs text-zinc-400 py-2">
                      No matching booking found for &ldquo;{lookupQuery}&rdquo;.
                    </p>
                  ) : (
                    matchedBookings.map((bk) => (
                      <div
                        key={bk.id}
                        className="p-4 bg-zinc-950 border border-zinc-800 text-xs space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-tabular font-bold text-amber-400 text-sm">
                            {bk.referenceCode}
                          </span>
                          <span className="font-mono-tabular uppercase text-zinc-300">
                            Status: {bk.status}
                          </span>
                        </div>
                        <p className="text-zinc-100 font-medium">
                          {bk.clientName} · {bk.serviceNames.join(' + ')}
                        </p>
                        <p className="text-zinc-400 font-mono-tabular">
                          {bk.date} at {formatTime12h(bk.timeSlot)} · Barber:{' '}
                          {bk.barberName}
                        </p>
                        <div className="flex items-center justify-between pt-2 border-t border-zinc-800/80">
                          <span className="font-mono-tabular text-zinc-300">
                            Deposit Paid: ${bk.depositPaidAud} · Balance In-Shop: $
                            {bk.balanceDueInShopAud}
                          </span>
                          {bk.status === 'confirmed' && (
                            <button
                              type="button"
                              onClick={() =>
                                updateBookingStatus(bk.id, 'cancelled')
                              }
                              className="text-rose-400 hover:text-rose-300 underline cursor-pointer"
                            >
                              Cancel Booking
                            </button>
                          )}
                          {bk.status === 'completed' && (
                            <span className="flex items-center gap-1 text-emerald-400">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Paid in Full
                            </span>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
