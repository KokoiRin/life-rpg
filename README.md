# Life RPG · 客户端修业技能树

v0.3 是面向客户端与 Android 工程师的职业路径导航器。六个职业章节对应不同的责任范围，六条能力分支包含 38 个节点。选择一个章节或技能作为北极星目标，即可看到完整前置路径、剩余节点和当前能推进的下一步。

## 使用

1. 在顶部选择职业章节，或打开技能节点并点击「设为目标目的地」。点击建议即可进入下一步。
2. 在全景图中悬停或用键盘聚焦节点，查看直接依赖关系。窄屏默认使用单分支视图，抽屉中的前置与后续节点可跨分支跳转。
3. 七个入口各有五项练习和三份官方资料。完成 P0–P4 后，用至少八个字记录交付物、复测结果或具体收获，即可点亮 T1。
4. T2–T4 可用既有项目证据直接点亮。撤销点亮会保留证据和步骤。取消已点亮入口的任一步骤也会撤销该入口的点亮状态。
5. 在「存档管理」中导出、导入 JSON 或重置。进度、证据及目标只保存在当前浏览器。导入成功会替换当前进度，导入失败会保留原存档。

## 本地运行

```sh
npm ci
npm run dev
```

`npm run build` 生成用于 GitHub Pages 项目路径 `/life-rpg/` 的静态文件。`npm run preview` 可预览生产构建。

## 工程结构

| 路径 | 职责 |
| --- | --- |
| `src/domain/` | 纯 TypeScript 目录、依赖图、路径推荐、证据规则和 JSON 验证 |
| `src/store/useSkillTreeStore.ts` | Zustand 动作及版本 3 持久化，只持久化业务存档 |
| `src/components/` | 对话框、进度条和通知 |
| `src/features/` | 顶栏、章节、图谱、节点详情及存档管理 |

存档键为 `life-rpg-skill-tree-v3`，JSON 含 `schemaVersion: 3`、`progress` 和 `destination`。旧版本或损坏的本地数据会回退到空进度。已触及分支根据已勾步骤、证据或点亮状态计算。当前章节取首个尚未点亮全部目标的章节，全部完成后显示最终章。

## 验证

```sh
npm run format
npm run lint
npm run format:check
npm run typecheck
npm run test
npm run build
```
