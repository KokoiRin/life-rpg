# Life RPG

把个人成长（**职业发展** + **身体与精力**）可视化、游戏化的 Web 个人面板。

## 技术选型

- **框架与构建**：Vite + React 19 + TypeScript
- **样式**：Tailwind CSS v4 (`@tailwindcss/vite`)
- **状态管理与本地存档**：Zustand + `localStorage` 持久化（后续可平滑扩展到 IndexedDB / 后端 API）
- **图标**：`lucide-react`

## 目录结构

```text
life-rpg/
├── index.html
├── package.json
├── vite.config.ts
├── src/
│   ├── main.tsx          # 应用入口
│   ├── App.tsx           # 主界面（当前为最小可运行脚手架）
│   ├── index.css         # Tailwind v4 入口样式
│   ├── types/rpg.ts      # 角色、属性、任务领域模型
│   └── store/useRpgStore.ts  # Zustand 状态与本地存储
```

## 本地运行

```bash
npm install
npm run dev
```

常用脚本：

- `npm run dev`：启动本地开发服务器（默认 `http://localhost:5173`）
- `npm run typecheck`：TypeScript 类型检查
- `npm run build`：类型检查 + 生产构建
