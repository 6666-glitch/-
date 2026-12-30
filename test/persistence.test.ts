import { afterEach, describe, expect, it } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from '../src/app';

const ADMIN = { 'x-user-id': 'admin-1', 'x-user-role': 'admin' };
const MEMBER = { 'x-user-id': 'u-1001', 'x-user-role': 'member' };
const NOW = { date: '2026-12-19', minute: 540 };

const dirs: string[] = [];

afterEach(() => {
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

describe('AC-0.3 实体类自动建表且重启后数据仍在', () => {
  it('关掉 DataSource 重开后，预约记录还在 @ac AC-0.3', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'booking-'));
    dirs.push(dir);
    const dbFile = join(dir, 'booking.db');

    const app1 = await createApp(dbFile, { now: () => NOW });
    const room = await app1.inject({
      method: 'POST',
      url: '/rooms',
      headers: ADMIN,
      payload: { name: 'A101', capacity: 12, location: '实训楼 3 层' },
    });
    const roomId = (room.json() as { id: number }).id;
    const booked = await app1.inject({
      method: 'POST',
      url: '/bookings',
      headers: MEMBER,
      payload: { roomId, title: '组会', date: NOW.date, start: '10:00', end: '11:00' },
    });
    expect(booked.statusCode).toBe(201);
    await app1.close();

    const app2 = await createApp(dbFile, { now: () => NOW });
    const list = await app2.inject({
      method: 'GET',
      url: `/bookings?date=${NOW.date}&roomId=${roomId}`,
      headers: MEMBER,
    });
    expect(list.statusCode).toBe(200);
    expect((list.json() as { items: unknown[] }).items.length).toBe(1);
    await app2.close();
  });

  it('AC-0.2 健康检查可用 @ac AC-0.2', async () => {
    const app = await createApp(':memory:', { now: () => NOW });
    const res = await app.inject({ method: 'GET', url: '/health' });
    expect(res.statusCode).toBe(200);
    expect((res.json() as { status: string }).status).toBe('ok');
    await app.close();
  });
});
