import { zones } from './catalog'
import type { CareerStage, Destination, Progress, SkillGroup, SkillNode } from './types'

export function validateCatalog(
  groups: readonly SkillGroup[],
  nodes: readonly SkillNode[],
  stages: readonly CareerStage[],
): string[] {
  const errors: string[] = []
  const allIds = new Set<string>()
  for (const { id } of [...groups, ...nodes, ...stages]) {
    if (allIds.has(id)) errors.push('Duplicate ID: ' + id)
    allIds.add(id)
  }

  const known = new Map(nodes.map((node) => [node.id, node]))
  const groupById = new Map(groups.map((group) => [group.id, group]))
  const zoneIds = new Set(zones.map((zone) => zone.id))
  for (const group of groups) {
    if (!zoneIds.has(group.zone))
      errors.push('Unknown zone for group ' + group.id + ': ' + group.zone)
  }
  for (const node of nodes) {
    const group = groupById.get(node.groupId)
    if (!group) errors.push('Unknown group: ' + node.groupId)
    if (!zoneIds.has(node.zone)) errors.push('Unknown zone for node ' + node.id + ': ' + node.zone)
    if (group && group.zone !== node.zone) {
      errors.push(
        'Group zone mismatch for node ' + node.id + ': ' + node.zone + ' vs ' + group.zone,
      )
    }
    for (const id of node.prerequisites) {
      if (!known.has(id)) errors.push('Unknown prerequisite: ' + id)
    }
  }
  for (const stage of stages) {
    for (const id of stage.targetNodeIds) {
      if (!known.has(id)) errors.push('Unknown target: ' + id)
    }
  }

  const visiting = new Set<string>()
  const visited = new Set<string>()
  function visit(id: string) {
    if (visiting.has(id)) {
      errors.push('Cycle at ' + id)
      return
    }
    if (visited.has(id)) return

    visiting.add(id)
    known.get(id)?.prerequisites.forEach(visit)
    visiting.delete(id)
    visited.add(id)
  }
  nodes.forEach((node) => visit(node.id))
  return errors
}

export function getAncestorIds(
  targetIds: readonly string[],
  nodes: readonly SkillNode[],
): Set<string> {
  const known = new Map(nodes.map((node) => [node.id, node]))
  const ancestors = new Set<string>()
  function visit(id: string) {
    for (const prerequisite of known.get(id)?.prerequisites ?? []) {
      if (known.has(prerequisite) && !ancestors.has(prerequisite)) {
        ancestors.add(prerequisite)
        visit(prerequisite)
      }
    }
  }
  targetIds.forEach(visit)
  return ancestors
}

export function getDirectUnlockIds(nodeId: string, nodes: readonly SkillNode[]): string[] {
  return nodes.filter((node) => node.prerequisites.includes(nodeId)).map((node) => node.id)
}

export function computeNavigationPlan(
  destination: Destination,
  nodes: readonly SkillNode[],
  stages: readonly CareerStage[],
  progress: Progress,
) {
  const targets =
    destination?.kind === 'node'
      ? [destination.nodeId]
      : (stages.find((stage) => stage.id === destination?.stageId)?.targetNodeIds ?? [])
  const pathIds = new Set([...targets, ...getAncestorIds(targets, nodes)])
  const path = nodes.filter((node) => pathIds.has(node.id))
  const highlightedNodeIds = new Set(path.map((node) => node.id))
  const highlightedEdgeKeys = new Set(
    path.flatMap((node) =>
      node.prerequisites
        .filter((id) => highlightedNodeIds.has(id))
        .map((id) => id + '->' + node.id),
    ),
  )
  const isMastered = (id: string) => progress[id]?.status === 'mastered'
  const remaining = path.filter((node) => !isMastered(node.id))
  const frontier = remaining.filter((node) => node.prerequisites.every(isMastered))

  let nextStepHint = '选一个阶段或技能，看看可以从哪里开始'
  if (frontier[0]) nextStepHint = '先看看「' + frontier[0].name + '」'
  else if (path.length && !remaining.length) nextStepHint = '这条路上的节点都已掌握'
  else if (path.length) nextStepHint = '可以回头看看这条路的前置技能'

  return {
    highlightedNodeIds,
    highlightedEdgeKeys,
    masteredCount: path.length - remaining.length,
    remainingCount: remaining.length,
    frontierNodeIds: frontier.map((node) => node.id),
    nextStepHint,
  }
}

export type NavigationPlan = ReturnType<typeof computeNavigationPlan>

export function computeProgressSummary(
  nodes: readonly SkillNode[],
  stages: readonly CareerStage[],
  progress: Progress,
) {
  const masteredIds = new Set(
    nodes.filter((node) => progress[node.id]?.status === 'mastered').map((node) => node.id),
  )
  const activeStage =
    stages.find((stage) => stage.targetNodeIds.some((id) => !masteredIds.has(id))) ?? stages.at(-1)

  return {
    nodeCount: nodes.length,
    masteredCount: masteredIds.size,
    learningCount: nodes.filter((node) => progress[node.id]?.status === 'learning').length,
    activeStage,
  }
}
