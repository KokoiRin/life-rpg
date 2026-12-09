import type { BranchId, SkillNode } from './types'

export interface TreeLayoutOptions {
  leafGap?: number
  levelGap?: number
  padX?: number
  padTop?: number
  padBottom?: number
}

export interface TreePosition {
  x: number
  y: number
  depth: number
}

export interface TreeEdge {
  from: string
  to: string
  branchId: BranchId
}

export interface TreeLayout {
  width: number
  height: number
  positions: Record<string, TreePosition>
  edges: TreeEdge[]
}

/** Lay out a validated tree, visiting siblings in catalog order. */
export function computeTreeLayout(
  nodes: readonly SkillNode[],
  { leafGap = 112, levelGap = 116, padX = 64, padTop = 44, padBottom = 56 }: TreeLayoutOptions = {},
): TreeLayout {
  const root = nodes.find((node) => node.parentId === null)
  if (!root) return { width: 0, height: 0, positions: {}, edges: [] }

  const childrenByParent = new Map<string, SkillNode[]>()
  const edges: TreeEdge[] = []
  for (const node of nodes) {
    if (node.parentId === null) continue
    const siblings = childrenByParent.get(node.parentId) ?? []
    siblings.push(node)
    childrenByParent.set(node.parentId, siblings)
    edges.push({ from: node.parentId, to: node.id, branchId: node.branchId })
  }

  const positions = new Map<string, TreePosition>()
  let leafCount = 0
  let maxDepth = 0

  function place(node: SkillNode, depth: number): number {
    const [firstChild, ...remainingChildren] = childrenByParent.get(node.id) ?? []
    let x: number
    if (firstChild) {
      const firstX = place(firstChild, depth + 1)
      let lastX = firstX
      for (const child of remainingChildren) lastX = place(child, depth + 1)
      x = (firstX + lastX) / 2
    } else {
      x = padX + leafCount * leafGap
      leafCount += 1
    }

    maxDepth = Math.max(maxDepth, depth)
    positions.set(node.id, { x, y: padTop + depth * levelGap, depth })
    return x
  }

  place(root, 0)
  return {
    width: 2 * padX + (leafCount - 1) * leafGap,
    height: padTop + maxDepth * levelGap + padBottom,
    positions: Object.fromEntries(positions),
    edges,
  }
}
