import type { Branch, Chapter, Destination, Progress, SkillNode } from './types'
import { stepNames } from './catalog'
export function validateCatalog(
  branches: Branch[],
  nodes: SkillNode[],
  chapters: Chapter[],
): string[] {
  const errors: string[] = []
  const allIds = new Set<string>()
  for (const { id } of [...branches, ...nodes, ...chapters]) {
    if (allIds.has(id)) errors.push('Duplicate ID: ' + id)
    allIds.add(id)
  }
  const known = new Map(nodes.map((n) => [n.id, n]))
  const branchIds = new Set(branches.map((b) => b.id))
  for (const n of nodes) {
    if (!branchIds.has(n.branchId)) errors.push('Unknown branch: ' + n.branchId)
    for (const id of n.prerequisites) if (!known.has(id)) errors.push('Unknown prerequisite: ' + id)
  }
  for (const c of chapters)
    for (const id of c.targetNodeIds) if (!known.has(id)) errors.push('Unknown target: ' + id)
  const visiting = new Set<string>(),
    done = new Set<string>()
  function visit(id: string) {
    if (visiting.has(id)) {
      errors.push('Cycle at ' + id)
      return
    }
    if (done.has(id)) return
    visiting.add(id)
    known.get(id)?.prerequisites.forEach(visit)
    visiting.delete(id)
    done.add(id)
  }
  nodes.forEach((n) => visit(n.id))
  return errors
}
export function getAncestorIds(targetIds: string[], nodes: SkillNode[]): Set<string> {
  const known = new Map(nodes.map((n) => [n.id, n]))
  const found = new Set<string>()
  function visit(id: string) {
    for (const p of known.get(id)?.prerequisites ?? [])
      if (!found.has(p)) {
        found.add(p)
        visit(p)
      }
  }
  targetIds.forEach(visit)
  return found
}
export function getDirectUnlockIds(nodeId: string, nodes: SkillNode[]) {
  return nodes.filter((n) => n.prerequisites.includes(nodeId)).map((n) => n.id)
}
export function computeNavigationPlan(
  destination: Destination,
  nodes: SkillNode[],
  chapters: Chapter[],
  progress: Progress,
) {
  const targets =
    destination?.kind === 'node'
      ? nodes.filter((n) => n.id === destination.nodeId).map((n) => n.id)
      : (chapters.find((c) => destination?.kind === 'chapter' && c.id === destination.chapterId)
          ?.targetNodeIds ?? [])
  const highlightedNodeIds = new Set([...targets, ...getAncestorIds(targets, nodes)])
  const path = nodes.filter((n) => highlightedNodeIds.has(n.id))
  const highlightedEdgeKeys = new Set(
    path.flatMap((n) => n.prerequisites.map((p) => p + '->' + n.id)),
  )
  const remaining = path.filter((n) => !progress[n.id]?.unlocked)
  const frontier = remaining.filter((n) => n.prerequisites.every((id) => progress[id]?.unlocked))
  const next = frontier[0]
  let nextStepHint = destination ? '路径已全部点亮' : '选择章节或节点设为目标'
  if (next) {
    const index = next.entryGuide?.steps.findIndex((_, i) => !progress[next.id]?.steps?.[i]) ?? -1
    const action = index >= 0 ? 'P' + index + ' ' + stepNames[index] : '补充证据点亮 T' + next.tier
    nextStepHint = next.name + ' · ' + action
  }
  return {
    highlightedNodeIds,
    highlightedEdgeKeys,
    remainingCount: remaining.length,
    frontierNodeIds: frontier.map((n) => n.id),
    nextStepHint,
  }
}
export type NavigationPlan = ReturnType<typeof computeNavigationPlan>
export function computeProgressSummary(
  nodes: SkillNode[],
  chapters: Chapter[],
  progress: Progress,
) {
  const entries = nodes.filter((n) => n.entryGuide)
  const unlocked = nodes.filter((n) => progress[n.id]?.unlocked)
  const touched = nodes.filter((n) => {
    const p = progress[n.id]
    return p && (p.unlocked || p.evidence.trim() || p.steps?.some(Boolean))
  })
  const activeChapter =
    chapters.find((c) => c.targetNodeIds.some((id) => !progress[id]?.unlocked)) ?? chapters.at(-1)
  return {
    entryCount: entries.length,
    unlockedEntries: unlocked.filter((n) => n.entryGuide).length,
    nodeCount: nodes.length,
    unlockedNodes: unlocked.length,
    stepCount: entries.length * 5,
    completedSteps: entries.reduce(
      (sum, n) => sum + (progress[n.id]?.steps?.filter(Boolean).length ?? 0),
      0,
    ),
    branchCount: new Set(nodes.map((n) => n.branchId)).size,
    touchedBranches: new Set(touched.map((n) => n.branchId)).size,
    activeChapter,
  }
}
