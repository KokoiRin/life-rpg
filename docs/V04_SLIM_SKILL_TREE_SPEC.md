# Life RPG v0.4 — Slim & Approachable Client Engineer Skill Tree Spec

## 1. Design Shift from v0.3 → v0.4

User feedback on v0.3:
- The visual form (sunlit storybook trail + circular skill medallions) feels good and relaxing.
- However, 38 nodes felt too encyclopedic/heavy, and clicking a node opened a heavy "homework & exam checklist" drawer (5 rigid P0–P4 steps + mandatory evidence gating + link list).

**v0.4 Goal**: Tighten and lighten the content & interaction model so exploring and updating the tree feels effortless, relatable, and genuinely pleasant — while keeping the domain architecture clean and extensible for future deep-dive / AI-coach modules.

## 2. Simplified Domain Model (`src/domain/`)

### 2.1 Three-State Node Progress (Zero Friction)
Replace P0–P4 mandatory checklists & gated unlocking with a light 3-state model:
- `NodeStatus = 'idle' | 'learning' | 'mastered'` (`未接触` / `在练` / `已掌握`)
- `NodeProgress`:
  ```ts
  export interface NodeProgress {
    status: NodeStatus
    note: string
    updatedAt?: string
  }
  ```
- Any node can be switched directly between `idle`, `learning`, and `mastered` with one click (no mandatory form gating).
- `note` is completely optional (trimmed, max 500 chars) for jotting down a quick takeaway, project name, or link whenever the user wants.

### 2.2 Five Practical Branches × Four Tiers = 20 High-Signal Nodes

Tiers (`1 | 2 | 3 | 4`):
- `T1`: `起步根基` — 日常开发里先站稳脚跟的核心能力
- `T2`: `独当一面` — 能独立接住一个完整模块或复杂需求
- `T3`: `系统纵深` — 摸透底层机制，能解决棘手的跨模块难题
- `T4`: `引领演进` — 跳出单点实现，推动体验、架构与方向升级

Branches (`BranchId = 'runtime' | 'ui' | 'stability' | 'arch' | 'leverage'`):
1. `runtime` — **语言与异步** (`#109c7b`)
   - T1 `kotlin-core`: **Kotlin 核心表达** (prereqs: `[]`) — 用空安全、密封类和高阶函数，把业务状态写得干净可靠。
   - T2 `coroutines-flow`: **协程与 Flow 异步流** (prereqs: `['kotlin-core']`) — 优雅处理并发请求、取消、超时和状态流，不再被回调折磨。
   - T3 `concurrency-model`: **线程与并发治理** (prereqs: `['coroutines-flow']`) — 理清多线程边界，能定位死锁、竞态和偶现并发问题。
   - T4 `runtime-memory`: **JVM / ART 与内存底层** (prereqs: `['concurrency-model']`) — 从虚拟机、GC 与对象分配理解运行机制，解决深层性能与内存疑难。

2. `ui` — **UI 与交互** (`#2b7de9`)
   - T1 `lifecycle-state`: **生命周期与状态恢复** (prereqs: `[]`) — 面对旋转、退后台和进程回收，界面状态依然稳妥不丢。
   - T2 `list-ui`: **列表、Compose 与复杂交互** (prereqs: `['lifecycle-state', 'kotlin-core']`) — 顺手驾驭复杂列表、声明式 UI 和多态手势交互。
   - T3 `render-jank`: **渲染管线与流畅度** (prereqs: `['list-ui']`) — 看懂从布局绘制到合成的每一帧，把卡顿和掉帧真正抹平。
   - T4 `design-motion`: **细腻动效与体验打磨** (prereqs: `['render-jank']`) — 把转场动效、手势跟手感和端侧视觉质感做到让人眼前一亮。

3. `stability` — **数据与稳定** (`#e67332`)
   - T1 `network-cache`: **网络、缓存与弱网** (prereqs: `[]`) — 把请求链路、重试、缓存策略和离线降级打理得井井有条。
   - T2 `local-storage`: **本地存储与数据同步** (prereqs: `['network-cache', 'coroutines-flow']`) — 选对数据库、文件与本地状态方案，端侧数据一致不丢不乱。
   - T3 `profiling-debug`: **性能观测与真机排障** (prereqs: `['lifecycle-state', 'network-cache']`) — 借助 Perfetto、Profiler 和日志工具，把“感觉慢或怪”变成确凿定位。
   - T4 `crash-stability`: **线上稳定性与防劣化** (prereqs: `['profiling-debug', 'runtime-memory']`) — 从崩溃归因、OOM 治理到灰度监控，守住整条线上体验底线。

4. `arch` — **架构与多端** (`#df558c`)
   - T1 `app-architecture`: **应用架构与状态管理** (prereqs: `[]`) — 划清页面、状态和数据的边界，改需求时不再牵一发动全身。
   - T2 `modular-build`: **模块化与构建提速** (prereqs: `['app-architecture']`) — 理顺模块依赖与 Gradle 构建，让大工程开发和编译都轻快顺手。
   - T3 `kmp-multiplatform`: **KMP 与多端共享** (prereqs: `['coroutines-flow', 'modular-build']`) — 让核心逻辑在 Android / iOS / 鸿蒙之间优雅复用，少造重复轮子。
   - T4 `arch-evolution`: **架构演进与技术选型** (prereqs: `['kmp-multiplatform', 'modular-build']`) — 面对老代码与业务变化，做出清醒取舍并平稳推动系统升级。

5. `leverage` — **效率与杠杆** (`#d4941a`)
   - T1 `ai-workflow`: **AI 可控协作研发** (prereqs: `[]`) — 善用 AI 放大编码与调研效率，同时守住人工判断与质量底线。
   - T2 `testing-delivery`: **分层测试与稳定交付** (prereqs: `['ai-workflow', 'app-architecture']`) — 用恰到好处的单测、验收和灰度节奏，让每次上线心里有底。
   - T3 `tech-expression`: **问题拆解与技术表达** (prereqs: `['testing-delivery']`) — 把复杂方案讲得简单透彻，文档、评审和跨端沟通都顺畅有力。
   - T4 `direction-owner`: **方向判断与技术引领** (prereqs: `['tech-expression', 'arch-evolution']`) — 跳出纯实现视角，结合产品和真实反馈判断什么值得做并推动落地。

### 2.3 Five Warm Career Stages (Chapters)
Keep the top storybook trail warm, inspiring, and free of corporate exam jargon:
1. `stage-1` **站稳脚跟** (`把常用开发基本功走顺`) — targetNodeIds: `['kotlin-core', 'lifecycle-state', 'network-cache', 'app-architecture']`
   - `vision`: `日常客户端需求可以顺手独立接住，代码边界清晰、状态稳当，不再总担心线上出低级纰漏。`
2. `stage-2` **独当一面** (`完整负责复杂模块与交付`) — targetNodeIds: `['coroutines-flow', 'list-ui', 'local-storage', 'testing-delivery']`
   - `vision`: `面对包含复杂交互、异步状态和本地缓存的完整业务模块，能从设计到上线一个人稳稳闭环。`
3. `stage-3` **驾驭复杂** (`透视底层机制与真机排障`) — targetNodeIds: `['concurrency-model', 'render-jank', 'profiling-debug', 'modular-build']`
   - `vision`: `遇到卡顿、并发 Bug、构建慢等难啃的骨头时不再发怵，有方法、有工具把根因拎出来解决掉。`
4. `stage-4` **架构破局** (`推动多端共享与系统演进`) — targetNodeIds: `['kmp-multiplatform', 'arch-evolution', 'crash-stability', 'tech-expression']`
   - `vision`: `不仅把眼前功能做完，还能替团队理顺架构包袱、推动跨端复用，把方案讲清楚让别人愿意一起干。`
5. `stage-5` **引领方向** (`兼顾体验、深度与产品结果`) — targetNodeIds: `['runtime-memory', 'design-motion', 'direction-owner']`
   - `vision`: `既有拿得出手的技术纵深和体验审美，也能跳出纯代码视角判断什么值得做，真正拥有职业选择权。`

### 2.4 Pure DAG & Navigation (`src/domain/graph.ts`)
- `validateCatalog(branches, nodes, stages)`: checks unique IDs, valid branch/prerequisite/stage references, and zero DAG cycles.
- `getAncestorIds(targetIds, nodes)`: transitive prerequisite closure.
- `getDirectUnlockIds(nodeId, nodes)`: immediate downstream nodes.
- `computeNavigationPlan(destination, nodes, stages, progress)`:
  - `destination`: `{ kind: 'node'; nodeId: string } | { kind: 'stage'; stageId: string } | null`
  - Computes `highlightedNodeIds`, `highlightedEdgeKeys`, `masteredCount`, `remainingCount`, `frontierNodeIds` (nodes on path that are not `mastered` yet, and all prerequisites are `mastered`), and a warm, concise `nextStepHint` (e.g. `先看看「Kotlin 核心表达」` or `这条路上的节点都已掌握`).
- `computeProgressSummary(nodes, stages, progress)`:
  - `nodeCount` (20), `masteredCount`, `learningCount`, `activeStage`.

### 2.5 Persistence (`src/domain/storage.ts` & `src/store/useSkillTreeStore.ts`)
- `SCHEMA_VERSION = 4`, storage key `life-rpg-skill-tree-v4`.
- Store actions:
  - `setNodeStatus(nodeId, status)` — immediately switches status (`idle | learning | mastered`) + light toast.
  - `setNodeNote(nodeId, note)` — saves optional note cleanly.
  - `pinDestination(destination)` / `clearDestination()`
  - `exportJson()` / `importJson(json)` / `reset()` / `dismissToast()`
- Graceful fallback to empty save if old/corrupted storage is encountered.
- All pure domain modules in `src/domain/` MUST remain 100% React/Zustand/DOM-free with comprehensive Vitest unit tests (`catalog.test.ts`, `graph.test.ts`, `storage.test.ts`) + `useSkillTreeStore.test.ts`.
