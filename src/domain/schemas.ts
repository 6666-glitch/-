import { z } from 'zod';

export const createRoomInput = z.object({
  name: z.string().trim().min(1, '名称不能为空').max(50, '名称最长 50 字'),
  capacity: z.number().int('容量必须是整数').min(1, '容量至少 1').max(200, '容量最多 200'),
  location: z.string().trim().min(1, '位置不能为空').max(50, '位置最长 50 字'),
});

export const createBookingInput = z.object({
  roomId: z.number().int('roomId 必须是整数').positive('roomId 必须为正'),
  title: z.string().trim().min(1, '主题不能为空').max(50, '主题最长 50 字'),
  date: z.string(),
  start: z.string(),
  end: z.string(),
});

export const cancelBookingInput = z.object({
  id: z.number().int().positive(),
});

export const listBookingsQuery = z.object({
  date: z.string(),
  roomId: z.coerce.number().int().positive().optional(),
});

export type CreateRoomInput = z.infer<typeof createRoomInput>;
export type CreateBookingInput = z.infer<typeof createBookingInput>;
export type ListBookingsQuery = z.infer<typeof listBookingsQuery>;
