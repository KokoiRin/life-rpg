# Life RPG · 日光成长地图 (v0.4)

一款轻量、无压力、可视化导航的个人成长 Web 应用。当前版本聚焦 **客户端工程师成长技能树**，采用暖白日光手账与圆形徽章星图质感。

- **在线体验**：https://kokoirin.github.io/life-rpg/

## 核心特性 (v0.4)

- **5 阶段远景旅途**：`站稳脚跟 → 独当一面 → 驾驭复杂 → 架构破局 → 引领方向`，点选任意向往的阶段即可展开目的地明信片并高亮沿途路线。
- **5 条实用方向 × 20 枚圆形技能徽章**：`语言与异步`、`UI 与交互`、`数据与稳定`、`架构与多端`、`效率与杠杆`，覆盖 `T1～T4` 四层进阶与真实前置依赖连线。
- **零压力三档状态切换**：点开任意徽章即可一键切换 `未接触 / 在练 / 已掌握`，并支持完全可选的随手小记（最多 500 字），无强制打卡和作业门槛。
- **纯本地存档与 JSON 导入导出**：所有个人进度仅保存在浏览器本地（`schemaVersion: 4`），公开仓库不含任何个人隐私数据。

## 技术栈与分层架构

- **框架与构建**：Vite 6 + React 19 + TypeScript (strict) + Tailwind CSS v4
- **状态与存档**：Zustand + 版本化 `localStorage` 持久化
- **工程门禁**：ESLint 10 + Prettier + TypeScript + Vitest + GitHub Actions 自动部署

```text
src/
├── domain/          # 纯 TypeScript 领域层（20 节点目录、DAG 环路校验与导航算法、存档校验；零 React/DOM 依赖）
├── store/           # Zustand 状态管理与版本化持久化
├── components/      # 通用基础组件（Modal、ProgressBar、Toast）
├── features/        # 业务视图模块（header、chapters、tree、detail、settings）
└── App.tsx          # 顶层布局编排
```

## 本地运行与校验

```bash
npm install
npm run dev
```

全部工程质量门禁：

```bash
npm run lint
npm run format:check
npm run typecheck
npm run test
npm run build
```
