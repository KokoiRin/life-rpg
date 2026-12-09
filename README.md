# Life RPG · 客户端技能树 (v0.6)

一款轻量、无压力、真正树形结构的个人成长 Web 应用。当前版本聚焦 **客户端工程师上→下经典 RPG 天赋树**，零外围大框、零连线交叉、一屏铺开。

- **在线体验**：https://kokoirin.github.io/life-rpg/

## 核心特性 (v0.6)

- **经典上→下无框天赋树（39 枚原子技能 · 12 条成长枝叶）**：由总根 `客户端` 向下延伸 `语言与底层`、`界面与体验`、`数据与性能`、`架构与工程` 四大主干，采用纯数学确定性树布局算法（[layout.ts](file:///Users/guoysh/.gemini/antigravity/scratch/life-rpg/src/domain/layout.ts)），树枝始终清晰可见、永不交叉。
- **5 阶段职业远景旅途**：`入门上手 → 独立交付 → 性能攻坚 → 架构工程 → 深度引领`，点选任意阶段或节点即可沿树枝高亮完整成长路径。
- **极简手账抽屉**：一键切换 `未接触 / 在练 / 已掌握`，支持上级节点、向下分支与相关联动技能跳转，以及完全可选的随手小记。
- **纯本地存档与 JSON 导入导出**：所有个人进度仅保存在浏览器本地（`schemaVersion: 6`），公开仓库不含任何个人隐私信息。

## 技术栈与工程实践

- **框架与构建**：Vite 6 + React 19 + TypeScript (strict) + Tailwind CSS v4
- **状态与存档**：Zustand + 版本化 `localStorage` 持久化
- **工程门禁**：ESLint 10 + Prettier + TypeScript + Vitest（78 个单元测试，含树完整性与确定性布局坐标校验）+ GitHub Actions 自动部署

```bash
npm install
npm run dev
npm run lint && npm run format:check && npm run typecheck && npm run test && npm run build
```
