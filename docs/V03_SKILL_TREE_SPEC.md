# Life RPG v0.3 — Client Engineer Skill Tree & Career Path Navigator Spec

## 1. Product North Star

Build a focused, interactive **Client / Android Engineer Skill Tree & Career Path Navigator** that directly answers three questions:
1. **Where am I going? (未来会变成什么样)** — Show the 6-chapter career evolution and the 6-branch × 38-node (`T1 → T4`) capability tree so the user can clearly see what higher-tier engineers actually own.
2. **Which way should I push next? (下一步往哪努力)** — Let the user pin any future **Chapter** or **High-Tier Skill Node** as their **Destination (北极星目标)**; immediately highlight the exact prerequisite dependency chain (DAG path) from T1 entry nodes to that destination, dim unrelated branches, and spotlight the next actionable frontier step.
3. **How do I know I truly gained it? (怎么确认真的有收获)** — Separate **learning process (`P0–P4`)** from **verified capability (`T1–T4`)**. Unlocking a node requires recording concrete real-world evidence/takeaway (turning the tree into a lasting portfolio of earned capabilities, not fake XP).

> **Scope Note**: Focus exclusively on the **Career Skill Tree** experience for v0.3. Remove the generic v0.2 radar chart / daily energy check-in / generic quest board so the product feels cohesive, deep, and purposeful. Keep domain/store modular so additional trees (e.g., Body & Energy) can be added cleanly in future versions.

> **Privacy Note**: This repository is public. All catalog copy must be clean, de-identified, and broadly applicable to Client / Android Engineers — zero personal history, real names, or company names.

---

## 2. Domain Model (`src/domain/`)

### 2.1 Dual-Scale Progression
- **Learning Path (`P0`–`P4`)** for entry nodes (`0 → T1`):
  - `P0` 识途 — 理解问题边界与价值，明确暂时不需要学什么
  - `P1` 建模 — 用自己的话画出最小概念、边界与常见失败
  - `P2` 跟练 — 复现官方或可信示例并读懂结果
  - `P3` 变式 — 主动改变条件、制造失败并定位差异
  - `P4` 独立挑战 — 闭卷完成边界清晰的小作品，留下可审查产物
- **Responsibility & Impact Tier (`T1`–`T4`)** for all 38 nodes:
  - `T1` 独立根基 — 在个人代码范围内稳定使用，以真实证据通过入口关
  - `T2` 模块纵深 — 独立负责一个模块或一类问题，可重复交付
  - `T3` 系统攻坚 — 对跨模块系统性问题负责，能推动闭环
  - `T4` 团队引领 — 定义问题、技术路线与平台能力，对跨周期结果负责

### 2.2 Six Capability Branches & 38 Nodes (with Explicit DAG Prerequisites)

Each node has:
- `id: string`
- `branchId: BranchId` (`'runtime' | 'system' | 'perf' | 'build' | 'arch' | 'ai'`)
- `tier: 1 | 2 | 3 | 4`
- `name: string`
- `summary: string` (concise description of what problems you can reliably own at this node)
- `prerequisites: string[]` (DAG edges pointing to earlier-tier prerequisite node IDs — within the same branch or cross-branch where realistic!)
- `entryGuide?: EntryGuide` (for the 7 `0 → T1` entry nodes: 5 concrete `P0..P4` step prompts, `proofCriteria`, and curated official `resources: { title: string; url: string }[]`)
- `proofHint: string` (for T2–T4 nodes: concrete real-world deliverable/impact criteria that prove arrival)

#### Branch A: `runtime` — 语言与运行时 (`#34d399` emerald)
- **T1**: `kt-core` (Kotlin 语言纵深, prereqs: `[]`), `jvm-mem` (JVM / ART 内存模型与 GC, prereqs: `[]`)
- **T2**: `concurrency` (线程模型与并发治理, prereqs: `['kt-core', 'jvm-mem']`), `art-runtime` (ART 运行时机制, prereqs: `['jvm-mem']`)
- **T3**: `ndk-native` (NDK 与 Native 层, prereqs: `['art-runtime', 'concurrency']`)
- **T4**: `rust-client` (Rust 客户端底层模块, prereqs: `['ndk-native']`)

#### Branch B: `system` — 系统与 Framework (`#38bdf8` sky)
- **T1**: `components` (组件与生命周期真相, prereqs: `[]`)
- **T2**: `binder` (Binder 与 IPC, prereqs: `['components']`), `render` (渲染管线与掉帧, prereqs: `['components']`)
- **T3**: `sys-svc` (系统服务与启动链路, prereqs: `['binder']`), `proc-mem` (进程调度与后台限制, prereqs: `['components', 'jvm-mem']`)
- **T4**: `aosp` (AOSP 源码级能力, prereqs: `['sys-svc', 'proc-mem', 'render']`)

#### Branch C: `perf` — 性能与稳定性 (`#fb923c` orange)
- **T1**: `profiling` (性能观测工具链, prereqs: `[]`)
- **T2**: `startup` (启动优化, prereqs: `['profiling', 'components']`), `jank` (流畅度与卡顿治理, prereqs: `['profiling', 'render']`), `memory` (内存治理与 OOM, prereqs: `['profiling', 'jvm-mem']`)
- **T3**: `apk-size` (包体积治理, prereqs: `['profiling', 'gradle']`), `stability` (稳定性与崩溃治理, prereqs: `['memory', 'concurrency']`), `power-net` (功耗与网络优化, prereqs: `['profiling', 'proc-mem']`)
- **T4**: `apm` (自研 APM 与性能大盘, prereqs: `['startup', 'jank', 'stability']`)

#### Branch D: `build` — 工程与构建体系 (`#a78bfa` violet)
- **T1**: `gradle` (Gradle 构建原理与提速, prereqs: `[]`)
- **T2**: `bytecode` (字节码插桩, prereqs: `['gradle', 'jvm-mem']`), `modular` (模块化与依赖治理, prereqs: `['gradle', 'arch-pattern']`)
- **T3**: `hook` (运行时 Hook 与干预, prereqs: `['bytecode', 'art-runtime']`), `cicd` (流水线与质量卡口, prereqs: `['gradle', 'modular']`)
- **T4**: `platform` (基础库与平台化设计, prereqs: `['modular', 'cicd']`)

#### Branch E: `arch` — 架构与跨端 (`#f472b6` rose)
- **T1**: `arch-pattern` (应用架构与状态管理, prereqs: `[]`)
- **T2**: `compose` (Compose 与声明式 UI 纵深, prereqs: `['arch-pattern', 'kt-core']`), `dynamic` (动态化与容器技术, prereqs: `['arch-pattern', 'components']`)
- **T3**: `kmp` (KMP 跨端共享, prereqs: `['kt-core', 'arch-pattern', 'modular']`), `harmony` (鸿蒙与多端一致性, prereqs: `['arch-pattern', 'components']`)
- **T4**: `arch-decision` (架构决策与技术选型, prereqs: `['modular', 'kmp', 'compose']`)

#### Branch F: `ai` — AI 与影响力 (`#facc15` amber)
- **T1**: `ai-dev` (AI 辅助研发, prereqs: `[]`)
- **T2**: `influence` (技术表达与影响力, prereqs: `['ai-dev', 'arch-pattern']`), `on-device-ai` (端侧推理工程, prereqs: `['ai-dev', 'profiling']`)
- **T3**: `cross-team` (跨团队推动力, prereqs: `['influence', 'modular']`), `ai-arch` (AI 能力的客户端架构, prereqs: `['on-device-ai', 'arch-pattern']`)
- **T4**: `tech-owner` (技术方向 Owner, prereqs: `['cross-team', 'arch-decision']`)

### 2.3 Seven `0 → T1` Entry Nodes (Rich Learning Guides)
Include the 7 entry guides (`kt-core`, `jvm-mem`, `components`, `profiling`, `gradle`, `arch-pattern`, `ai-dev`), each with:
- Clear `summary`
- 5 concrete steps (`P0` 识途, `P1` 建模, `P2` 跟练, `P3` 变式, `P4` 独立挑战)
- Clear `proofCriteria`
- 3 official documentation links (Kotlin Docs, Android Developers, Perfetto, Gradle Docs, SWEBOK/Google Eng Practices, etc.)

### 2.4 Six Career Evolution Chapters (`src/domain/catalog.ts`)
Define the 6 chapters that answer **"将来会变成什么样"**:
1. `ch-1` **掌控工具** (`Kotlin 与 Android 独立能力`) — linked target nodes: `['kt-core', 'components', 'arch-pattern']`
2. `ch-2` **掌控平台** (`客户端状态与系统机制`) — linked target nodes: `['jvm-mem', 'concurrency', 'render', 'profiling']`
3. `ch-3` **掌控交付** (`复杂条件下稳定闭环`) — linked target nodes: `['gradle', 'cicd', 'stability', 'ai-dev']`
4. `ch-4` **掌控变化** (`可演进架构与跨端`) — linked target nodes: `['modular', 'compose', 'kmp', 'arch-decision']`
5. `ch-5` **掌控机制** (`形成不可替代的技术深度`) — linked target nodes: `['startup', 'jank', 'memory', 'apm']`
6. `ch-6` **掌控结果** (`从技术实现走向产品与团队引领`) — linked target nodes: `['influence', 'cross-team', 'platform', 'tech-owner']`

Each chapter includes: `id`, `order`, `title`, `subtitle`, `horizon` (e.g. `阶段 1`, `阶段 2`...), `identityShift` ("能够有证据地说：..."), `bossChallenge`, `proofSummary`, and `targetNodeIds`.

---

## 3. Pure DAG & Navigation Engine (`src/domain/graph.ts`)

Must provide pure, unit-tested functions:
1. `validateCatalog(branches, nodes, chapters)` — checks unique IDs, valid branch references, valid prerequisite references, valid chapter target references, and **zero DAG cycles** (Kahn's algorithm / DFS cycle check).
2. `getAncestorIds(targetIds: string[], nodes)` — returns the complete set of prerequisite node IDs required to reach `targetIds` (transitive closure).
3. `getDirectUnlockIds(nodeId: string, nodes)` — returns nodes that directly depend on `nodeId` ("点亮它之后解锁什么").
4. `computeNavigationPlan(destination, nodes, chapters, progress)`:
   - `destination` can be `{ kind: 'node'; nodeId: string }`, `{ kind: 'chapter'; chapterId: string }`, or `null`.
   - Returns:
     - `highlightedNodeIds: Set<string>` (target(s) + all transitive prerequisites)
     - `highlightedEdgeKeys: Set<string>` (`"${prereqId}->${nodeId}"` for edges on the highlighted path)
     - `remainingCount: number` (how many nodes on the highlighted path are not yet unlocked)
     - `frontierNodeIds: string[]` (unlocked-ready nodes on the path: not unlocked yet, and all their prerequisites ARE unlocked — i.e., **the exact next steps you can act on right now!**)
     - `nextStepHint`: concrete actionable next step (e.g. if a frontier node is a T1 entry with P0–P4, points to its exact next uncompleted `P` step or "补充证据点亮 T1").
5. `computeProgressSummary(nodes, chapters, progress)`:
   - Total unlocked T1 entries (`x / 7`), total unlocked nodes (`x / 38`), total completed P-steps (`x / 35`), touched branches (`x / 6`), and current active chapter.

---

## 4. User Progress & Unlocking Rules (`src/domain/progress.ts` & `src/domain/storage.ts`)

Each node's progress (`NodeProgress`):
- `steps?: [boolean, boolean, boolean, boolean, boolean]` (for `0 → T1` entry nodes)
- `evidence: string` (real-world deliverable / artifact link / key takeaway)
- `unlocked: boolean`
- `unlockedAt?: string`
- `updatedAt?: string`

Unlocking rules:
- **For `0 → T1` entry nodes**: Requires all 5 `P0–P4` steps completed AND non-empty meaningful `evidence` (>= 8 chars trimmed) before `unlocked` can be set to `true` (gives a clear, helpful inline validation message if missing). Users can also edit evidence or unmark/undo cleanly.
- **For `T2–T4` nodes**: Users can record real-world project evidence (>= 8 chars trimmed) to mark a node unlocked (even if they haven't formally ticked every T1 checkbox yet — because experienced engineers may already have real production evidence in a T2/T3 area; show a gentle note if prerequisites aren't marked yet, rather than hard-blocking them!).
- **Persistence**: Zustand `persist` with `schemaVersion: 3` (`life-rpg-skill-tree-v3`), full JSON export/import with strict schema validation, and one-click reset.

---

## 5. Visual Design & Interactive Experience

Design aesthetic: **Calm, Crisp Dark Tactical Map** (`#090e17` deep slate/obsidian canvas, subtle coordinate grid, refined glass/surface panels, distinct branch accent colors, crisp typography, smooth micro-interactions).

### Layout Structure
1. **Top Navigation Bar**:
   - Title: `Life RPG · 客户端修业技能树`
   - Compact live metrics: `T1 入口 x/7` · `P0–P4 步骤 x/35` · `已点亮节点 x/38`
   - Actions: `存档管理` (Export/Import JSON + Reset)
2. **6-Chapter Future Vision Strip (顶部远景主线带)**:
   - Displays the 6 chapters (`01 掌控工具` → `06 掌控结果`) as an interactive horizontal progression bar (horizontally scrollable on mobile).
   - Clicking a chapter sets it as the **Active Destination (北极星目标)** and reveals a sleek **Destination Navigation Bar** right below:
     - Shows **Future Identity Shift** ("到达这里，你会成为：...") + Boss challenge
     - Shows **Path Stats** ("路径共 X 个节点 · 已点亮 Y · 还差 Z 个")
     - Shows **Next Frontier Action Chip** ("下一步建议推进：`Kotlin 语言纵深 · P0 识途` → 点击直接打开")
     - Button to `清除目标聚焦` (return to full-tree view).
3. **Interactive Skill Tree Canvas (核心主舞台)**:
   - Toolbar above tree:
     - View switcher: **`全景技能树`** (all 6 branches side-by-side in 4 tier rows `T1` → `T4` with crisp **SVG Bezier dependency edges** connecting prerequisites to unlocks!) vs **`单分支视图`** (focus on 1 branch at a time — also automatic friendly fallback on narrow mobile screens).
     - Quick filter pills: `全部节点` / `仅看目标路径` / `7 个 0→T1 入口` / `已点亮`
     - Subtle legend: `当前可推进 (Frontier)` · `探索中 (P0–P4)` · `已用证据点亮` · `目标路径`
   - **SVG Dependency Lines**:
     - Dynamically measured or deterministically laid out in a clean CSS Grid + synchronized SVG overlay layer (using `ResizeObserver` + node `data-node-id` rects, or deterministic grid coordinates) so edges ALWAYS align accurately with node cards across window resizes!
     - When no destination is active: subtle low-opacity structural edges; hovering a node highlights its immediate prerequisites and direct unlocks!
     - When a destination (Chapter or Node) is pinned: **every node & edge on the transitive prerequisite path lights up sharply**, non-path nodes gently dim (`opacity: 0.28`), and **Frontier nodes** (ready to work on right now!) show a crisp highlight ring + `下一步` badge!
   - **Node Cards**:
     - Show node name, branch accent dot/bar, tier badge (`T1`–`T4`), compact progress indicator (`P 3/5` mini segmented bar for T1 entries, `✓ 已点亮` badge when unlocked, `★ 目标` badge when pinned as destination, `▶ 下一步` when frontier).
4. **Right Slide-Over Node Drawer (`src/features/detail/NodeDetailDrawer.tsx`)**:
   - Opens smoothly on clicking any node (Esc / backdrop click to close).
   - Top bar: Branch badge, Tier meaning, Node Title, **"设为目标目的地 / 取消目标"** button.
   - Section 1 — **能力定位与关系**:
     - What this node means (`summary`).
     - **前置依赖** (clickable chips showing unlock status) & **点亮后解锁** (clickable chips to jump directly to downstream nodes!).
   - Section 2 — **推进路径**:
     - For `0→T1` entries: interactive `P0–P4` 5-step checklist with descriptions.
     - For `T2–T4` nodes: clear tier responsibility description + clickable jump to any unfinished prerequisites on its path.
   - Section 3 — **真实收获与证据（点亮凭证）**:
     - Shows `proofCriteria` / `proofHint`.
     - Textarea to write concrete evidence (project outcome, link, repo, takeaway).
     - Primary CTA: `保存证据并点亮节点` (or `更新证据` / `撤销点亮`).
   - Section 4 — **精选参考资料** (for entry nodes, external links).
5. **Toast Feedback**:
   - Subtle toast on completing a P-step, unlocking a node with evidence, pinning a destination, or importing/exporting save data.

---

## 6. Testing Requirements (Vitest)

Must include unit & integration tests:
- `src/domain/__tests__/catalog.test.ts`: Validates all 6 branches, 38 nodes, 7 entry guides, 6 chapters, zero duplicate IDs, zero broken prerequisite/chapter links, and **zero cycles in the DAG**.
- `src/domain/__tests__/graph.test.ts`: Tests transitive ancestor traversal, direct unlock lookup, destination path highlighting (node destination & chapter destination), frontier calculation when some prerequisites are unlocked, and next-step hints.
- `src/domain/__tests__/storage.test.ts`: Tests JSON export/import roundtrip, malformed JSON rejection, and graceful handling of legacy v0.2/unknown saves.
- `src/store/useSkillTreeStore.test.ts`: Tests toggling P0–P4 steps, blocking T1 unlock until P0–P4 + evidence are ready, unlocking T1 & T2 nodes with evidence, pinning/clearing destinations, undo/reset, and import/export.
