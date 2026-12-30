import { describe, expect, it } from 'vitest';
import { canCancel, findConflict, minutesUntil, overlaps, quotaReached } from '../../src/domain/rules';

describe('overlaps 半开区间', () => {
  it('前一场 10:00–11:00 与后一场 11:00–12:00 不重叠', () => {
    expect(overlaps({ startMinute: 600, endMinute: 660 }, { startMinute: 660, endMinute: 720 })).toBe(false);
  });

  it('10:30 开始与 10:00–11:00 重叠', () => {
    expect(overlaps({ startMinute: 600, endMinute: 660 }, { startMinute: 630, endMinute: 690 })).toBe(true);
  });

  it('完全包含也算重叠', () => {
    expect(overlaps({ startMinute: 540, endMinute: 720 }, { startMinute: 600, endMinute: 660 })).toBe(true);
  });

  it('首尾相接的反方向同样不重叠', () => {
    expect(overlaps({ startMinute: 660, endMinute: 720 }, { startMinute: 600, endMinute: 660 })).toBe(false);
  });
});

describe('findConflict', () => {
  it('找到第一条冲突的既有预约', () => {
    const existing = [
      { startMinute: 540, endMinute: 600 },
      { startMinute: 600, endMinute: 660 },
    ];
    expect(findConflict(existing, { startMinute: 630, endMinute: 690 })).toEqual({
      startMinute: 600,
      endMinute: 660,
    });
  });

  it('紧邻时不返回冲突', () => {
    expect(findConflict([{ startMinute: 600, endMinute: 660 }], { startMinute: 660, endMinute: 720 })).toBeNull();
  });
});

describe('minutesUntil / canCancel', () => {
  const booking = { date: '2026-12-19', startMinute: 630 };

  it('同日剩余分钟数', () => {
    expect(minutesUntil({ date: '2026-12-19', minute: 600 }, booking)).toBe(30);
    expect(minutesUntil({ date: '2026-12-19', minute: 620 }, booking)).toBe(10);
  });

  it('跨日按自然日差计算', () => {
    expect(minutesUntil({ date: '2026-12-18', minute: 600 }, booking)).toBe(1470);
  });

  it('恰好提前 30 分钟可取消', () => {
    expect(canCancel({ date: '2026-12-19', minute: 600 }, booking)).toBe(true);
  });

  it('提前 29 分钟不可取消', () => {
    expect(canCancel({ date: '2026-12-19', minute: 601 }, booking)).toBe(false);
  });
});

describe('quotaReached', () => {
  it('已占用 2 条视为达到上限', () => {
    expect(quotaReached(2)).toBe(true);
    expect(quotaReached(3)).toBe(true);
  });

  it('1 条未达上限', () => {
    expect(quotaReached(1)).toBe(false);
  });
});
