import Fastify, { type FastifyReply, type FastifyRequest } from 'fastify';
import { createDataSource } from './infra/data-source';
import type { Moment } from './domain/rules';
import { appError, type AppError } from './domain/errors';
import { listBookingsQuery } from './domain/schemas';
import { createRoom, type Actor } from './use-cases/create-room';
import { createBooking } from './use-cases/create-booking';
import { cancelBooking } from './use-cases/cancel-booking';
import { listBookings } from './use-cases/list-bookings';

export interface AppOptions {
  /** 可注入时钟，验收测试用它固定"现在"，真实服务用系统时间 */
  now?: () => Moment;
}

function systemNow(): Moment {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    minute: d.getHours() * 60 + d.getMinutes(),
  };
}

export async function createApp(database = ':memory:', options: AppOptions = {}) {
  const ds = createDataSource(database);
  await ds.initialize();
  const clock = options.now ?? systemNow;

  const app = Fastify({ logger: false });

  const actorOf = (request: FastifyRequest): Actor | null => {
    const id = request.headers['x-user-id'];
    const role = request.headers['x-user-role'];
    if (typeof id !== 'string' || id.length === 0) return null;
    if (role !== 'admin' && role !== 'member') return null;
    return { id, role };
  };

  const sendError = (reply: FastifyReply, error: AppError) =>
    reply.code(error.status).send({ code: error.code, message: error.message });

  app.get('/health', async () => ({ status: 'ok' }));

  // 会议室：创建（AC-5.1 / 5.2 / 5.3）
  app.post('/rooms', async (request, reply) => {
    const actor = actorOf(request);
    if (!actor) return sendError(reply, appError('UNAUTHENTICATED', '缺少 X-User-Id / X-User-Role'));
    const result = await createRoom(ds, request.body, actor, clock());
    if (!result.ok) return sendError(reply, result.error);
    return reply.code(201).send(result.value);
  });

  // 预约：创建（AC-1.x / 2.x / 4.2 / 5.3）
  app.post('/bookings', async (request, reply) => {
    const actor = actorOf(request);
    if (!actor) return sendError(reply, appError('UNAUTHENTICATED', '缺少 X-User-Id / X-User-Role'));
    const result = await createBooking(ds, request.body, actor, clock());
    if (!result.ok) return sendError(reply, result.error);
    return reply.code(201).send(result.value);
  });

  // 预约：取消（AC-3.x）
  app.post('/bookings/:id/cancel', async (request, reply) => {
    const actor = actorOf(request);
    if (!actor) return sendError(reply, appError('UNAUTHENTICATED', '缺少 X-User-Id / X-User-Role'));
    const id = Number((request.params as { id: string }).id);
    if (!Number.isInteger(id) || id <= 0) {
      return sendError(reply, appError('VALIDATION_ERROR', '预约 id 必须是正整数'));
    }
    const result = await cancelBooking(ds, id, actor, clock());
    if (!result.ok) return sendError(reply, result.error);
    return reply.code(200).send(result.value);
  });

  // 预约：当日列表（AC-4.1）
  app.get('/bookings', async (request, reply) => {
    const parsed = listBookingsQuery.safeParse(request.query);
    if (!parsed.success) {
      return sendError(reply, appError('VALIDATION_ERROR', parsed.error.issues[0]?.message ?? '参数不合法'));
    }
    const result = await listBookings(ds, parsed.data);
    if (!result.ok) return sendError(reply, result.error);
    return reply.code(200).send({ items: result.value });
  });

  app.addHook('onClose', async () => {
    await ds.destroy();
  });

  return app;
}
