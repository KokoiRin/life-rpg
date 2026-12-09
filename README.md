# Life RPG · 客户端能力导航与差距指南 (v0.7)

一款以**真实指导成长**为核心的客户端工程师个人能力导航 Web 应用。在保留清爽浅色方块与真实 `T1～T4` 层级图谱的基础上，融合了 `Lv.0～Lv.3` 行为标尺、目标形态 Gap 差距排序、105 条跨级实战攻略与 AI 差距简报导出。

- **在线体验**：https://kokoirin.github.io/life-rpg/

## 核心机制 (v0.7)

1. **真实标尺（`Lv.0～Lv.3`）**：35 项核心能力按真实责任层级自然分布在 `T1 独立根基 ～ T4 团队引领`（每个领域每层自然 0～3 项，绝不强凑对称），每项都写明了 `Lv.1 / Lv.2 / Lv.3` 具体行为判断标准。
2. **目标形态 + 自动差距计算（Gap Engine）**：内置 4 套真实目标职业形态（`独立客户端研发`、`性能与体验专家`、`架构与多端主力`、`技术方向 Owner`），自动计算你当前水位与目标要求的差距，直接拎出眼下最值钱的 **Top 3 突破口**。
3. **随等级切换的跨级实战攻略（105 条）**：点开任意能力卡片，根据你的当前水位自动展示下一级跃迁攻略——包含「为什么这关值钱」「常见假掌握陷阱」「1～2 小时最小实战切片」。
4. **个人能力资产沉淀 + 一键复制 AI 差距简报**：每项能力支持记录个人项目/踩坑笔记，顶部一键生成结构化 Markdown 差距简报，可直接发给 AI 做定制辅导。
5. **纯本地存档**：所有个人进度仅存浏览器本地（`schemaVersion: 7`），支持 JSON 导入导出，公开仓库零个人隐私。

## 技术栈与质量门禁

- Vite 6 + React 19 + TypeScript (strict) + Tailwind CSS v4 + Zustand
- ESLint 10 + Prettier + Vitest（69 个单元测试）+ GitHub Actions 自动部署

```bash
npm install
npm run dev
npm run lint && npm run format:check && npm run typecheck && npm run test && npm run build
```
