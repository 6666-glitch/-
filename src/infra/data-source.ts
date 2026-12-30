import { DataSource } from 'typeorm';
import { Room } from '../entities/Room';
import { Booking } from '../entities/Booking';

/**
 * 唯一的 DataSource 组装处：每轮新增实体类只改 entities 数组，
 * 表结构由 synchronize() 按实体类自动生成（不手写 DDL、不做 migration）。
 */
export function createDataSource(database = ':memory:'): DataSource {
  return new DataSource({
    type: 'better-sqlite3',
    database,
    entities: [Room, Booking],
    synchronize: true,
    dropSchema: false,
    logging: false,
  });
}
