// Default available time slots for booking
// Single source of truth — import this everywhere instead of hardcoding
export const DEFAULT_TIMES = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'];

/**
 * Format a Date object as YYYY-MM-DD in the local timezone (not UTC).
 * Always use this instead of `date.toISOString().split('T')[0]` which
 * converts to UTC first and can produce a wrong date near midnight.
 */
export function toLocalDateString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
