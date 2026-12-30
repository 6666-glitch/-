# 复盘 · 第 1 轮（2026-12-22）

1. **卡点与解法**：`pnpm add typeorm` 之后 `pnpm verify` 直接红在 typeorm 的类型导入上（module/moduleResolution 与 vitest 默认不一致）；解法是按 Vitest 默认改成 ESNext + Bundler，没有退回 emitDecoratorMetadata。

2. **代价**：本轮只建了 Room，没做预约；房间建好但没人能用，演示只能 curl。

3. **下轮候选**：下轮候选：AC-1.1 主链路（必须）；顺带把健康检查与重启数据仍在沉淀进 README 冒烟。

> 三行各一句，不写整体顺利。连续两轮重复的卡点（第 2、4 轮的唯一索引问题）已沉淀进 `AGENTS.md` 的项目补充规则。
