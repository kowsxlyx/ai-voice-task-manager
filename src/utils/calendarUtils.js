export function dateKey(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function startOfDay(value) {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
}

export function startOfWeek(value) {
  const date = startOfDay(value);
  date.setDate(date.getDate() - date.getDay());
  return date;
}

export function addDays(value, amount) {
  const date = new Date(value);
  date.setDate(date.getDate() + amount);
  return date;
}

export function monthGrid(value) {
  const year = value.getFullYear();
  const month = value.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const dayCount = new Date(year, month + 1, 0).getDate();
  const cells = Math.ceil((firstWeekday + dayCount) / 7) * 7;
  return Array.from({ length: cells }, (_, index) => new Date(year, month, index - firstWeekday + 1));
}

export function shiftPeriod(value, view, amount) {
  const date = new Date(value);
  if (view === 'month') date.setMonth(date.getMonth() + amount, 1);
  else date.setDate(date.getDate() + (view === 'week' ? 7 : 1) * amount);
  return date;
}

export function formatTime(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Time not set' : date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function formatDate(value, options = { weekday: 'short', month: 'short', day: 'numeric' }) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Date not set' : date.toLocaleDateString([], options);
}
