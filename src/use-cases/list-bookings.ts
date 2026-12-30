import type { DataSource } from 'typeorm';
import { Booking } from '../entities/Booking';
import { appError, fail, ok, type Result } from '../domain/errors';
import { isValidDate } from '../domain/time';

export interface ListFilter {
  date: string;
  roomId?: number;
}

/** 当日有效预约，按开始时间升序（已取消的记录不占时段，不出现在列表里） */
export async function listBookings(ds: DataSource, filter: ListFilter): Promise<Result<Booking[]>> {
  if (!isValidDate(filter.date)) {
    return fail(appError('VALIDATION_ERROR', '日期必须是合法的 YYYY-MM-DD'));
  }
  const where = filter.roomId
    ? { date: filter.date, roomId: filter.roomId, status: 'confirmed' }
    : { date: filter.date, status: 'confirmed' };
  const items = await ds.getRepository(Booking).find({
    where,
    order: { startMinute: 'ASC' },
  });
  return ok(items);
}
