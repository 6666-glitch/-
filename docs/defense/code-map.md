# 代码导览�?· 会议室预约系�?
> 答辩现场按这张图指认代码；只�?哪层做什么、哪�?AC 逼出了它"�?
## 1 目录分层

```text
会议室预约系�?
├─ src/
�? ├─ entities/       Room.ts、Booking.ts                    表结构唯一真源
�? ├─ domain/
�? �? ├─ time.ts      parseHm / isAligned / validateWindow  纯函�?�? �? ├─ rules.ts     overlaps / findConflict / canCancel / quotaReached
�? �? ├─ schemas.ts   Zod 入口校验
�? �? └─ errors.ts    错误�?�?HTTP 状态映�?+ Result
�? ├─ use-cases/      create-room / create-booking / cancel-booking / list-bookings
�? ├─ infra/          data-source.ts（唯一组装 DataSource�?�? ├─ app.ts          Fastify：身份解�?�?用例 �?响应
�? └─ server.ts       启动入口
├─ tests/             booking / rooms / persistence（走 inject）；unit/ 纯函�?└─ docs/              grill、需求文档、迭代计划、iter-01..05、trace、defense
```

依赖方向：`app.ts �?use-cases �?domain`，`use-cases �?infra �?entities`；`domain` �?import 任何上层�?infra（可单测）�?
## 2 逐轮增量的实体类与表结构

| 轮次 | 新增实体 / 字段 | 被哪�?AC 逼出�?| 自动生成的表结构要点 |
|---|---|---|---|
| iter-01 | `Room`（id / name / capacity / location / createdAt�?| AC-5.1 | `rooms` 表；`uq_room_name` 唯一索引 |
| iter-02 | `Booking`（id / roomId / userId / date / startMinute / endMinute / title / status / createdAt�?| AC-1.1、AC-1.2 | `bookings` 表；`idx_booking_room_date` 普通索引（原唯一索引�?AC-3.1 后撤掉） |
| iter-04 | `Booking.status` 取�?confirmed / cancelled | AC-3.1 | 无需改列，约定状态�?|

表结构由 `src/infra/data-source.ts` �?`synchronize: true` 按实体类生成，仓库内�?DDL、无 migration、无 `.db` 文件�?
```ts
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
```

## 3 关键文件与指认要�?
| 文件 | 指认要点 |
|---|---|
| `src/domain/rules.ts` | `overlaps` 的半开区间写法（`<` 而不�?`<=`），决定 AC-1.3 |
| `src/domain/rules.ts` | `canCancel` �?`>= 30`，决�?AC-3.2 �?AC-3.3 的分�?|
| `src/domain/time.ts` | `validateWindow` 的校验顺序（区间 �?粒度 �?开放时�?�?时长），决定错误�?|
| `src/use-cases/create-booking.ts` | `ds.transaction` �?配额复查 �?冲突复查 �?插入"，决�?AC-1.4 |
| `src/use-cases/cancel-booking.ts` | 身份校验 �?状态校�?�?截止线校验，决定 AC-3.1/3.4 |
| `src/app.ts` | `actorOf` 从请求头取身份；`sendError` 统一错误码到状态码 |




