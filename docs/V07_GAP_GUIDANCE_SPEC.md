# Life RPG v0.7 — Target-Driven Capability Map & Gap Guidance Spec

## 1. Product Purpose

Turn the skill map from a passive checkbox list into a **genuinely useful personal guidance system** on top of the comfortable `30ca590` light-mode **rectangular card × real `T1–T4` tier grid** layout:

1. **Honest Behavioral Scale (`Lv.0` – `Lv.3`)**: Every skill defines concrete, recognizable real-world criteria for `Lv.1`, `Lv.2`, and `Lv.3` so the user can accurately self-assess where they stand today.
2. **Target Profiles + Automatic Gap Analysis**: Choose one of 4 concrete Client Engineer Target Profiles (each with explicit required levels on key skills). The pure Gap Engine immediately computes `gap = requiredLevel - currentLevel`, filters out irrelevant skills, and spotlights the **Top 3 highest-value breakthroughs** right now.
3. **Level-Aware Transition Guide (Inside Drawer)**: Instead of generic slogans or heavy 5-step exam forms, clicking any skill dynamically focuses on the user's **next level transition** (`Lv.0→1`, `Lv.1→2`, or `Lv.2→3`), presenting 3 concise, high-signal cards:
   - **为什么这关值钱** (`whyItMatters`)
   - **常见「假掌握」陷阱** (`commonTrap`)
   - **1 个最小实战切片 (1–2 小时闭环)** (`practiceSlice`)
4. **Capability Asset Notes & AI Brief Export**: Each node lets the user record optional real-world takeaways/evidence notes (turning into a personal asset log), plus a 1-click **"复制差距简报给 AI"** generator so users can bring their exact current state + top gaps into any AI coach session.

---

## 2. Domain Model (`src/domain/types.ts`)

```ts
export type BranchId = 'runtime' | 'ui' | 'data' | 'perf' | 'arch' | 'leverage'
export type Tier = 1 | 2 | 3 | 4
export type SkillLevel = 0 | 1 | 2 | 3

export interface Branch {
  id: BranchId
  name: string
  color: string
}

export interface TransitionGuide {
  /** Target level this transition moves the user into (1, 2, or 3). */
  toLevel: 1 | 2 | 3
  /** Concrete behavioral criteria that proves arrival at this level. */
  criteria: string
  /** A sharp "false mastery" trap people fall into at this stage. */
  commonTrap: string
  /** One concrete 1–2 hour practice slice / real-work action to cross this level. */
  practiceSlice: string
}

export interface SkillNode {
  id: string
  branchId: BranchId
  tier: Tier
  name: string             // Short, crisp 2–6 char skill name
  summary: string          // 1-sentence plain-Chinese explanation
  whyItMatters: string     // Why this skill pays off in real work / interviews / promotion
  prerequisites: string[]  // Direct prerequisite skill IDs (acyclic DAG)
  transitions: [TransitionGuide, TransitionGuide, TransitionGuide] // Lv.0->1, Lv.1->2, Lv.2->3
}

export interface TargetProfile {
  id: string
  order: number
  title: string
  subtitle: string
  outcome: string          // Concrete picture of "who you become / what you can reliably own"
  /** Map of skillId -> minimum required SkillLevel (1 | 2 | 3). Skills not listed are optional for this profile. */
  requirements: Record<string, 1 | 2 | 3>
}

export interface NodeProgress {
  level: SkillLevel
  note: string
  updatedAt?: string
}

export type Progress = Partial<Record<string, NodeProgress>>

export interface SaveData {
  schemaVersion: 7
  targetProfileId: string | null
  progress: Progress
}
```

---

## 3. Authentic Asymmetric 28-Node Catalog (`src/domain/catalog.ts`)

Natural `T1–T4` tier placement (0, 1, 2, or 3 nodes per cell — NEVER forcing unrelated skills onto the same tier!):

Tiers:
- `T1`: `独立根基` — 日常开发先站稳脚跟的核心基本功
- `T2`: `模块纵深` — 能独立接住完整业务模块与工程质量
- `T3`: `系统攻坚` — 透视底层与性能，能解决跨模块棘手难题
- `T4`: `团队引领` — 定义架构、体系与技术方向，扩大影响半径

Branches (6):
- `runtime`: **语言与运行时** (`#0d9488`)
- `ui`: **界面与交互** (`#2563eb`)
- `data`: **数据与排障** (`#ea580c`)
- `perf`: **性能专项** (`#d97706`)
- `arch`: **架构与工程** (`#7c3aed`)
- `leverage`: **AI 与杠杆** (`#db2777`)

### Complete 28 Nodes (Exact IDs, Branches, Tiers, Prerequisites, Short 2–6 char Names)

#### Branch 1: `runtime` — 语言与运行时 (5 nodes)
1. `kotlin` (T1, prereqs: `[]`) — **Kotlin**
2. `coroutines` (T2, prereqs: `['kotlin']`) — **协程与 Flow**
3. `concurrency` (T2, prereqs: `['kotlin']`) — **并发与线程**
4. `art-gc` (T3, prereqs: `['concurrency']`) — **ART / GC**
5. `ndk` (T3, prereqs: `['art-gc']`) — **NDK 底层**

#### Branch 2: `ui` — 界面与交互 (5 nodes)
6. `lifecycle` (T1, prereqs: `[]`) — **生命周期**
7. `view-draw` (T1, prereqs: `['lifecycle']`) — **View 绘制**
8. `recyclerview` (T2, prereqs: `['view-draw']`) — **列表复用**
9. `compose` (T2, prereqs: `['kotlin', 'lifecycle']`) — **Compose**
10. `render-pipe` (T3, prereqs: `['view-draw', 'recyclerview']`) — **渲染管线**

#### Branch 3: `data` — 数据与排障 (6 nodes)
11. `network` (T1, prereqs: `[]`) — **网络请求**
12. `local-db` (T1, prereqs: `[]`) — **本地存储**
13. `image-cache` (T2, prereqs: `['network', 'view-draw']`) — **图片与缓存**
14. `debug-tools` (T2, prereqs: `['network', 'lifecycle']`) — **调试排障**
15. `memory-opt` (T3, prereqs: `['image-cache', 'art-gc']`) — **内存治理**
16. `stability` (T3, prereqs: `['memory-opt', 'debug-tools']`) — **崩溃稳定性**

#### Branch 4: `perf` — 性能专项 (5 nodes — intentionally 0 in T1!)
17. `perfetto` (T2, prereqs: `['debug-tools']`) — **Perfetto**
18. `startup-opt` (T3, prereqs: `['perfetto', 'lifecycle']`) — **启动优化**
19. `jank-opt` (T3, prereqs: `['perfetto', 'render-pipe']`) — **卡顿治理**
20. `size-power` (T3, prereqs: `['perfetto', 'gradle']`) — **包体与功耗**
21. `apm-system` (T4, prereqs: `['startup-opt', 'jank-opt', 'stability']`) — **APM 体系**

#### Branch 5: `arch` — 架构与工程 (8 nodes)
22. `app-arch` (T1, prereqs: `[]`) — **应用架构**
23. `gradle` (T1, prereqs: `[]`) — **Gradle**
24. `mvvm-mvi` (T2, prereqs: `['app-arch', 'coroutines']`) — **MVVM / MVI**
25. `unit-test` (T2, prereqs: `['mvvm-mvi']`) — **单元测试**
26. `modular` (T2, prereqs: `['app-arch', 'gradle']`) — **模块化**
27. `build-speed` (T3, prereqs: `['modular']`) — **构建提速**
28. `kmp` (T3, prereqs: `['coroutines', 'modular']`) — **KMP 跨端**
29. `ci-cd` (T3, prereqs: `['modular', 'unit-test']`) — **CI / CD**
30. `arch-evo` (T4, prereqs: `['modular', 'kmp', 'build-speed']`) — **架构演进**

#### Branch 6: `leverage` — AI 与杠杆 (5 nodes)
31. `ai-collab` (T1, prereqs: `[]`) — **AI 协作**
32. `tech-design` (T2, prereqs: `['mvvm-mvi']`) — **技术方案**
33. `on-device-ai` (T3, prereqs: `['ai-collab', 'perfetto']`) — **端侧 AI**
34. `cross-team` (T3, prereqs: `['tech-design']`) — **跨端推动**
35. `tech-owner` (T4, prereqs: `['cross-team', 'arch-evo']`) — **技术引领**

*(Total: 35 authentic skills across 6 branches × T1–T4, with genuine asymmetric density: T1=7, T2=11, T3=14, T4=3!)*

**Content Quality Requirement for Codex**:
Every single one of the 35 skills MUST have **genuinely authentic, specific, non-boilerplate Simplified Chinese** `summary`, `whyItMatters`, and all 3 `transitions` (`Lv.0→1`, `Lv.1→2`, `Lv.2→3` with concrete `criteria`, sharp `commonTrap`, and a realistic 1–2 hour `practiceSlice`). No generic copy-paste templates!

---

## 4. Four Concrete Target Profiles (`src/domain/catalog.ts`)

1. `solid-ic` — **独立客户端研发** (`能稳稳接住业务模块并独立交付`)
   - `outcome`: `能够独立承担常规到中等复杂度的客户端业务需求，代码边界清晰、状态稳定、能自测排障，具备一线团队正式研发胜任力。`
   - `requirements`: `{ kotlin: 2, coroutines: 2, lifecycle: 2, 'view-draw': 1, recyclerview: 2, compose: 1, network: 2, 'local-db': 2, 'debug-tools': 2, 'app-arch': 2, 'mvvm-mvi': 2, 'unit-test': 1, 'ai-collab': 2 }` (13 skills)

2. `perf-specialist` — **性能与体验专家** (`卡顿、启动、内存与崩溃的终结者`)
   - `outcome`: `团队遇到难啃的掉帧、慢启动、OOM 或线上稳定性下滑时第一个找你；你能用数据定位根因，并建立长期防劣化机制。`
   - `requirements`: `{ kotlin: 2, concurrency: 2, 'art-gc': 2, 'view-draw': 2, recyclerview: 2, 'render-pipe': 2, 'image-cache': 2, 'debug-tools': 2, 'memory-opt': 2, stability: 2, perfetto: 3, 'startup-opt': 2, 'jank-opt': 3, 'apm-system': 2 }` (14 skills)

3. `arch-multiplatform` — **架构与多端主力** (`驾驭大工程、构建与跨端演进`)
   - `outcome`: `不仅能写好单模块，还能拆清大型 App 的模块依赖、压低编译耗时，并推动 KMP / 多端共享与自动化流水线落地。`
   - `requirements`: `{ kotlin: 2, coroutines: 2, 'app-arch': 3, gradle: 2, 'mvvm-mvi': 2, 'unit-test': 2, modular: 3, 'build-speed': 2, kmp: 2, 'ci-cd': 2, 'arch-evo': 2, 'tech-design': 2 }` (12 skills)

4. `tech-owner` — **技术方向 Owner** (`定方案、带节奏、对产品结果负责`)
   - `outcome`: `跳出纯需求实现视角，能把复杂业务与技术债整理成清晰演进方案，用 AI 与工程杠杆放大团队产出，并对长期业务结果负责。`
   - `requirements`: `{ 'app-arch': 3, modular: 2, 'arch-evo': 2, stability: 2, 'ai-collab': 3, 'tech-design': 3, 'on-device-ai': 2, 'cross-team': 3, 'tech-owner': 2 }` (9 skills)

---

## 5. Pure Gap Analysis & AI Brief Engine (`src/domain/gap.ts`)

Pure, deterministic, unit-tested functions:

1. `computeGapPlan(targetProfileId, nodes, profiles, progress)`:
   - Returns `null` if `targetProfileId` is null or unknown.
   - Otherwise inspects every `(skillId, requiredLevel)` in `profile.requirements`:
     - Computes `currentLevel = progress[skillId]?.level ?? 0`, `gap = Math.max(0, requiredLevel - currentLevel)`, `met = currentLevel >= requiredLevel`.
     - Computes whether prerequisites are reasonably ready: `prereqsReady` = every direct prerequisite has `currentLevel >= 1` (or has no prerequisites).
     - Ranks all unmet skills (`gap > 0`) to recommend the **Top 3 highest-value breakthroughs** (`topBreakthroughs`):
       - Priority order:
         1. `prereqsReady` first (actionable right now without jumping ahead)
         2. Lower `tier` first (build solid T1/T2 roots before T3/T4)
         3. Smaller immediate step (`currentLevel === requiredLevel - 1` gets a slight momentum boost) or larger gap tie-breaker
         4. Deterministic catalog order fallback
       - For each breakthrough, attach: `node`, `currentLevel`, `requiredLevel`, `gap`, `prereqsReady`, `nextTransition` (the exact `TransitionGuide` for `currentLevel + 1`), and a clear Chinese `reason` (e.g. `前置基础已就绪，从 Lv.1 跨到 Lv.2 即可达标` or `当前目标的关键底座，建议优先补齐`).
     - Also returns `requiredIds: Set<string>`, `metCount`, `totalRequired`, `readinessPercent`, `highlightedEdgeKeys: Set<string>` (edges between required skills and their ancestors).

2. `computeSummary(nodes, progress)`:
   - `nodeCount` (35), `touchedCount` (`level >= 1`), `competentCount` (`level >= 2`), `seniorCount` (`level === 3`), `assetCount` (nodes with non-empty `note`).

3. `buildAiCoachingBrief(save, nodes, profiles)`:
   - Produces a crisp, structured Simplified Chinese Markdown brief summarizing:
     - Selected Target Profile & readiness (`X / Y 达标`)
     - Current strengths (`Lv.2` / `Lv.3` skills)
     - Top 3 prioritized Gaps (`当前 Lv -> 目标 Lv` + next transition criteria)
     - Recent personal notes/assets (if any)
     - A ready-to-use closing instruction asking an AI coach to suggest concrete next-week practice tailored to the user's actual work.

---

## 6. Storage & Store (`src/domain/storage.ts`, `src/store/useSkillTreeStore.ts`)

- `SCHEMA_VERSION = 7`, `storageKey = 'life-rpg-skill-tree-v7'`, `package.json` & `package-lock.json` version `0.7.0`.
- Default initial `targetProfileId`: `'solid-ic'` (so on very first visit, the page ALREADY shows active Gap Guidance instead of an empty blank screen!).
- Store actions:
  - `selectTargetProfile(profileId: string | null)`
  - `setNodeLevel(nodeId: string, level: SkillLevel)`
  - `setNodeNote(nodeId: string, note: string)`
  - `exportJson()` / `importJson(json)` / `reset()` / `dismissToast()`
- Strict Vitest unit tests covering `catalog.test.ts` (35 nodes, 6 branches, 4 profiles, DAG acyclicity, non-empty concrete transitions for all 35 nodes), `gap.test.ts` (gap calculation, readiness percent, prereq-aware ranking, AI brief generation), `storage.test.ts`, and `useSkillTreeStore.test.ts`.
