import type { DataSource } from 'typeorm';
import { Room } from '../entities/Room';
import { appError, fail, ok, type Result } from '../domain/errors';
import { createRoomInput } from '../domain/schemas';

export interface Actor {
  id: string;
  role: 'member' | 'admin';
}

export async function createRoom(
  ds: DataSource,
  input: unknown,
  actor: Actor,
  now: { date: string; minute: number },
): Promise<Result<Room>> {
  if (actor.role !== 'admin') {
    return fail(appError('FORBIDDEN', '只有管理员可以创建会议室'));
  }
  const parsed = createRoomInput.safeParse(input);
  if (!parsed.success) {
    return fail(appError('VALIDATION_ERROR', parsed.error.issues[0]?.message ?? '参数不合法'));
  }
  const repo = ds.getRepository(Room);
  const existing = await repo.findOne({ where: { name: parsed.data.name } });
  if (existing) {
    return fail(appError('ROOM_NAME_DUPLICATED', `会议室「${parsed.data.name}」已存在`));
  }
  const room = repo.create({
    name: parsed.data.name,
    capacity: parsed.data.capacity,
    location: parsed.data.location,
    createdAt: `${now.date}T${String(now.minute).padStart(4, '0')}`,
  });
  try {
    return ok(await repo.save(room));
  } catch {
    // 唯一索引兜底：并发同名时让第二个也落到同一个错误码
    return fail(appError('ROOM_NAME_DUPLICATED', `会议室「${parsed.data.name}」已存在`));
  }
}
