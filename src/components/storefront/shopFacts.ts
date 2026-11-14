import { formatTime12h } from '../../context/ShopContext';
import { DayOfWeek, ShopConfig, ShopStatusResolution, TradingDay } from '../../types/barber';

const JS_DAY_TO_NAME: DayOfWeek[] = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export interface HoursRow {
  label: string;
  value: string;
  isToday: boolean;
}

const dayHours = (d: TradingDay) =>
  d.isClosed ? 'Closed' : `${formatTime12h(d.openTime)} to ${formatTime12h(d.closeTime)}`;

/** The week as rows, with neighbouring days that share their hours merged ("Wednesday to Friday"). */
export function hoursRows(tradingHours: TradingDay[]): HoursRow[] {
  const today = JS_DAY_TO_NAME[new Date().getDay()];
  const rows: { days: TradingDay[]; value: string }[] = [];
  for (const day of tradingHours) {
    const value = dayHours(day);
    const last = rows[rows.length - 1];
    if (last && last.value === value) last.days.push(day);
    else rows.push({ days: [day], value });
  }
  return rows.map(({ days, value }) => ({
    label:
      days.length === 1
        ? days[0].day
        : `${days[0].day} to ${days[days.length - 1].day}`,
    value,
    isToday: days.some((d) => d.day === today),
  }));
}

/** One sentence for today, from the shop's own status (it follows the barber's open/closed override). */
export function statusSentence(status: ShopStatusResolution): string {
  const detail = status.detailLabel.replace(/^Closes today at/, 'Open until');
  return status.isOpen ? `Open now. ${detail}.` : `Closed now. ${detail}.`;
}

/** The street and suburb for the map search and the large address line. */
export function streetAndSuburb(config: ShopConfig) {
  const street = config.addressLine
    .replace(/^Shop\s+\d+\s*\/\s*/i, '')
    .replace(/\bRd\b/, 'Road');
  const suburb = config.suburbStatePostcode.split(/\s+/)[0];
  return { street, suburb };
}

export function shopUnit(config: ShopConfig) {
  const m = config.addressLine.match(/^Shop\s+(\d+)\s*\/\s*(.*)$/i);
  if (!m) return config.addressLine.replace(/\bRd\b/, 'Road');
  return `Shop ${m[1]}, ${m[2].replace(/\bRd\b/, 'Road')}`;
}

export function mapSearchUrl(config: ShopConfig) {
  const q = `${config.addressLine.replace(/^Shop\s+\d+\s*\/\s*/i, '')} ${config.suburbStatePostcode}`;
  return `https://www.openstreetmap.org/search?query=${encodeURIComponent(q)}`;
}

export const telHref = (phone: string) => `tel:${phone.replace(/\s+/g, '')}`;

/** "Angeelako (Master Barber)" -> "Angeelako" for buttons. */
export const firstName = (name: string) => name.replace(/\s*\(.*\)\s*$/, '').split(' ')[0];

export const MAIN_ACTION = 'Book a haircut';
