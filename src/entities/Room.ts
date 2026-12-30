import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

/**
 * 会议室（表结构唯一真源，由 synchronize() 自动生成 rooms 表）
 * 被 AC-5.1 逼出来：管理员创建会议室；AC-5.3 的重名判据靠 uq_room_name 唯一索引兜底。
 */
@Entity('rooms')
export class Room {
  @PrimaryGeneratedColumn()
  id!: number;

  @Index('uq_room_name', { unique: true })
  @Column('varchar', { length: 50 })
  name!: string;

  @Column('integer')
  capacity!: number;

  @Column('varchar', { length: 50 })
  location!: string;

  @Column('varchar', { length: 26 })
  createdAt!: string;
}
