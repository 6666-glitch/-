# 会议室预约系统（Room Booking）

《软件开发项目实训》第 5 组作品：两人小组、5 轮 ATDD 迭代、全程 agent coding。

- 形态：Web 服务（Fastify，验收测试用 `inject()` 打真实请求）
- 技术栈：TypeScript 5.9 / Node 22 / Fastify 5 / TypeORM 1.1（Code First）+ better-sqlite3 / Zod 4 / Vitest 5 / pnpm
- 业务：会议室建档 → 预约（时段冲突、粒度、开放时间、时长、每日配额）→ 取消（30 分钟截止、越权拦截）→ 当日查询

## 快速开始

```bash
pnpm install
pnpm verify                  # 类型检查 + lint + 全部测试（42 条）
pnpm start                   # 启动服务，默认 :8080，数据库 ./booking.db
```

冒烟：

```bash
curl -s localhost:8080/health
# 管理员建会议室
curl -s -X POST localhost:8080/rooms -H 'content-type: application/json' \
  -H 'x-user-id: admin-1' -H 'x-user-role: admin' \
  -d '{"name":"A101","capacity":12,"location":"实训楼3层"}'
# 成员预约
curl -s -X POST localhost:8080/bookings -H 'content-type: application/json' \
  -H 'x-user-id: u-1001' -H 'x-user-role: member' \
  -d '{"roomId":1,"title":"组会","date":"2026-12-19","start":"10:00","end":"11:00"}'
```

## 接口与错误码

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/health` | 健康检查 |
| POST | `/rooms` | 创建会议室（仅 admin） |
| POST | `/bookings` | 创建预约 |
| POST | `/bookings/:id/cancel` | 取消预约（仅本人） |
| GET | `/bookings?date=&roomId=` | 当日有效预约，按开始时间升序 |

身份由请求头 `x-user-id` + `x-user-role`（`member` / `admin`）传入——认证不在本课范围，属于外部依赖。

错误码：`UNAUTHENTICATED` 401、`FORBIDDEN` 403、`VALIDATION_ERROR` / `INVALID_TIME_RANGE` / `INVALID_TIME_GRANULARITY` / `OUT_OF_OPEN_HOURS` / `DURATION_EXCEEDED` 400、`ROOM_NOT_FOUND` / `BOOKING_NOT_FOUND` 404、`ROOM_NAME_DUPLICATED` / `ROOM_TIME_CONFLICT` / `DAILY_LIMIT_REACHED` / `BOOKING_NOT_ACTIVE` / `TOO_LATE_TO_CANCEL` 409。

## 目录

```text
src/
  entities/      Room.ts、Booking.ts        表结构唯一真源（synchronize 自动建表）
  domain/        time.ts、rules.ts、schemas.ts、errors.ts   纯规则 + Zod，不碰 IO
  use-cases/     create-room / create-booking / cancel-booking / list-bookings
  infra/         data-source.ts             DataSource 唯一组装处
  app.ts         Fastify 入口：Zod 校验 → 用例 → 响应
  server.ts      生产启动入口
tests/
  booking.test.ts rooms.test.ts persistence.test.ts  验收测试（走 inject）
  unit/           time.test.ts rules.test.ts          纯函数单元测试
docs/            grill / 需求文档 / 迭代计划 / iter-01..05 / trace / defense
```

## 验收标准（15 条业务 AC + 3 条开题 AC）

| AC | 判据 | 测试 |
|---|---|---|
| AC-1.1 | 空闲时段预约成功，记录归属本人 | `tests/booking.test.ts` |
| AC-1.2 | 时段冲突被拒（409），库内不新增 | 同上 |
| AC-1.3 | 紧邻时段（10–11 与 11–12）可预约 | 同上 |
| AC-2.1 | 非 30 分钟粒度被拒 | 同上 |
| AC-2.2 | 超出 08:00–20:00 开放时间被拒 | 同上 |
| AC-2.3 | 单次 120 分钟恰好允许、超出拒绝 | 同上 |
| AC-3.1 | 提前取消成功且时段被释放 | 同上 |
| AC-3.2 | 开始前恰好 30 分钟仍可取消 | 同上 |
| AC-3.3 | 开始前 10 分钟拒绝取消 | 同上 |
| AC-1.4 | 两人抢同一时段只成功一条 | 同上 |
| AC-3.4 | 取消他人预约被拒（403） | 同上 |
| AC-4.1 | 当日列表按开始时间升序、不含其他日期 | 同上 |
| AC-4.2 | 同日第 3 次预约被拒（上限 2） | 同上 |
| AC-5.1 | 管理员创建会议室成功，重名被拒 | `tests/rooms.test.ts` |
| AC-5.2 | 成员创建会议室被拒（403） | 同上 |

| AC-0.1/0.2/0.3 | verify 全绿 / 健康检查 / 实体自动建表且重启数据仍在 | `pnpm verify`、`tests/persistence.test.ts` |
