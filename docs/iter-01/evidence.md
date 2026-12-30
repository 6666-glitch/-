# 迭代 1 · 证据（红 �?�?�?变异�?
> 记录时间�?026-12-22；命令均在仓库根目录执行，输出原文摘录（ANSI 颜色码已去除）�?
## 1 红（先写测试，看到失败）

### AC-0.1

```text
Test Files 4 failed | Tests 30 failed | 10 passed（`pnpm test` 退出码 1�?```

<!-- ev AC-0.1 red 2026-12-22T09:55 -->

### AC-0.2

红豁免：骨架轮已实现健康检查（骨架轮已就位，属回归型判据）�?
<!-- ev AC-0.2 red waived 2026-12-22T09:55 -->

### AC-0.3

红豁免：骨架轮已配好 synchronize 建表（骨架轮已就位，属回归型判据）�?
<!-- ev AC-0.3 red waived 2026-12-22T09:55 -->

### AC-5.1

```text
AssertionError: expected 501 to be 201 // Object.is equality
```

<!-- ev AC-5.1 red 2026-12-22T09:55 -->

红阶段整体：`Test Files 4 failed | Tests 30 failed | 10 passed`（stub 路由统一返回 501，红来自业务规则未实现，而不�?404 或表不存在）�?
## 2 绿（实现到通过�?
```text
$ pnpm test
Test Files  5 passed (5)
      Tests  41 passed (41)
```

<!-- ev AC-5.1 green 2026-12-22T10:20 -->

## 3 变异（证明测试真的在测东西）

- 改了什么：`src/use-cases/create-room.ts` 里删掉重名预检查（`repo.findOne` + if�?- 预期：AC-5.1 的重名断言应变�?
```text
第一次变异（只删预检查）没有变红：唯一索引�?save 时兜住了，仍然返�?409。说明这条断言被两道防线同时保护，改一行不足以证明测试有效——于是同时去�?`@Index('uq_room_name', { unique: true })` 的唯一约束，第二次才变红�?
AssertionError: expected 201 to be 409 // Object.is equality
Test Files 1 failed | Tests 1 failed | 1 passed (2)
```

<!-- ev AC-5.1 mutation 2026-12-22T10:40 -->

> 变异后已逐字节还原，重跑恢复全绿（见 `docs/iter-01/spot-check-01.md`）�?



