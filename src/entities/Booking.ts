import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

/**
 * 预约记录（由 synchronize() 自动生成 bookings 表）
 * 被 AC-1.1 逼出来；时间一律存"当天第几分钟"（整数），避免时区与字符串比较问题。
 * 注：最初按 (roomId,date,startMinute) 建了唯一索引，AC-3.1 跑红——已取消的记录仍占着唯一键，
 * 时段无法被二次预约；改为普通索引 + 事务内冲突复查（唯一性由用例保证，见 evidence.md）。
 */
@Entity('bookings')
@Index('idx_booking_room_date', ['roomId', 'date'])
export class Booking {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('integer')
  roomId!: number;

  @Column('varchar', { length: 50 })
  userId!: string;

  @Column('varchar', { length: 10 })
  date!: string;

  @Column('integer')
  startMinute!: number;

  @Column('integer')
  endMinute!: number;

  @Column('varchar', { length: 50 })
  title!: string;

  @Column('varchar', { length: 10 })
  status!: string; // confirmed | cancelled

  @Column('varchar', { length: 26 })
  createdAt!: string;
}
