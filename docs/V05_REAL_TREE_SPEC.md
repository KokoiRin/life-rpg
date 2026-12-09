# Life RPG v0.5 — Real-World Client Engineer Skill Tree (3-Zone Organic DAG)

## 1. Core Principles

Informed by `roadmap.sh/android`, `skydoves/android-developer-roadmap`, and real-world senior mobile engineering progression:
1. **Atomic, Crisp Skill Names (2–6 chars / short iconic tokens)**: Every node represents ONE concrete, recognizable skill (e.g., `Kotlin`, `协程`, `Flow`, `Compose`, `OkHttp`, `启动优化`, `Binder IPC`, `KMP 跨端`). Never cram 3 concepts into a long sentence title.
2. **Organic 3-Zone Growth Shape (Zero Forced Symmetry)**:
   - **Zone 1 (`foundation`) — 开发地基 (4 asymmetric clusters, 16 nodes)**: Broad practical base that real client engineers touch every week.
   - **Zone 2 (`delivery`) — 工程闭环 (4 engineering nodes + 1 central Keystone milestone, 5 nodes)**: Bridges "knowing APIs" to shipping reliable features end-to-end, converging into the prominent Keystone node `independent-delivery` (**独立交付**).
   - **Zone 3 (`specialization`) — 深水专精 (4 asymmetric specialization tracks, 18 nodes)**: Real engineers pick 1–2 deep tracks rather than maxing everything out.
3. **Restrained Drawer**: Keep the click-open drawer intentionally slim — 1-sentence plain summary, instant 3-state toggle (`idle | learning | mastered`), clickable prerequisite/downstream links, and optional note.

---

## 2. Domain Model (`src/domain/types.ts`)

```ts
export type ZoneId = 'foundation' | 'delivery' | 'specialization'

export type GroupId =
  | 'lang-async'      // Zone 1: 语言与异步 (4)
  | 'ui-system'       // Zone 1: 界面与交互 (5)
  | 'data-device'     // Zone 1: 数据与端侧 (4)
  | 'dev-tooling'     // Zone 1: 研发工具 (3)
  | 'engineering'     // Zone 2: 工程闭环 (5, includes Keystone)
  | 'spec-perf'       // Zone 3: 性能与稳定 (5)
  | 'spec-system'     // Zone 3: 系统与底层 (4)
  | 'spec-arch'       // Zone 3: 架构与多端 (5)
  | 'spec-leverage'   // Zone 3: 杠杆与引领 (4)

export type NodeKind = 'skill' | 'keystone' | 'capstone'

export interface SkillGroup {
  id: GroupId
  zone: ZoneId
  name: string
  tagline: string
  color: string
}

export interface SkillNode {
  id: string
  groupId: GroupId
  zone: ZoneId
  kind: NodeKind
  name: string        // Short, iconic 2–6 char skill title
  summary: string     // Concise 1-sentence real-world capability explanation
  prerequisites: string[]
}

export interface CareerStage {
  id: string
  order: number
  title: string
  subtitle: string
  vision: string
  targetNodeIds: string[]
}
```

---

## 3. Complete 39-Node Catalog (`src/domain/catalog.ts`)

### Groups (9 groups across 3 zones)
Zone 1 (`foundation` — 开发地基):
- `lang-async`: **语言与异步** (`#109c7b`) — `写干净、可控的业务与异步代码`
- `ui-system`: **界面与交互** (`#2b7de9`) — `搭出流畅、稳妥的页面与列表`
- `data-device`: **数据与端侧** (`#e67332`) — `打通网络、缓存与本地存储`
- `dev-tooling`: **研发工具** (`#7e5bef`) — `日常编码、构建与排障手感`

Zone 2 (`delivery` — 工程闭环):
- `engineering`: **工程闭环** (`#0f9d76`) — `把零散技术串成可稳定上线的业务交付`

Zone 3 (`specialization` — 深水专精):
- `spec-perf`: **性能与稳定** (`#e67332`) — `把体验与线上质量做到量化可控`
- `spec-system`: **系统与底层** (`#2b7de9`) — `看穿运行机制，攻克深层疑难`
- `spec-arch`: **架构与多端** (`#df558c`) — `让大工程好改、快编、可跨端演进`
- `spec-leverage`: **杠杆与引领** (`#d4941a`) — `用方案、AI 与协同放大个人半径`

### Zone 1: 开发地基 (16 nodes)

#### `lang-async` (4 nodes)
1. `kotlin` (`skill`) — **Kotlin** (prereqs: `[]`) — 空安全、密封类、扩展函数与集合操作，写出表达清晰的现代客户端代码。
2. `java-concurrency` (`skill`) — **Java 并发** (prereqs: `[]`) — 理解线程池、锁与集合并发特性，能顺手维护和排查存量 Java 模块。
3. `coroutines` (`skill`) — **协程** (prereqs: `['kotlin']`) — 掌握挂起函数、Dispatcher 与结构化并发，优雅处理异步取消与超时。
4. `flow` (`skill`) — **Flow** (prereqs: `['coroutines']`) — 用冷热流、StateFlow 与操作符管理响应式状态，避免回调地狱。

#### `ui-system` (5 nodes)
5. `lifecycle` (`skill`) — **生命周期** (prereqs: `[]`) — 搞懂 Activity/Fragment 重建、退后台与状态保存，页面不丢状态不泄漏。
6. `navigation` (`skill`) — **导航与栈** (prereqs: `['lifecycle']`) — 掌控任务栈、Intent 路由、DeepLink 与返回行为，复杂跳转不混乱。
7. `view-draw` (`skill`) — **View 绘制** (prereqs: `['lifecycle']`) — 理解 Measure/Layout/Draw 与事件分发机制，能自定义控件并解决滑动冲突。
8. `recyclerview` (`skill`) — **列表复用** (prereqs: `['view-draw']`) — 吃透 RecyclerView 缓存复用、DiffUtil 与 Payload 局部刷新，信息流丝滑不卡。
9. `compose` (`skill`) — **Compose** (prereqs: `['kotlin', 'lifecycle']`) — 用声明式 UI、状态提升与重组优化，高效构建现代交互界面。

#### `data-device` (4 nodes)
10. `okhttp` (`skill`) — **网络请求** (prereqs: `['coroutines']`) — 熟悉 OkHttp/Retrofit、拦截器、序列化与重试取消，把弱网体验打理稳妥。
11. `local-db` (`skill`) — **本地存储** (prereqs: `['coroutines']`) — 合理选用 Room、DataStore 与文件缓存，保证端侧数据读写安全一致。
12. `image-cache` (`skill`) — **图片加载** (prereqs: `['okhttp', 'view-draw']`) — 理解多级缓存、采样解码与大图内存控制，列表多图不 OOM 不闪烁。
13. `work-manager` (`skill`) — **后台任务** (prereqs: `['lifecycle', 'local-db']`) — 正确安排可延迟、可靠的后台同步与系统省电约束下的任务调度。

#### `dev-tooling` (3 nodes)
14. `debug-tools` (`skill`) — **调试排障** (prereqs: `[]`) — 熟练使用 ADB、Logcat、抓包 Mock 与 Layout Inspector，定位问题不靠猜。
15. `gradle-basics` (`skill`) — **Gradle** (prereqs: `[]`) — 看懂模块依赖、构建变体与产物打包，遇到依赖冲突和编不过能自己修。
16. `ai-collab` (`skill`) — **AI 协作** (prereqs: `[]`) — 明确需求边界、审查生成代码并独立验证，把 AI 变成可靠的提效杠杆。

### Zone 2: 工程闭环 (5 nodes, converging into 1 Keystone)

#### `engineering` (5 nodes)
17. `mvvm-mvi` (`skill`) — **MVVM / MVI** (prereqs: `['flow', 'lifecycle', 'compose']`) — 划清 UI、状态与数据层边界，用单向数据流让复杂页面好改好测。
18. `di` (`skill`) — **依赖注入** (prereqs: `['mvvm-mvi']`) — 用 Hilt/Koin 或手动工厂管理依赖作用域，解耦模块并方便测试替换。
19. `unit-testing` (`skill`) — **单元测试** (prereqs: `['mvvm-mvi', 'ai-collab']`) — 为核心状态、边界和协程逻辑补齐可重复单测，改代码不再提心吊胆。
20. `release-ops` (`skill`) — **灰度与监控** (prereqs: `['debug-tools', 'gradle-basics', 'okhttp']`) — 熟悉埋点、AB 实验、灰度放量与线上日志定位，上线心里有底。
21. `independent-delivery` (`keystone`) — **独立交付** (prereqs: `['mvvm-mvi', 'di', 'unit-testing', 'release-ops']`) — 关键分水岭：能独立接住复杂业务模块，从方案设计、编码自测到灰度上线完整闭环。

### Zone 3: 深水专精 (4 asymmetric branches, 18 nodes)

#### `spec-perf` — 性能与稳定 (5 nodes)
22. `perfetto` (`skill`) — **Perfetto** (prereqs: `['independent-delivery']`) — 用系统 Trace 与 Profiler 采集可复现数据，把“感觉慢”定位到具体线程与耗时切片。
23. `startup-opt` (`skill`) — **启动优化** (prereqs: `['perfetto']`) — 拆解冷启动关键路径，治理初始化阻塞与首帧渲染，缩短打开耗时。
24. `jank-opt` (`skill`) — **卡顿治理** (prereqs: `['perfetto', 'recyclerview']`) — 结合渲染管线定位掉帧与主线程长任务，把滑动和动效做到稳定满帧。
25. `memory-opt` (`skill`) — **内存治理** (prereqs: `['perfetto', 'image-cache']`) — 区分内存泄漏、抖动与峰值压力，用堆快照定位引用链并根治 OOM。
26. `stability-system` (`capstone`) — **稳定性体系** (prereqs: `['startup-opt', 'jank-opt', 'memory-opt']`) — 建立崩溃归因、包体功耗监控与防劣化卡口，守住整条线上质量底线。

#### `spec-system` — 系统与底层 (4 nodes)
27. `handler-looper` (`skill`) — **Handler** (prereqs: `['independent-delivery', 'java-concurrency']`) — 吃透消息队列、同步屏障与线程唤醒机制，看懂主线程调度本质。
28. `art-gc` (`skill`) — **ART / GC** (prereqs: `['handler-looper']`) — 理解类加载、编译模式与垃圾回收停顿，从虚拟机视角解释运行差异。
29. `binder-ipc` (`skill`) — **Binder IPC** (prereqs: `['handler-looper']`) — 掌握跨进程通信、系统服务调用与进程优先级/后台回收策略。
30. `ndk-native` (`capstone`) — **NDK 底层** (prereqs: `['art-gc', 'binder-ipc']`) — 驾驭 JNI 边界、Native 内存与崩溃符号化，攻克跨层疑难杂症。

#### `spec-arch` — 架构与多端 (5 nodes)
31. `modularization` (`skill`) — **模块化** (prereqs: `['independent-delivery', 'gradle-basics']`) — 拆清业务与基础组件边界、消除循环依赖，让多人并行开发互不踩脚。
32. `build-speed` (`skill`) — **构建提速** (prereqs: `['modularization']`) — 理解增量编译、构建缓存与字节码插桩，显著压低日常编译等待时间。
33. `kmp-multi` (`skill`) — **KMP 跨端** (prereqs: `['modularization', 'flow']`) — 用 Kotlin Multiplatform / 鸿蒙多端方案共享核心逻辑，减少重复开发。
34. `ci-cd` (`skill`) — **CI / CD** (prereqs: `['modularization', 'unit-testing']`) — 搭建自动化构建、静态检查、测试与分发流水线，把工程规范自动化。
35. `arch-evolution` (`capstone`) — **架构演进** (prereqs: `['build-speed', 'kmp-multi', 'ci-cd']`) — 面对老代码包袱与新业务变化，主导可回滚、渐进式的系统架构升级。

#### `spec-leverage` — 杠杆与引领 (4 nodes)
36. `tech-design` (`skill`) — **技术方案** (prereqs: `['independent-delivery']`) — 把模糊需求拆成清晰约束、方案对比与风险清单，文档和评审让人信服。
37. `on-device-ai` (`skill`) — **端侧 AI** (prereqs: `['independent-delivery', 'ai-collab']`) — 落地端侧推理、智能体工作流或自动化验收，把 AI 能力融入产品与研发。
38. `cross-team` (`skill`) — **跨端推动** (prereqs: `['tech-design']`) — 协调服务端、设计、测试与多端伙伴，把复杂专项平稳推到落地拿结果。
39. `tech-owner` (`capstone`) — **技术引领** (prereqs: `['cross-team', 'on-device-ai']`) — 跳出纯实现视角，结合产品数据与长期成本判断做什么，成为方向 Owner。

---

## 4. Five Career Stages (`src/domain/catalog.ts`)

1. `stage-1` **入门上手** (`跑通页面与数据链路`) — targets: `['kotlin', 'lifecycle', 'recyclerview', 'okhttp', 'debug-tools']`
   - `vision`: `能顺手写清常见页面、列表、网络请求和本地存储，遇到报错会用工具自己定位。`
2. `stage-2` **独立交付** (`完整负责复杂业务模块`) — targets: `['independent-delivery']`
   - `vision`: `面对包含复杂状态、异步逻辑和灰度风险的业务需求，能从方案到上线一个人稳稳闭环。`
3. `stage-3` **性能攻坚** (`让应用又快又稳不掉链子`) — targets: `['stability-system']`
   - `vision`: `遇到启动慢、列表卡顿、内存 OOM 和线上崩溃时，能用数据和工具定位根因并建立防劣化护栏。`
4. `stage-4` **架构多端** (`驾驭大工程与跨端演进`) — targets: `['arch-evolution']`
   - `vision`: `能拆清大工程模块边界、压低构建耗时，并推动 KMP 或多端共享落地演进。`
5. `stage-5` **深度引领** (`底层纵深或方向 Owner`) — targets: `['ndk-native', 'tech-owner']`
   - `vision`: `既有拿得出手的底层或专项深度，也能站在产品与团队视角推动方向落地，拥有真正的选择权。`

---

## 5. Persistence & Quality Rules

- Bump `SCHEMA_VERSION = 5`, storage key `'life-rpg-skill-tree-v5'`, `package.json` & `package-lock.json` version `0.5.0`.
- Keep the exact same 3-state progress model (`idle | learning | mastered`) + optional 500-char `note` + destination pinning (`stage` or `node`) + JSON export/import/reset.
- `validateCatalog(groups, nodes, stages)` MUST check unique IDs, valid group/zone/prerequisite/stage references, and zero DAG cycles.
- Keep `src/domain/` 100% pure (zero React/Zustand/DOM imports) with thorough Vitest tests.
