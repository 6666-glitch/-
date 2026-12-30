import { describe, expect, it } from 'vitest';
import {
  MAX_DURATION_MINUTES,
  OPEN_MINUTE,
  CLOSE_MINUTE,
  isAligned,
  isValidDate,
  parseHm,
  validateWindow,
} from '../../src/domain/time';

const D = '2026-12-19';

describe('parseHm', () => {
  it('合法 HH:mm 转当天分钟数', () => {
    expect(parseHm('09:30')).toBe(570);
    expect(parseHm('00:00')).toBe(0);
    expect(parseHm('23:59')).toBe(1439);
  });

  it('非法格式返回 null', () => {
    expect(parseHm('9:30')).toBeNull();
    expect(parseHm('24:00')).toBeNull();
    expect(parseHm('10:60')).toBeNull();
    expect(parseHm('')).toBeNull();
  });
});

describe('isAligned', () => {
  it('30 分钟粒度的整点/半点为真', () => {
    expect(isAligned(480)).toBe(true);
    expect(isAligned(570)).toBe(true);
  });

  it('10:15 这类偏移为假', () => {
    expect(isAligned(615)).toBe(false);
  });
});

describe('isValidDate', () => {
  it('YYYY-MM-DD 合法日期为真', () => {
    expect(isValidDate(D)).toBe(true);
    expect(isValidDate('2026-02-28')).toBe(true);
  });

  it('格式或日期不存在为假', () => {
    expect(isValidDate('2026-2-9')).toBe(false);
    expect(isValidDate('2026-02-30')).toBe(false);
  });
});

describe('validateWindow 边界', () => {
  it('恰好从开放时间开始、恰好结束于关闭时间均合法', () => {
    expect(validateWindow({ date: D, start: '08:00', end: '09:00' })).toBeNull();
    expect(validateWindow({ date: D, start: '19:00', end: '20:00' })).toBeNull();
  });

  it('早于开放时间或晚于关闭时间被拒', () => {
    expect(validateWindow({ date: D, start: '07:30', end: '08:30' })?.code).toBe('OUT_OF_OPEN_HOURS');
    expect(validateWindow({ date: D, start: '19:30', end: '20:30' })?.code).toBe('OUT_OF_OPEN_HOURS');
  });

  it('结束不晚于开始被拒', () => {
    expect(validateWindow({ date: D, start: '10:00', end: '10:00' })?.code).toBe('INVALID_TIME_RANGE');
    expect(validateWindow({ date: D, start: '11:00', end: '10:00' })?.code).toBe('INVALID_TIME_RANGE');
  });

  it('非 30 分钟粒度被拒（起点或终点任一）', () => {
    expect(validateWindow({ date: D, start: '10:15', end: '11:00' })?.code).toBe('INVALID_TIME_GRANULARITY');
    expect(validateWindow({ date: D, start: '10:00', end: '10:45' })?.code).toBe('INVALID_TIME_GRANULARITY');
  });

  it('时长恰好 120 分钟合法，超过 1 分钟即拒', () => {
    expect(validateWindow({ date: D, start: '14:00', end: '16:00' })).toBeNull();
    expect(validateWindow({ date: D, start: '14:00', end: '16:30' })?.code).toBe('DURATION_EXCEEDED');
  });

  it('常量与开放时间对得上', () => {
    expect(OPEN_MINUTE).toBe(480);
    expect(CLOSE_MINUTE).toBe(1200);
    expect(MAX_DURATION_MINUTES).toBe(120);
  });
});
