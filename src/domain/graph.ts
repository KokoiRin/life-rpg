import type { CareerStage, Destination, Progress, SkillNode, TreeBranch } from './types'

export function validateCatalog(
  branches: readonly TreeBranch[],
  nodes: readonly SkillNode[],
  stages: readonly CareerStage[],
): string[] {
  const errors: string[] = []
  const allIds = new Set<string>()
  for (const { id } of [...branches, ...nodes, ...stages]) {
    if (allIds.has(id)) errors.push('Duplicate ID: ' + id)
    allIds.add(id)
  }

  const nodesById = new Map(nodes.map((node) => [node.id, node]))
  const branchIds = new Set(branches.map((branch) => branch.id))
  const roots = nodes.filter((node) => node.parentId === null)
  const rootId = roots[0]?.id
  if (roots.length !== 1) errors.push('Expected exactly one root, found ' + roots.length)

  for (const node of nodes) {
    if (!branchIds.has(node.branchId)) {
      errors.push('Unknown branch for ' + node.id + ': ' + node.branchId)
    }
    if (node.parentId !== null && !nodesById.has(node.parentId)) {
      errors.push('Unknown parent for ' + node.id + ': ' + node.parentId)
    }
    for (const id of node.relatedIds) {
      if (id === node.id) errors.push('Self-related node: ' + id)
      else if (!nodesById.has(id)) errors.push('Unknown related node for ' + node.id + ': ' + id)
    }
  }
  for (const stage of stages) {
    for (const id of stage.targetNodeIds) {
      if (!nodesById.has(id)) errors.push('Unknown target for ' + stage.id + ': ' + id)
    }
  }

  const visiting = new Set<string>()
  const reachesRoot = new Map<string, boolean>()
  function isConnected(id: string): boolean {
    if (id === rootId) return true
    const cached = reachesRoot.get(id)
    if (cached !== undefined) return cached
    if (visiting.has(id)) {
      errors.push('Cycle at ' + id)
      return false
    }
    const parentId = nodesById.get(id)?.parentId
    if (parentId == null) return false

    visiting.add(id)
    const connected = isConnected(parentId)
    visiting.delete(id)
    reachesRoot.set(id, connected)
    return connected
  }
  for (const { id } of nodes) {
    if (!isConnected(id)) errors.push('Node is disconnected from the root: ' + id)
  }
  return errors
}

export function getAncestorIds(
  targetIds: readonly string[],
  nodes: readonly SkillNode[],
): Set<string> {
  const nodesById = new Map(nodes.map((node) => [node.id, node]))
  const ancestors = new Set<string>()
  for (const targetId of targetIds) {
    let parentId = nodesById.get(targetId)?.parentId
    while (parentId != null && nodesById.has(parentId) && !ancestors.has(parentId)) {
      ancestors.add(parentId)
      parentId = nodesById.get(parentId)?.parentId
    }
  }
  return ancestors
}

export function getChildrenIds(nodeId: string, nodes: readonly SkillNode[]): string[] {
  return nodes.filter((node) => node.parentId === nodeId).map((node) => node.id)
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
    path.flatMap(({ id, parentId }) =>
      parentId !== null && highlightedNodeIds.has(parentId) ? [parentId + '->' + id] : [],
    ),
  )
  const isMastered = (id: string) => progress[id]?.status === 'mastered'
  const remaining = path.filter((node) => !isMastered(node.id))
  const frontier = remaining.filter(({ parentId }) => parentId === null || isMastered(parentId))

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
