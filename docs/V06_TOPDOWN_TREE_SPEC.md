# Life RPG v0.6 — Classic Top-Down RPG Skill Tree Spec

## 1. Visual & Structural Shift (v0.5 → v0.6)

User chose **Option 2: Classic Top-Down RPG Talent Tree (上→下经典天赋树)** from the visual comparison:
- **Zero enclosing group boxes**: Render the entire tree on ONE clean, open sunlit canvas.
- **Strict Mathematical Tree (Zero Crossing Edges)**: Every node except the single root (`client-root`) has **exact 1 `parentId`**. This guarantees a pure, unmistakable top-down tree silhouette with zero spaghetti crossings.
- **Secondary cross-branch relations** (`relatedIds: string[]`) are kept strictly for clickable navigation chips inside the detail drawer, never cluttering the tree canvas with crossing lines.
- **Deterministic Tree Layout (`src/domain/layout.ts`)**: Pure bottom-up leaf-slot layout algorithm computes exact `(x, y, depth)` coordinates for every node in viewBox/canvas space so edges and medallions align with mathematical precision (zero ResizeObserver drift).

---

## 2. Domain Model (`src/domain/types.ts`)

```ts
export type BranchId = 'core' | 'lang' | 'ui' | 'data' | 'arch'

export interface TreeBranch {
  id: BranchId
  name: string
  color: string
}

export interface SkillNode {
  id: string
  branchId: BranchId
  parentId: string | null
  relatedIds: string[]
  name: string       // Short 2–6 char skill title
  summary: string    // Concise 1-sentence plain-Chinese explanation
}

export interface CareerStage {
  id: string
  order: number
  title: string
  subtitle: string
  vision: string
  targetNodeIds: string[]
}

export type Destination =
  | { kind: 'node'; nodeId: string }
  | { kind: 'stage'; stageId: string }
  | null

export type NodeStatus = 'idle' | 'learning' | 'mastered'

export interface NodeProgress {
  status: NodeStatus
  note: string
  updatedAt?: string
}

export type Progress = Partial<Record<string, NodeProgress>>

export interface SaveData {
  schemaVersion: 6
  progress: Progress
  destination: Destination
}
```

---

## 3. Complete Strict Tree Catalog (`src/domain/catalog.ts`) — 39 Nodes, 12 Leaves, Depth 0..4

### Branches (5: 1 core root + 4 main trunks)
- `core`: **核心起点** (`#0f9d76`)
- `lang`: **语言与底层** (`#109c7b`)
- `ui`: **界面与体验** (`#2b7de9`)
- `data`: **数据与性能** (`#e67332`)
- `arch`: **架构与工程** (`#7e5bef`)

### Root (Depth 0 — 1 node)
1. `client-root` (`core`, parent: `null`, related: `[]`) — **客户端** — 现代客户端工程师能力树起点，向下延伸语言、界面、数据与工程四条主干。

### Trunk 1: `lang` — 语言与底层 (9 nodes, 3 leaves)
2. `kotlin` (`lang`, parent: `'client-root'`, related: `[]`) — **Kotlin** — 空安全、密封类、扩展函数与集合操作，写出干净可靠的现代业务代码。
3. `coroutines` (`lang`, parent: `'kotlin'`, related: `[]`) — **协程** — 挂起函数、Dispatcher 与结构化并发，优雅处理异步取消与超时。
4. `flow` (`lang`, parent: `'coroutines'`, related: `['mvvm-mvi']`) — **Flow** — 冷热流、StateFlow 与操作符管理响应式状态，告别回调嵌套。
5. `kmp` (`lang`, parent: `'flow'`, related: `['modular']`) — **KMP 跨端** — 用 Kotlin Multiplatform / 多端共享核心逻辑，减少重复造轮子。
6. `concurrency` (`lang`, parent: `'coroutines'`, related: `['java-core']`) — **多线程** — 理清线程边界、锁与竞态条件，写出高并发下依然稳定的代码。
7. `art-gc` (`lang`, parent: `'concurrency'`, related: `['memory-opt']`) — **ART / GC** — 从虚拟机类加载、编译模式与垃圾回收理解应用运行机制。
8. `java-core` (`lang`, parent: `'kotlin'`, related: `['concurrency']`) — **Java 基础** — 熟悉集合源码、泛型与存量 Java 模块，顺手维护老代码不卡壳。
9. `handler` (`lang`, parent: `'java-core'`, related: `['lifecycle']`) — **Handler** — 吃透消息队列、Looper 与同步屏障，看懂主线程调度本质。
10. `binder-ipc` (`lang`, parent: `'handler'`, related: `['background']`) — **Binder IPC** — 掌握跨进程通信、系统服务调用与后台进程优先级机制。

### Trunk 2: `ui` — 界面与体验 (9 nodes, 3 leaves)
11. `lifecycle` (`ui`, parent: `'client-root'`, related: `['handler']`) — **生命周期** — 搞懂组件重建、退后台与状态恢复，页面不丢数据不泄漏。
12. `view-draw` (`ui`, parent: `'lifecycle'`, related: `[]`) — **View 绘制** — 理解 Measure/Layout/Draw 流程，能手写自定义控件处理复杂布局。
13. `touch-event` (`ui`, parent: `'view-draw'`, related: `[]`) — **事件分发** — 理清触摸事件传递与拦截链条，彻底解决嵌套滑动冲突。
14. `recyclerview` (`ui`, parent: `'touch-event'`, related: `['image-cache']`) — **列表复用** — 吃透四级缓存、DiffUtil 与 Payload 局部刷新，长列表滑动丝滑。
15. `render-pipe` (`ui`, parent: `'view-draw'`, related: `['perfetto']`) — **渲染管线** — 看懂 VSync、渲染线程与图层合成的每一帧，定位掉帧根因。
16. `jank-opt` (`ui`, parent: `'render-pipe'`, related: `['recyclerview']`) — **卡顿治理** — 排查主线程长任务、过度绘制与布局抖动，把交互帧率拉稳。
17. `compose` (`ui`, parent: `'lifecycle'`, related: `['kotlin', 'mvvm-mvi']`) — **Compose** — 用声明式 UI、状态提升与重组优化，高效构建现代交互页面。
18. `nav-state` (`ui`, parent: `'compose'`, related: `['lifecycle']`) — **导航与状态** — 掌控页面路由、返回栈、DeepLink 与跨页状态同步。
19. `motion-ux` (`ui`, parent: `'nav-state'`, related: `['jank-opt']`) — **动效体验** — 打磨转场动画、手势跟手感与端侧细腻视觉质感。

### Trunk 3: `data` — 数据与性能 (10 nodes, 3 leaves)
20. `network` (`data`, parent: `'client-root'`, related: `['coroutines']`) — **网络请求** — 熟练使用 OkHttp/Retrofit、拦截器与序列化，把接口链路打理稳妥。
21. `local-db` (`data`, parent: `'network'`, related: `['coroutines']`) — **本地存储** — 合理选用 Room、DataStore 与文件存储，保障端侧数据可靠一致。
22. `offline-cache` (`data`, parent: `'local-db'`, related: `['network']`) — **缓存弱网** — 设计多级缓存、重试降级与离线可用策略，弱网体验不崩。
23. `background` (`data`, parent: `'offline-cache'`, related: `['binder-ipc']`) — **后台任务** — 用 WorkManager 规范调度可延迟后台同步，兼容系统省电策略。
24. `image-cache` (`data`, parent: `'network'`, related: `['recyclerview']`) — **图片加载** — 理解图片解码、尺寸采样与多级缓存，多图列表不卡顿不爆内存。
25. `memory-opt` (`data`, parent: `'image-cache'`, related: `['art-gc']`) — **内存治理** — 区分泄漏、抖动与峰值压力，用堆快照追踪引用链并根治 OOM。
26. `stability` (`data`, parent: `'memory-opt'`, related: `['startup-opt', 'jank-opt']`) — **稳定性** — 建立崩溃聚合、灰度止损与防劣化监控，守住整条线上底线。
27. `debug-tools` (`data`, parent: `'network'`, related: `[]`) — **调试排障** — 熟练使用 ADB、抓包 Mock 与 Logcat，复现定位问题不靠猜。
28. `perfetto` (`data`, parent: `'debug-tools'`, related: `['render-pipe']`) — **Perfetto** — 采集可复现的系统 Trace，把“感觉慢”精准落到线程与时间片。
29. `startup-opt` (`data`, parent: `'perfetto'`, related: `['stability']`) — **启动优化** — 拆解冷启动关键路径，治理初始化阻塞，显著压低首帧耗时。

### Trunk 4: `arch` — 架构与工程 (10 nodes, 3 leaves)
30. `app-arch` (`arch`, parent: `'client-root'`, related: `['lifecycle']`) — **应用架构** — 划清 UI、领域与数据层边界，让复杂业务改起来不再牵一发动全身。
31. `mvvm-mvi` (`arch`, parent: `'app-arch'`, related: `['flow', 'compose']`) — **MVVM / MVI** — 用单向数据流与清晰状态模型管理复杂页面交互与副作用。
32. `di` (`arch`, parent: `'mvvm-mvi'`, related: `[]`) — **依赖注入** — 用 Hilt/Koin 或工厂解耦依赖作用域，让模块清晰易测。
33. `unit-test` (`arch`, parent: `'di'`, related: `['ai-collab']`) — **单元测试** — 为核心状态、边界与异步逻辑补齐可重复单测，重构更有底气。
34. `gradle` (`arch`, parent: `'app-arch'`, related: `[]`) — **Gradle** — 理解依赖管理、构建变体与打包流程，构建报错能自己修。
35. `modular` (`arch`, parent: `'gradle'`, related: `['kmp']`) — **模块化** — 拆清业务与基础组件边界、消除循环依赖，支撑多人高效协作。
36. `build-speed` (`arch`, parent: `'modular'`, related: `[]`) — **构建提速** — 优化增量编译、构建缓存与任务图，大幅缩短日常编译等待。
37. `ai-collab` (`arch`, parent: `'app-arch'`, related: `['unit-test']`) — **AI 协作** — 写清约束、审查生成代码并独立验证，把 AI 变成可靠工程杠杆。
38. `ci-cd` (`arch`, parent: `'ai-collab'`, related: `['unit-test', 'build-speed']`) — **CI / CD** — 搭建自动化检查、测试、构建与灰度分发流水线，守住工程规范。
39. `tech-lead` (`arch`, parent: `'ci-cd'`, related: `['modular', 'stability']`) — **技术引领** — 输出清晰技术方案、跨端推动复杂项目，并结合产品结果做方向取舍。

---

## 4. Five Career Stages (`src/domain/catalog.ts`)

1. `stage-1` **入门上手** (`站稳日常开发基本功`) — targets: `['kotlin', 'lifecycle', 'network', 'debug-tools']`
   - `vision`: `能顺手写清常见页面、接口请求和本地逻辑，遇到报错会用工具自己定位。`
2. `stage-2` **独立交付** (`完整负责业务模块上线`) — targets: `['flow', 'recyclerview', 'compose', 'offline-cache', 'unit-test']`
   - `vision`: `面对包含复杂列表、异步状态、缓存和单测的完整业务需求，能一个人稳稳交付闭环。`
3. `stage-3` **性能攻坚** (`让应用流畅又稳定`) — targets: `['jank-opt', 'stability', 'startup-opt']`
   - `vision`: `遇到启动慢、列表卡顿、内存 OOM 和线上崩溃时，能用数据和 Trace 定位根因并根治。`
4. `stage-4` **架构工程** (`驾驭大工程与多端演进`) — targets: `['kmp', 'build-speed', 'ci-cd']`
   - `vision`: `能拆清模块化边界、压低构建耗时，并推动 KMP 跨端与自动化交付落地。`
5. `stage-5` **深度引领** (`底层纵深与方向引领`) — targets: `['art-gc', 'binder-ipc', 'motion-ux', 'tech-lead']`
   - `vision`: `既有拿得出手的底层或体验深度，也能站在全局推动技术方案和产品结果落地。`

---

## 5. Pure Deterministic Tree Layout (`src/domain/layout.ts`)

Provide a pure, zero-DOM function `computeTreeLayout(nodes: readonly SkillNode[], options?)` that computes exact coordinates for the Top-Down Classic RPG Talent Tree:
- Parameters (`options` with clean defaults):
  - `leafGap = 112` (horizontal distance between adjacent leaves)
  - `levelGap = 116` (vertical distance between tree levels)
  - `padX = 64`
  - `padTop = 44`
  - `padBottom = 56`
- Algorithm (classic bottom-up tidy tree):
  1. Traverse children in catalog order.
  2. Assign leaf nodes sequential `x = padX + leafIndex * leafGap`.
  3. Assign internal nodes `x = (firstChild.x + lastChild.x) / 2` (perfectly centered above their subtree!).
  4. Assign `y = padTop + depth * levelGap`.
  5. Return `{ width, height, positions: Record<string, { x: number; y: number; depth: number }>, edges: Array<{ from: string; to: string; branchId: BranchId }> }`.
- Guarantee: For 12 leaves with `leafGap = 112`, total `width = 64 * 2 + 11 * 112 = 1360`, total `height = 44 + 4 * 116 + 56 = 564` — **EVERY SINGLE ONE OF THE 39 NODES FITS CLEANLY INSIDE A SINGLE 1440×900 SCREEN WITH ZERO CROSSINGS AND ZERO CLIPPING!**

---

## 6. Pure Tree Graph & Storage (`src/domain/graph.ts`, `src/domain/storage.ts`)

- `validateCatalog(branches, nodes, stages)`:
  - Unique IDs across branches, nodes, stages
  - Exactly 1 root (`parentId === null`)
  - Every non-root `parentId` exists, every `relatedIds` entry exists and is not self, every `stage.targetNodeIds` exists
  - Connected tree with zero cycles (every node reachable from root via parent links)
- `getAncestorIds(targetIds, nodes)`: follows `parentId` up to root (pure tree ancestors).
- `getChildrenIds(nodeId, nodes)`: direct children in catalog order.
- `computeNavigationPlan(destination, nodes, stages, progress)`:
  - Computes `highlightedNodeIds` (target + tree ancestors up to root), `highlightedEdgeKeys` (`"${parentId}->${nodeId}"`), `masteredCount`, `remainingCount`, `frontierNodeIds` (not yet `mastered`, and parent is `null` or `mastered`), `nextStepHint`.
- `computeProgressSummary(nodes, stages, progress)`: `nodeCount` (39), `masteredCount`, `learningCount`, `activeStage`.
- `SCHEMA_VERSION = 6`, `storageKey = 'life-rpg-skill-tree-v6'`, `package.json` & `package-lock.json` version `0.6.0`.
