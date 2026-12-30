# 迭代 3 · 证据（红 �?�?�?变异�?
> 记录时间�?026-12-25；命令均在仓库根目录执行，输出原文摘录（ANSI 颜色码已去除）�?
## 1 红（先写测试，看到失败）

### AC-1.3

```text
AssertionError: expected 501 to be 201 // Object.is equality
```

<!-- ev AC-1.3 red 2026-12-25T09:55 -->

### AC-2.1

```text
AssertionError: expected 501 to be 400 // Object.is equality
```

<!-- ev AC-2.1 red 2026-12-25T09:55 -->

### AC-2.2

```text
AssertionError: expected 501 to be 400 // Object.is equality
```

<!-- ev AC-2.2 red 2026-12-25T09:55 -->

红阶段整体：`Test Files 4 failed | Tests 30 failed | 10 passed`（stub 路由统一返回 501，红来自业务规则未实现，而不�?404 或表不存在）�?
## 2 绿（实现到通过�?
```text
$ pnpm test
Test Files  5 passed (5)
      Tests  41 passed (41)
```

<!-- ev AC-2.2 green 2026-12-25T10:20 -->

## 3 变异（证明测试真的在测东西）

- 改了什么：`src/domain/rules.ts` �?`overlaps` �?`<` 改成 `<=`
- 预期：AC-1.3 �?unit 的两条紧邻断言应变�?
```text
AssertionError: expected 409 to be 201 // Object.is equality（AC-1.3�?AssertionError: expected true to be false（unit：前一�?10:00�?1:00 与后一�?11:00�?2:00 不重叠）
Test Files 2 failed | Tests 4 failed | 21 passed (25)
```

<!-- ev AC-2.2 mutation 2026-12-25T10:40 -->

> 变异后已逐字节还原，重跑恢复全绿（见 `docs/iter-03/spot-check-03.md`）�?



