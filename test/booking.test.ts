import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';

type App = Awaited<ReturnType<typeof createApp>>;

const D1 = '2026-12-19';
const NOW = { date: D1, minute: 9 * 60 };

const ADMIN = { 'x-user-id': 'admin-1', 'x-user-role': 'admin' };
const member = (id: string) => ({ 'x-user-id': id, 'x-user-role': 'member' });

let app: App;

beforeEach(async () => {
  NOW.date = D1;
  NOW.minute = 9 * 60;
  app = await createApp(':memory:', { now: () => NOW });
});

afterEach(async () => {
  await app.close();
});

async function seedRoom(name = 'A101'): Promise<number> {
  const res = await app.inject({
    method: 'POST',
    url: '/rooms',
    headers: ADMIN,
    payload: { name, capacity: 12, location: '实训楼 3 层' },
  });
  expect(res.statusCode).toBe(201);
  return (res.json() as { id: number }).id;
}

async function book(
  user: string,
  roomId: number,
  start: string,
  end: string,
  date = D1,
) {
  return app.inject({
    method: 'POST',
    url: '/bookings',
    headers: member(user),
    payload: { roomId, title: '组会', date, start, end },
  });
}

describe('US-1 预约会议室', () => {
  it('AC-1.1 空闲时段预约成功 @ac AC-1.1', async () => {
    const roomId = await seedRoom();
    const res = await book('u-1001', roomId, '10:00', '11:00');
    expect(res.statusCode).toBe(201);
    const body = res.json() as { id: number; status: string; userId: string; startMinute: number };
    expect(typeof body.id).toBe('number');
    expect(body.status).toBe('confirmed');
    expect(body.userId).toBe('u-1001');
    expect(body.startMinute).toBe(600);
  });

  it('AC-1.2 时段冲突被拒 @ac AC-1.2', async () => {
    const roomId = await seedRoom();
    expect((await book('u-1001', roomId, '10:00', '11:00')).statusCode).toBe(201);
    const second = await book('u-1002', roomId, '10:30', '11:30');
    expect(second.statusCode).toBe(409);
    expect((second.json() as { code: string }).code).toBe('ROOM_TIME_CONFLICT');
    const list = await app.inject({
      method: 'GET',
      url: `/bookings?date=${D1}&roomId=${roomId}`,
      headers: member('u-1009'),
    });
    expect((list.json() as { items: unknown[] }).items.length).toBe(1);
  });

  it('AC-1.3 紧邻时段可预约（半开区间） @ac AC-1.3', async () => {
    const roomId = await seedRoom();
    expect((await book('u-1001', roomId, '10:00', '11:00')).statusCode).toBe(201);
    const next = await book('u-1002', roomId, '11:00', '12:00');
    expect(next.statusCode).toBe(201);
  });
});

describe('US-2 时间规则校验', () => {
  it('AC-2.1 非 30 分钟粒度被拒 @ac AC-2.1', async () => {
    const roomId = await seedRoom();
    const res = await book('u-1001', roomId, '10:15', '11:00');
    expect(res.statusCode).toBe(400);
    expect((res.json() as { code: string }).code).toBe('INVALID_TIME_GRANULARITY');
  });

  it('AC-2.2 超出开放时间被拒 @ac AC-2.2', async () => {
    const roomId = await seedRoom();
    const res = await book('u-1001', roomId, '19:30', '20:30');
    expect(res.statusCode).toBe(400);
    expect((res.json() as { code: string }).code).toBe('OUT_OF_OPEN_HOURS');
  });

  it('AC-2.3 单次 120 分钟上限（恰好允许 / 超出拒绝） @ac AC-2.3', async () => {
    const roomId = await seedRoom();
    expect((await book('u-1001', roomId, '14:00', '16:00')).statusCode).toBe(201);
    const tooLong = await book('u-1002', roomId, '16:00', '19:00');
    expect(tooLong.statusCode).toBe(400);
    expect((tooLong.json() as { code: string }).code).toBe('DURATION_EXCEEDED');
  });
});

describe('US-3 取消预约', () => {
  async function createBooking(user = 'u-1001', start = '14:00', end = '15:00') {
    const roomId = await seedRoom();
    const res = await book(user, roomId, start, end);
    expect(res.statusCode).toBe(201);
    return { id: (res.json() as { id: number }).id, roomId };
  }

  const cancel = (user: string, id: number) =>
    app.inject({ method: 'POST', url: `/bookings/${id}/cancel`, headers: member(user) });

  it('AC-3.1 提前取消成功并释放时段 @ac AC-3.1', async () => {
    const { id, roomId } = await createBooking();
    const res = await cancel('u-1001', id);
    expect(res.statusCode).toBe(200);
    expect((res.json() as { status: string }).status).toBe('cancelled');
    const other = await book('u-1002', roomId, '14:00', '15:00');
    expect(other.statusCode).toBe(201);
  });

  it('AC-3.2 开始前恰好 30 分钟仍可取消 @ac AC-3.2', async () => {
    NOW.minute = 10 * 60;
    const { id } = await createBooking('u-1001', '10:30', '11:00');
    const res = await cancel('u-1001', id);
    expect(res.statusCode).toBe(200);
  });

  it('AC-3.3 开始前 10 分钟拒绝取消 @ac AC-3.3', async () => {
    NOW.minute = 10 * 60 + 20;
    const { id } = await createBooking('u-1001', '10:30', '11:00');
    const res = await cancel('u-1001', id);
    expect(res.statusCode).toBe(409);
    expect((res.json() as { code: string }).code).toBe('TOO_LATE_TO_CANCEL');
  });

  it('AC-3.4 取消他人预约被拒 @ac AC-3.4', async () => {
    const { id } = await createBooking('u-1001');
    const res = await cancel('u-1002', id);
    expect(res.statusCode).toBe(403);
    expect((res.json() as { code: string }).code).toBe('FORBIDDEN');
  });
});

describe('US-4 查询、配额与并发', () => {
  it('AC-4.1 当日列表按开始时间升序且不含其他日期 @ac AC-4.1', async () => {
    const roomId = await seedRoom();
    expect((await book('u-1001', roomId, '14:00', '15:00')).statusCode).toBe(201);
    expect((await book('u-1002', roomId, '09:00', '10:00')).statusCode).toBe(201);
    expect((await book('u-1003', roomId, '09:00', '10:00', '2026-12-20')).statusCode).toBe(201);
    const res = await app.inject({
      method: 'GET',
      url: `/bookings?date=${D1}&roomId=${roomId}`,
      headers: member('u-1009'),
    });
    expect(res.statusCode).toBe(200);
    const items = (res.json() as { items: { startMinute: number }[] }).items;
    expect(items.map((b) => b.startMinute)).toEqual([540, 840]);
  });

  it('AC-4.2 同日第 3 次预约被拒（每日上限 2） @ac AC-4.2', async () => {
    const roomId = await seedRoom();
    expect((await book('u-1001', roomId, '09:00', '10:00')).statusCode).toBe(201);
    expect((await book('u-1001', roomId, '11:00', '12:00')).statusCode).toBe(201);
    const third = await book('u-1001', roomId, '13:00', '14:00');
    expect(third.statusCode).toBe(409);
    expect((third.json() as { code: string }).code).toBe('DAILY_LIMIT_REACHED');
    const list = await app.inject({
      method: 'GET',
      url: `/bookings?date=${D1}&roomId=${roomId}`,
      headers: member('u-1009'),
    });
    expect((list.json() as { items: unknown[] }).items.length).toBe(2);
  });

  it('AC-1.4 两人抢同一时段只成功一条 @ac AC-1.4', async () => {
    const roomId = await seedRoom();
    const [a, b] = await Promise.all([
      book('u-2001', roomId, '10:00', '11:00'),
      book('u-2002', roomId, '10:00', '11:00'),
    ]);
    const codes = [a.statusCode, b.statusCode].sort();
    expect(codes).toEqual([201, 409]);
    const list = await app.inject({
      method: 'GET',
      url: `/bookings?date=${D1}&roomId=${roomId}`,
      headers: member('u-1009'),
    });
    expect((list.json() as { items: unknown[] }).items.length).toBe(1);
  });
});
