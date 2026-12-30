import type { DataSource } from 'typeorm';
import { Booking } from '../entities/Booking';
import { appError, fail, ok, type Result } from '../domain/errors';
import { canCancel, type Moment } from '../domain/rules';
import type { Actor } from './create-room';

export async function cancelBooking(
  ds: DataSource,
  bookingId: number,
  actor: Actor,
  now: Moment,
): Promise<Result<Booking>> {
  const repo = ds.getRepository(Booking);
  const booking = await repo.findOne({ where: { id: bookingId } });
  if (!booking) return fail(appError('BOOKING_NOT_FOUND', `预约 ${bookingId} 不存在`));
  if (booking.userId !== actor.id) {
    return fail(appError('FORBIDDEN', '只能取消自己提交的预约'));
  }
  if (booking.status !== 'confirmed') {
    return fail(appError('BOOKING_NOT_ACTIVE', '该预约已取消'));
  }
  if (!canCancel(now, booking)) {
    return fail(appError('TOO_LATE_TO_CANCEL', '离开场不足 30 分钟，无法取消'));
  }
  booking.status = 'cancelled';
  return ok(await repo.save(booking));
}
