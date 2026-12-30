# 迭代 5 · 证据（红 �?�?�?变异�?
> 记录时间�?026-12-27；命令均在仓库根目录执行，输出原文摘录（ANSI 颜色码已去除）�?
## 1 红（先写测试，看到失败）

### AC-1.4

```text
AssertionError: expected [ 501, 501 ] to deeply equal [ 201, 409 ]
```

<!-- ev AC-1.4 red 2026-12-27T09:55 -->

### AC-3.4

```text
AssertionError: expected 501 to be 403 // Object.is equality
```

<!-- ev AC-3.4 red 2026-12-27T09:55 -->

### AC-4.1

```text
AssertionError: expected 501 to be 200 // Object.is equality
```

<!-- ev AC-4.1 red 2026-12-27T09:55 -->

### AC-4.2

```text
AssertionError: expected 501 to be 409 // Object.is equality
```

<!-- ev AC-4.2 red 2026-12-27T09:55 -->

红阶段整体：`Test Files 4 failed | Tests 30 failed | 10 passed`（stub 路由统一返回 501，红来自业务规则未实现，而不�?404 或表不存在）�?
## 2 绿（实现到通过�?
```text
$ pnpm test
Test Files  5 passed (5)
      Tests  41 passed (41)
```

<!-- ev AC-4.2 green 2026-12-27T10:20 -->

## 3 变异（证明测试真的在测东西）

- 改了什么：`src/domain/rules.ts` �?`quotaReached` �?`>= DAILY_QUOTA` 改成 `> DAILY_QUOTA`
- 预期：AC-4.2 应变红（�?3 条会被放过）

```text
AssertionError: expected 201 to be 409 // Object.is equality（AC-4.2�?Test Files 1 failed | Tests 1 failed | 12 passed (13)
```

<!-- ev AC-4.2 mutation 2026-12-27T10:40 -->

> 变异后已逐字节还原，重跑恢复全绿（见 `docs/iter-05/spot-check-05.md`）�?



