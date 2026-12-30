import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';

type App = Awaited<ReturnType<typeof createApp>>;

const ADMIN = { 'x-user-id': 'admin-1', 'x-user-role': 'admin' };
const MEMBER = { 'x-user-id': 'u-1001', 'x-user-role': 'member' };

let app: App;

beforeEach(async () => {
  app = await createApp(':memory:', { now: () => ({ date: '2026-12-19', minute: 540 }) });
});

afterEach(async () => {
  await app.close();
});

interface JsonResponse {
  statusCode: number;
  json<T = unknown>(): T;
}

const create = (headers: Record<string, string>, payload: Record<string, unknown>) =>
  app.inject({ method: 'POST', url: '/rooms', headers, payload }) as unknown as Promise<JsonResponse>;

describe('US-5 会议室管理', () => {
  it('AC-5.1 管理员创建会议室成功，重名被拒 @ac AC-5.1', async () => {
    const res = await create(ADMIN, { name: 'A101', capacity: 12, location: '实训楼 3 层' });
    expect(res.statusCode).toBe(201);
    const body = res.json() as { id: number; name: string; capacity: number };
    expect(typeof body.id).toBe('number');
    expect(body.name).toBe('A101');
    expect(body.capacity).toBe(12);

    const dup = await create(ADMIN, { name: 'A101', capacity: 20, location: '实训楼 5 层' });
    expect(dup.statusCode).toBe(409);
    expect(dup.json<{ code: string }>().code).toBe('ROOM_NAME_DUPLICATED');
  });

  it('AC-5.2 成员创建会议室被拒 @ac AC-5.2', async () => {
    const res = await create(MEMBER, { name: 'B201', capacity: 8, location: '实训楼 2 层' });
    expect(res.statusCode).toBe(403);
    expect((res.json() as { code: string }).code).toBe('FORBIDDEN');
  });


});
