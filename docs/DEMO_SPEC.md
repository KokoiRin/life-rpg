# Life RPG — v0.2 Playable Demo Specification

## 1. Product Goal

Deliver a crisp, zero-pressure, immediately playable **Life RPG Web Demo** centered on two interconnected pillars:
- **Career (`career`)**: Long-term skill progression, leverage, and tangible milestone achievements.
- **Body & Energy (`vitality`)**: Daily energy pool (AP), recovery, physical capacity, and burnout prevention.

The Demo must feel like a refined, modern personal HUD — **not** a childish game and **not** a stressful corporate KPI tracker.

## 2. Core Data Model (`src/domain/types.ts`)

### Domains
- `career` (Sky / Indigo accent)
- `vitality` (Emerald / Amber accent)

### Attributes (6 starter dimensions, extensible)
Career domain:
1. `core-skill` — **专业硬实力** (Core technical/professional mastery)
2. `leverage` — **杠杆与表达** (Communication, tools/AI leverage, structured thinking)
3. `impact` — **成果影响力** (Completed projects, portfolio, tangible career outcomes)

Vitality domain:
4. `recovery` — **睡眠恢复力** (Sleep rhythm & restoration quality)
5. `fitness` — **体能耐力** (Cardio, strength, posture, physical resilience)
6. `focus` — **专注续航** (Deep work stamina without mental fog)

Each `AttributeStat` has:
- `id`, `name`, `domain`, `description`
- `level` (starts at 1, computed or maintained cleanly via pure progression curve)
- `xp` (total or current-level XP — define one canonical representation in `src/domain/progression.ts`, e.g., `totalXp` as single source of truth so level/progress/undo math is always 100% consistent and reversible!)
- `milestones: SkillMilestone[]`: Lv.1 → Lv.5 concrete real-world capability milestones (each with `id`, `targetLevel`, `title`, `criteria`, `completed`). Completing a milestone grants bonus XP and marks real-world growth!

### Energy & Daily Check-In
- `energy` (`0..100`) and derived **Player Status Buff/Debuff** (pure function in `src/domain/energy.ts`):
  - `>= 75`: **状态在线 (Flow Ready)** — 适合推进高难度职业主线
  - `45..74`: **平稳续航 (Steady)** — 适合推进常规任务与轻量主线
  - `< 45`: **低电量预警 (Low Battery)** — 建议优先恢复精力，避免透支硬卷
- **10-Second Daily Check-In**: User taps a quick energy mood/sleep preset (e.g., `精力充沛`, `状态一般`, `有点疲惫`) + optional short note to update energy and log a check-in event.

### Quests (`QuestItem`)
- `id`, `title`, `domain`, `attributeId`, `kind: 'main' | 'daily'`
- `xpReward` (number), `energyCost` (number, can be negative for recovery tasks that *restore* energy!)
- `completed`, `completedAt?`, `createdAt`
- Supports:
  - Toggle complete / undo (cleanly updates `totalXp`, `energy`, and appends/reverts activity log)
  - Filter by domain (`all | career | vitality`) and kind (`all | main | daily`)
  - Create custom quest (lightweight inline form/modal)
  - Delete custom quest

### Activity Log (`ActivityEvent`)
- Tracks recent completions, milestone unlocks, level-ups, and daily check-ins with timestamp and XP/energy delta.

## 3. Core Feature: "Next Best Action" Recommender (`src/domain/recommender.ts`)

A pure deterministic function `recommendNextActions(state, options?)` that answers **"告诉我下一步该提升哪里"**:
1. **Energy Guardrail**: If `energy < 45` (Low Battery) and there is an incomplete recovery/vitality quest (especially `energyCost < 0`), prioritize it first with a clear human explanation ("当前精力偏低，先恢复状态再推进职业主线更高效").
2. **Near Level-Up / Momentum**: If an attribute is close to leveling up (e.g., >= 65% progress to next level) and has an incomplete quest, boost its score.
3. **Bottleneck / Balance**: Highlight the lagging career or vitality attribute so the user sees where their next high-leverage gain is, prioritizing `main` quests when energy is high (`>= 70`) and lighter quests when energy is moderate.
4. Returns ranked recommendations (top 1 primary + ability to cycle "换一个建议") with:
   - `questId` (or `milestoneId`)
   - `headline` & `reason` (concise Chinese rationale)
   - `tag` (e.g., `优先回血`, `临门一脚`, `主线突破`, `补齐短板`)

## 4. UI Layout & Interactive Experience

Design aesthetic: **Refined Dark HUD** (`slate-950` canvas, `slate-900/70` cards with subtle `slate-800` borders, crisp typography, smooth transitions, no cluttered neon noise).

### Main Layout (Desktop 2-column / Mobile stacked)
1. **Top Header & Player HUD**:
   - Brand + Editable Player Name / Title (click to edit inline)
   - Overall Level badge (derived from total attribute levels/XP) + Total XP
   - Energy Bar (`energy / 100`) + Status Buff pill
   - Quick actions: **今日状态快检**, **存档管理 (导出 JSON / 导入 JSON / 重置 Demo)**
2. **Hero Spotlight:「系统建议 · 下一步行动」Card**:
   - Shows the #1 recommended action, its rationale tag & explanation, XP/energy impact, a primary **"立即完成 / 打卡"** button, and a **"换一条建议"** cycle button.
3. **Left Column — 能力可视化面板**:
   - **6-Axis Custom SVG Radar Chart** (`src/components/RadarChart.tsx`):
     - Clean polygon grid, axis labels, glowing translucent fill, interactive hover/click on each axis to focus that attribute.
   - **Attribute Cards Grid**:
     - Grouped or badged by `职业` / `身体精力`, showing Level, XP progress bar, and clicking an attribute opens/expands its **技能里程碑阶梯 (Lv.1–Lv.5)** where users can inspect criteria and check off real milestones!
4. **Right Column — 任务板 & 成长轨迹**:
   - **Quest Board**:
     - Filter pills (`全部 / 职业 / 身体精力`, `全部 / 主线 / 日常`)
     - Quick "+ 新增任务" toggle form (title, attribute, main/daily, XP, energy impact)
     - Clean interactive quest rows with XP badge, energy cost/restore badge, and delete option
   - **Recent Growth Log**:
     - Compact scrollable feed showing recent quest completions, check-ins, and level-up highlights.
5. **Feedback Micro-interactions**:
   - Non-intrusive toast notification on XP gain / Level Up (e.g., `🎉 专业硬实力 升至 Lv.2！`).

## 5. Seed Data (Zero-Pressure Starter State)

Ship with a relatable, realistic, immediately interactive starter state (mid-progress across 6 attributes, realistic Lv.1–Lv.5 milestones for each, 6–8 curated Career + Vitality starter quests including energy-restoring tasks, and 2–3 initial log entries) so the radar chart, recommender, and quest board look alive the very first second the page opens.

## 6. Testing Requirements (Vitest)

Must include comprehensive unit tests in `src/domain/__tests__/` covering:
- `progression.test.ts`: XP → Level curve, progress percentage, level-up thresholds, edge cases (0 XP, exact boundary, undo/decrement).
- `energy.test.ts`: Energy clamping (`0..100`), status buff classification thresholds, check-in effects.
- `recommender.test.ts`: Low-energy recovery priority, high-energy main-quest priority, near-level-up boost, all-completed empty state handling.
- `storage.test.ts`: Valid JSON export/import roundtrip and rejection of malformed/invalid payloads.
