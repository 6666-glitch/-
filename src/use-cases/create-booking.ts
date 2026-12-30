import type { DataSource } from 'typeorm';
import { Room } from '../entities/Room';
import { Booking } from '../entities/Booking';
import { appError, fail, ok, type Result } from '../domain/errors';
import { createBookingInput } from '../domain/schemas';
import { findConflict, quotaReached, type Moment } from '../domain/rules';
import { parseHm, validateWindow } from '../domain/time';
import type { Actor } from './create-room';

export async function createBooking(
  ds: DataSource,
  input: unknown,
  actor: Actor,
  now: Moment,
): Promise<Result<Booking>> {
  const parsed = createBookingInput.safeParse(input);
  if (!parsed.success) {
    return fail(appError('VALIDATION_ERROR', parsed.error.issues[0]?.message ?? '参数不合法'));
  }
  const { roomId, title, date, start, end } = parsed.data;

  const windowError = validateWindow({ date, start, end });
  if (windowError) return fail(windowError);

  const room = await ds.getRepository(Room).findOne({ where: { id: roomId } });
  if (!room) return fail(appError('ROOM_NOT_FOUND', `会议室 ${roomId} 不存在`));

  const startMinute = parseHm(start) as number;
  const endMinute = parseHm(end) as number;

  try {
    // 事务内"复查配额 + 复查冲突 + 插入"，让并发抢同一时段只成功一条
    return await ds.transaction(async (manager) => {
      const bookingRepo = manager.getRepository(Booking);

      const mineToday = await bookingRepo.find({
        where: { userId: actor.id, date, status: 'confirmed' },
      });
      if (quotaReached(mineToday.length)) {
        return fail(appError('DAILY_LIMIT_REACHED', '每人每天最多预约 2 次'));
      }

      const sameRoomToday = await bookingRepo.find({
        where: { roomId, date, status: 'confirmed' },
      });
      if (findConflict(sameRoomToday, { startMinute, endMinute })) {
        return fail(appError('ROOM_TIME_CONFLICT', '该时段已被预约'));
      }

      const booking = bookingRepo.create({
        roomId,
        userId: actor.id,
        date,
        startMinute,
        endMinute,
        title,
        status: 'confirmed',
        createdAt: `${now.date}T${String(now.minute).padStart(4, '0')}`,
      });
      return ok(await bookingRepo.save(booking));
    });
  } catch {
    // uq_booking_slot 唯一索引兜底：完全重复的时段同样视为冲突
    return fail(appError('ROOM_TIME_CONFLICT', '该时段已被预约'));
  }
}
