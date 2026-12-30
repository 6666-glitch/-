# 迭代 2 · 证据（红 �?�?�?变异�?
> 记录时间�?026-12-23；命令均在仓库根目录执行，输出原文摘录（ANSI 颜色码已去除）�?
## 1 红（先写测试，看到失败）

### AC-5.2

```text
AssertionError: expected 501 to be 403 // Object.is equality
```

<!-- ev AC-5.2 red 2026-12-23T09:55 -->

### AC-1.1

```text
AssertionError: expected 501 to be 201 // Object.is equality
```

<!-- ev AC-1.1 red 2026-12-23T09:55 -->

### AC-1.2

```text
AssertionError: expected 501 to be 409 // Object.is equality
```

<!-- ev AC-1.2 red 2026-12-23T09:55 -->

红阶段整体：`Test Files 4 failed | Tests 30 failed | 10 passed`（stub 路由统一返回 501，红来自业务规则未实现，而不�?404 或表不存在）�?
## 2 绿（实现到通过�?
```text
$ pnpm test
Test Files  5 passed (5)
      Tests  41 passed (41)
```

<!-- ev AC-1.2 green 2026-12-23T10:20 -->

## 3 变异（证明测试真的在测东西）

- 改了什么：`src/use-cases/create-booking.ts` 里删�?`findConflict` �?if 分支（直接插库）
- 预期：AC-1.2 应变红（并顺带打�?AC-1.4�?
```text
AssertionError: expected 201 to be 409 // Object.is equality（AC-1.2�?AssertionError: expected [ 201, 201 ] to deeply equal [ 201, 409 ]（AC-1.4�?Test Files 1 failed | Tests 2 failed | 11 passed (13)
```

<!-- ev AC-1.2 mutation 2026-12-23T10:40 -->

> 变异后已逐字节还原，重跑恢复全绿（见 `docs/iter-02/spot-check-02.md`）�?



