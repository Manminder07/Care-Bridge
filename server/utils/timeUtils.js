// Dates are YYYY-MM-DD strings, times are HH:mm strings, all in clinic local time.
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

const parts = (dateStr) => dateStr.split('-').map(Number);
const minutes = (timeStr) => {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
};
const toTime = (totalMinutes) => {
  const h = Math.floor(totalMinutes / 60) % 24;
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

export const isValidDateString = (value) => {
  if (typeof value !== 'string' || !DATE_RE.test(value)) return false;
  const [y, m, d] = parts(value);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
};

export const isValidTimeString = (value) =>
  typeof value === 'string' && TIME_RE.test(value);

export const dayOfWeekIndex = (dateStr) => {
  const [y, m, d] = parts(dateStr);
  return new Date(y, m - 1, d).getDay();
};

export const compareTimes = (a, b) => minutes(a) - minutes(b);

export const addMinutes = (timeStr, amount) => toTime(minutes(timeStr) + amount);

export const buildSlots = (startTime, endTime, durationMinutes) => {
  const slots = [];
  let cursor = minutes(startTime);
  const end = minutes(endTime);
  while (cursor + durationMinutes <= end) {
    const start = toTime(cursor);
    cursor += durationMinutes;
    slots.push({ startTime: start, endTime: toTime(cursor) });
  }
  return slots;
};

export const isPastSlot = (dateStr, timeStr, now = new Date()) => {
  const [y, m, d] = parts(dateStr);
  const [hh, mm] = timeStr.split(':').map(Number);
  return new Date(y, m - 1, d, hh, mm).getTime() <= now.getTime();
};

export const isWithinBookingWindow = (dateStr, now = new Date(), days = 30) => {
  const [y, m, d] = parts(dateStr);
  const target = new Date(y, m - 1, d);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const lastDay = new Date(today);
  lastDay.setDate(lastDay.getDate() + days);
  return target >= today && target <= lastDay;
};

export const isSameOrAfterDate = (dateStr, now = new Date()) => {
  const [y, m, d] = parts(dateStr);
  const target = new Date(y, m - 1, d);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return target >= today;
};

export const todayISOString = (now = new Date()) =>
  `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

export const firstOfMonthISOString = (now = new Date()) =>
  `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;