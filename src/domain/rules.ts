export const CANCEL_DEADLINE_MINUTES = 30;
export const DAILY_QUOTA = 2;

export interface Slot {
  startMinute: number;
  endMinute: number;
}

export interface Moment {
  date: string;
  minute: number;
}

/** 半开区间 [start, end) 是否重叠：前一场 10:00–11:00 与后一场 11:00–12:00 不算冲突 */
export function overlaps(a: Slot, b: Slot): boolean {
  return a.startMinute < b.endMinute && b.startMinute < a.endMinute;
}

export function findConflict(existing: Slot[], candidate: Slot): Slot | null {
  for (const slot of existing) {
    if (overlaps(slot, candidate)) return slot;
  }
  return null;
}

function dayIndex(date: string): number {
  const [y, m, d] = date.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000);
}

/** 距预约开始还有几分钟（按自然日差 × 1440 + 分钟差） */
export function minutesUntil(now: Moment, booking: { date: string; startMinute: number }): number {
  return (dayIndex(booking.date) - dayIndex(now.date)) * 1440 + booking.startMinute - now.minute;
}

export function canCancel(now: Moment, booking: { date: string; startMinute: number }): boolean {
  return minutesUntil(now, booking) >= CANCEL_DEADLINE_MINUTES;
}

export function quotaReached(confirmedCount: number): boolean {
  return confirmedCount >= DAILY_QUOTA;
}
