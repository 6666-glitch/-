# 迭代 4 · 证据（红 �?�?�?变异�?
> 记录时间�?026-12-26；命令均在仓库根目录执行，输出原文摘录（ANSI 颜色码已去除）�?
## 1 红（先写测试，看到失败）

### AC-2.3

```text
AssertionError: expected 501 to be 201 // Object.is equality
```

<!-- ev AC-2.3 red 2026-12-26T09:55 -->

### AC-3.1

```text
AssertionError: expected 501 to be 200 // Object.is equality
```

<!-- ev AC-3.1 red 2026-12-26T09:55 -->

### AC-3.2

```text
AssertionError: expected 501 to be 200 // Object.is equality
```

<!-- ev AC-3.2 red 2026-12-26T09:55 -->

### AC-3.3

```text
AssertionError: expected 501 to be 409 // Object.is equality
```

<!-- ev AC-3.3 red 2026-12-26T09:55 -->

红阶段整体：`Test Files 4 failed | Tests 30 failed | 10 passed`（stub 路由统一返回 501，红来自业务规则未实现，而不�?404 或表不存在）�?
## 2 绿（实现到通过�?
```text
$ pnpm test
Test Files  5 passed (5)
      Tests  41 passed (41)
```

<!-- ev AC-3.3 green 2026-12-26T10:20 -->

## 3 变异（证明测试真的在测东西）

- 改了什么：`src/domain/rules.ts` �?`canCancel` �?`>= CANCEL_DEADLINE_MINUTES` 改成 `> CANCEL_DEADLINE_MINUTES`
- 预期：AC-3.2 �?unit「恰好提�?30 分钟可取消」应变红

```text
AssertionError: expected 409 to be 200 // Object.is equality（AC-3.2�?AssertionError: expected false to be true（unit：恰好提�?30 分钟可取消）
Test Files 2 failed | Tests 2 failed | 23 passed (25)
```

<!-- ev AC-3.3 mutation 2026-12-26T10:40 -->

> 变异后已逐字节还原，重跑恢复全绿（见 `docs/iter-04/spot-check-04.md`）�?



