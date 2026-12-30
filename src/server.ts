import { createApp } from './app';

const port = Number(process.env.PORT ?? 8080);
const dbFile = process.env.DB_FILE ?? './booking.db';

const app = await createApp(dbFile);
await app.listen({ port, host: '0.0.0.0' });
console.log(`会议室预约服务已启动：http://localhost:${port} （数据库：${dbFile}）`);
