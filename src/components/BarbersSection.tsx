import React, { useState } from 'react';
import { formatTime12h, useShop } from '../context/ShopContext';
import { CUT_BEARD_SCULPT_IMAGE } from '../data/initialData';
import { DayOfWeek } from '../types/barber';
import { MAIN_ACTION, firstName } from './storefront/shopFacts';

interface BarbersSectionProps {
  onOpenBooking: () => void;
  onBookWithBarber: (barberId: string) => void;
}

const WEEK: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** ["Monday","Wednesday",...,"Sunday"] -> "Mon, Wed to Sun" */
function dayRanges(days: DayOfWeek[]): string {
  const idx = WEEK.map((d, i) => (days.includes(d) ? i : -1)).filter((i) => i >= 0);
  const runs: number[][] = [];
  for (const i of idx) {
    const run = runs[runs.length - 1];
    if (run && run[run.length - 1] === i - 1) run.push(i);
    else runs.push([i]);
  }
  const short = (i: number) => WEEK[i].slice(0, 3);
  return runs
    .map((r) => (r.length === 1 ? short(r[0]) : `${short(r[0])} to ${short(r[r.length - 1])}`))
    .join(', ');
}

/* Booking, last before the footer: the barbers as ruled rows with their days, the main action for
   any barber, the booking check, and one photograph of the work (the dealt moment develops on it). */
export const BarbersSection: React.FC<BarbersSectionProps> = ({ onOpenBooking, onBookWithBarber }) => {
  const { barbers, bookings, portfolio, shopConfig, updateBookingStatus } = useShop();
  const [lookup, setLookup] = useState('');

  const photo = portfolio.filter((p) => p.imageUrl !== CUT_BEARD_SCULPT_IMAGE)[2];

  const query = lookup.trim().toLowerCase();
  const matches = query
    ? bookings.filter(
        (b) =>
          b.referenceCode.toLowerCase().includes(query) ||
          (query.replace(/\s+/g, '').length >= 6 &&
            b.clientPhone.replace(/\s+/g, '').includes(query.replace(/\s+/g, '')))
      )
    : [];

  return (
    <section className="section" id="barbers" aria-labelledby="barbers-h">
      <div className="wrap">
        <div className="section-head">
          <h2 id="barbers-h">Book with a barber</h2>
          <p>
            Pay ${shopConfig.fixedDepositAud} online to hold your chair. The rest is paid in the shop after
            your cut.
          </p>
        </div>
        <div className="grid grid--top">
          <div className="span-6 barbers">
            <ul className="rows">
              {barbers.map((barber) => (
                <li key={barber.id}>
                  <span className="rows__name">{barber.name.replace(/\s*\(.*\)\s*$/, '')}</span>
                  <span className="rows__value">
                    {barber.active ? (
                      <button type="button" className="link" onClick={() => onBookWithBarber(barber.id)}>
                        Book with {firstName(barber.name)}
                      </button>
                    ) : (
                      <span className="muted">Away</span>
                    )}
                  </span>
                  <p className="muted">
                    {barber.role}. {dayRanges(barber.workingDays)}, {formatTime12h(barber.shiftStart)} to{' '}
                    {formatTime12h(barber.shiftEnd)}.
                  </p>
                </li>
              ))}
            </ul>
            <div className="btn-row">
              <button type="button" className="btn btn--primary" onClick={onOpenBooking}>
                {MAIN_ACTION}
              </button>
              <p className="muted t-small">Any barber, the first free chair.</p>
            </div>
            <div className="field lookup">
              <label htmlFor="lookup">Check a booking</label>
              <input
                id="lookup"
                type="text"
                autoComplete="off"
                value={lookup}
                onChange={(e) => setLookup(e.target.value)}
                aria-describedby="lookup-help"
              />
              <p className="t-small" id="lookup-help">
                Your reference, such as ANG-4103, or the mobile number you booked with.
              </p>
            </div>
            {query !== '' && (
              <div className="lookup__results" role="status">
                {matches.length === 0 ? (
                  <p className="muted">No booking matches {lookup.trim()}.</p>
                ) : (
                  <ul className="rows">
                    {matches.map((bk) => (
                      <li key={bk.id}>
                        <span className="rows__name">
                          {bk.referenceCode}: {bk.serviceNames.join(' and ')}
                        </span>
                        <span className="rows__value">{bk.status}</span>
                        <p className="muted">
                          {bk.date} at {formatTime12h(bk.timeSlot)} with {bk.barberName}. ${bk.depositPaidAud} paid,
                          ${bk.balanceDueInShopAud} in the shop.{' '}
                          {bk.status === 'confirmed' && (
                            <button
                              type="button"
                              className="link"
                              onClick={() => updateBookingStatus(bk.id, 'cancelled')}
                            >
                              Cancel this booking
                            </button>
                          )}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
          {photo && (
            <figure className="pl-photo pl-photo--end span-6 barbers-photo" data-moment="picture-develops">
              <img
                src={photo.imageUrl}
                alt={`${photo.serviceName} by ${photo.barberName}`}
                loading="lazy"
                data-source="client"
                data-subject={photo.serviceName}
              />
            </figure>
          )}
        </div>
      </div>
    </section>
  );
};
