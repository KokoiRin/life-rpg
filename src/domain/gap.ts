import { tiers } from './catalog'
import type {
  Branch,
  Progress,
  SaveData,
  SkillLevel,
  SkillNode,
  TargetProfile,
  TransitionGuide,
} from './types'

export function validateCatalog(
  branches: readonly Branch[],
  nodes: readonly SkillNode[],
  profiles: readonly TargetProfile[],
): string[] {
  const errors: string[] = []
  // A profile and a skill can share an ID, such as tech-owner.
  for (const entries of [branches, nodes, profiles]) {
    const ids = new Set<string>()
    for (const { id } of entries) {
      if (ids.has(id)) errors.push('Duplicate ID: ' + id)
      ids.add(id)
    }
  }

  const transitionLevels = [1, 2, 3]
  const nodesById = new Map(nodes.map((node) => [node.id, node]))
  const branchIds = new Set(branches.map((branch) => branch.id))
  for (const node of nodes) {
    if (!branchIds.has(node.branchId)) {
      errors.push('Unknown branch for ' + node.id + ': ' + node.branchId)
    }
    if (!tiers.includes(node.tier)) errors.push('Invalid tier for ' + node.id)
    const prerequisites = new Set<string>()
    for (const id of node.prerequisites) {
      if (!nodesById.has(id)) errors.push('Unknown prerequisite for ' + node.id + ': ' + id)
      if (prerequisites.has(id)) errors.push('Duplicate prerequisite for ' + node.id + ': ' + id)
      prerequisites.add(id)
    }
    if (
      !Array.isArray(node.transitions) ||
      node.transitions.length !== transitionLevels.length ||
      transitionLevels.some((level, index) => node.transitions[index]?.toLevel !== level)
    ) {
      errors.push('Expected transitions to Lv.1, Lv.2, Lv.3 in order for ' + node.id)
    }
  }

  for (const profile of profiles) {
    for (const [id, level] of Object.entries(profile.requirements)) {
      if (!nodesById.has(id)) errors.push('Unknown requirement for ' + profile.id + ': ' + id)
      if (!transitionLevels.includes(level)) {
        errors.push('Invalid required level for ' + profile.id + ': ' + id)
      }
    }
  }

  const visiting = new Set<string>()
  const visited = new Set<string>()
  function visit(id: string) {
    if (visiting.has(id)) {
      errors.push('Cycle at ' + id)
      return
    }
    const node = nodesById.get(id)
    if (!node || visited.has(id)) return

    visiting.add(id)
    node.prerequisites.forEach(visit)
    visiting.delete(id)
    visited.add(id)
  }

  for (const { id } of nodes) visit(id)
  return errors
}

export function getAncestorIds(
  targetIds: readonly string[],
  nodes: readonly SkillNode[],
): Set<string> {
  const nodesById = new Map(nodes.map((node) => [node.id, node]))
  const ancestors = new Set<string>()
  function visit(id: string) {
    for (const prerequisite of nodesById.get(id)?.prerequisites ?? []) {
      if (!nodesById.has(prerequisite) || ancestors.has(prerequisite)) continue
      ancestors.add(prerequisite)
      visit(prerequisite)
    }
  }

  targetIds.forEach(visit)
  return ancestors
}

export function getDirectUnlockIds(nodeId: string, nodes: readonly SkillNode[]): string[] {
  return nodes.filter((node) => node.prerequisites.includes(nodeId)).map((node) => node.id)
}

export interface Breakthrough {
  node: SkillNode
  currentLevel: SkillLevel
  requiredLevel: 1 | 2 | 3
  gap: number
  prereqsReady: boolean
  nextTransition: TransitionGuide
  reason: string
}

export interface GapPlan {
  requiredIds: Set<string>
  metCount: number
  totalRequired: number
  readinessPercent: number
  topBreakthroughs: Breakthrough[]
  highlightedEdgeKeys: Set<string>
}

export function computeGapPlan(
  targetProfileId: string | null,
  nodes: readonly SkillNode[],
  profiles: readonly TargetProfile[],
  progress: Progress,
): GapPlan | null {
  const profile = profiles.find(({ id }) => id === targetProfileId)
  if (!profile) return null

  const requirements = new Map(Object.entries(profile.requirements))
  const requiredIds = new Set(requirements.keys())
  const pathIds = new Set([...requiredIds, ...getAncestorIds([...requiredIds], nodes)])
  const highlightedEdgeKeys = new Set<string>()
  const breakthroughs: Breakthrough[] = []
  let metCount = 0

  for (const node of nodes) {
    if (pathIds.has(node.id)) {
      for (const id of node.prerequisites) {
        if (pathIds.has(id)) highlightedEdgeKeys.add(id + '->' + node.id)
      }
    }

    const requiredLevel = requirements.get(node.id)
    if (requiredLevel === undefined) continue
    const currentLevel = progress[node.id]?.level ?? 0
    if (currentLevel >= requiredLevel) {
      metCount++
      continue
    }

    const nextTransition = node.transitions.find(({ toLevel }) => toLevel === currentLevel + 1)
    if (!nextTransition) continue
    const gap = requiredLevel - currentLevel
    const prereqsReady = node.prerequisites.every((id) => (progress[id]?.level ?? 0) >= 1)
    const nextStep = `从 Lv.${currentLevel} 跨到 Lv.${nextTransition.toLevel}`
    const readyReason = gap === 1 ? `${nextStep} 即可达标` : `距目标还有 ${gap} 级，先${nextStep}`
    const reason = prereqsReady
      ? `前置基础已就绪，${readyReason}`
      : `建议先将未就绪的直接前置技能补到 Lv.1，再${nextStep}`
    breakthroughs.push({
      node,
      currentLevel,
      requiredLevel,
      gap,
      prereqsReady,
      nextTransition,
      reason,
    })
  }

  // Stable sort keeps catalog order when all ranking criteria tie.
  breakthroughs.sort(
    (a, b) =>
      Number(b.prereqsReady) - Number(a.prereqsReady) ||
      a.node.tier - b.node.tier ||
      Number(b.gap === 1) - Number(a.gap === 1) ||
      b.gap - a.gap,
  )

  const totalRequired = requiredIds.size
  return {
    requiredIds,
    metCount,
    totalRequired,
    readinessPercent: totalRequired === 0 ? 0 : Math.round((metCount / totalRequired) * 100),
    topBreakthroughs: breakthroughs.slice(0, 3),
    highlightedEdgeKeys,
  }
}

export function computeSummary(nodes: readonly SkillNode[], progress: Progress) {
  let touchedCount = 0
  let competentCount = 0
  let seniorCount = 0
  let assetCount = 0
  for (const { id } of nodes) {
    const entry = progress[id]
    if (!entry) continue
    if (entry.level >= 1) touchedCount++
    if (entry.level >= 2) competentCount++
    if (entry.level === 3) seniorCount++
    if (entry.note.trim()) assetCount++
  }

  return { nodeCount: nodes.length, touchedCount, competentCount, seniorCount, assetCount }
}

export function buildAiCoachingBrief(
  save: SaveData,
  nodes: readonly SkillNode[],
  profiles: readonly TargetProfile[],
): string {
  const { progress, targetProfileId } = save
  const profile = profiles.find(({ id }) => id === targetProfileId)
  const plan = computeGapPlan(targetProfileId, nodes, profiles, progress)
  const lines = ['# 客户端能力差距简报', '', '## 目标与达标进度', '']
  if (profile && plan) {
    lines.push(
      `- ${profile.title}（${plan.metCount} / ${plan.totalRequired} 达标，${plan.readinessPercent}%）`,
      `- 期望成果：${profile.outcome}`,
    )
  } else {
    lines.push('- 尚未选择目标档案。')
  }

  const strengths = nodes.flatMap(({ id, name }) => {
    const level = progress[id]?.level ?? 0
    return level >= 2 ? [`${name}（Lv.${level}）`] : []
  })
  lines.push(
    '',
    '## 当前强项',
    '',
    strengths.length ? '- ' + strengths.join('、') : '- 暂无 Lv.2 或 Lv.3 记录。',
  )

  lines.push('', '## 优先补齐的差距', '')
  if (!plan) lines.push('- 选定目标后可计算优先差距。')
  else if (!plan.topBreakthroughs.length) lines.push('- 目标要求已全部达标。')
  else {
    for (const [index, item] of plan.topBreakthroughs.entries()) {
      const { node, currentLevel, requiredLevel, reason, nextTransition } = item
      lines.push(
        `${index + 1}. ${node.name}：当前 Lv.${currentLevel} → 目标 Lv.${requiredLevel}。${reason}。`,
        `   - 下一关（Lv.${nextTransition.toLevel}）：${nextTransition.criteria}`,
      )
    }
  }

  const assets = nodes.flatMap(({ id, name }) => {
    const entry = progress[id]
    const note = entry?.note.trim()
    if (!note) return []
    const timestamp = Date.parse(entry?.updatedAt ?? '')
    return [{ name, note, time: Number.isNaN(timestamp) ? -Infinity : timestamp }]
  })
  if (assets.length) {
    lines.push('', '## 近期实践笔记', '')
    assets.sort((a, b) => b.time - a.time)
    for (const { name, note } of assets.slice(0, 5)) {
      lines.push('- ' + name, ...note.split(/\r?\n/).map((line) => '  > ' + line))
    }
  }

  lines.push(
    '',
    '## 给 AI 教练',
    '',
    '请结合我的实际工作，为下周安排 1–2 个可以在 1–2 小时内完成的练习。说明该从哪个任务切入、要留下什么可核验的成果，以及怎样判断达到了下一关的标准。若工作场景信息不足，请先问我最近在负责什么。',
  )
  return lines.join('\n')
}
