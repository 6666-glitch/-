import { appError, type AppError } from './errors';

/** 开放时间 08:00–20:00；粒度 30 分钟；单次最长 120 分钟（均来自 PRD §4.3 暂定值） */
export const OPEN_MINUTE = 8 * 60;
export const CLOSE_MINUTE = 20 * 60;
export const SLOT_MINUTES = 30;
export const MAX_DURATION_MINUTES = 120;

export interface TimeWindow {
  date: string;
  start: string;
  end: string;
}

/** 'HH:mm' → 当天第几分钟；格式不合法返回 null */
export function parseHm(text: string): number | null {
  const m = /^([01][0-9]|2[0-3]):([0-5][0-9])$/.exec(text);
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}

export function isAligned(minute: number): boolean {
  return minute % SLOT_MINUTES === 0;
}

export function isValidDate(text: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const [y, mo, d] = text.split('-').map(Number);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}

export function formatHm(minute: number): string {
  return `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;
}

/** 校验时间窗：长度 / 粒度 / 区间正向 / 开放时间 / 最长时长。合法返回 null */
export function validateWindow(input: TimeWindow): AppError | null {
  if (!isValidDate(input.date)) {
    return appError('VALIDATION_ERROR', '日期必须是合法的 YYYY-MM-DD');
  }
  const start = parseHm(input.start);
  const end = parseHm(input.end);
  if (start === null || end === null) {
    return appError('VALIDATION_ERROR', '时间必须是 HH:mm 格式');
  }
  if (end <= start) {
    return appError('INVALID_TIME_RANGE', '结束时间必须晚于开始时间');
  }
  if (!isAligned(start) || !isAligned(end)) {
    return appError('INVALID_TIME_GRANULARITY', '预约时间须落在 30 分钟粒度上');
  }
  if (start < OPEN_MINUTE || end > CLOSE_MINUTE) {
    return appError('OUT_OF_OPEN_HOURS', '预约须在 08:00–20:00 的开放时间内');
  }
  if (end - start > MAX_DURATION_MINUTES) {
    return appError('DURATION_EXCEEDED', '单次预约不得超过 120 分钟');
  }
  return null;
}
