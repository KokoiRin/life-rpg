import type { NavigationPlan, Progress, TreeLayout } from '../../domain'
import { branchColor } from './presentation'

export function Edges({
  layout,
  plan,
  progress,
  activeIds,
}: {
  layout: TreeLayout
  plan: NavigationPlan
  progress: Progress
  activeIds: Set<string> | null
}) {
  const hasFocus = activeIds !== null

  return (
    <svg
      className="tree-edges"
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {layout.edges.map((edge) => {
        const from = layout.positions[edge.from]
        const to = layout.positions[edge.to]
        if (!from || !to) return null

        const key = edge.from + '->' + edge.to
        const startOffset = from.depth === 0 ? 58 : 49
        const endOffset = 25
        const y1 = from.y + startOffset
        const y2 = to.y - endOffset
        const midY = (y1 + y2) / 2
        const d = `M ${from.x} ${y1} C ${from.x} ${midY}, ${to.x} ${midY}, ${to.x} ${y2}`

        const inPlan = plan.highlightedEdgeKeys.has(key)
        const inHover = activeIds ? activeIds.has(edge.from) && activeIds.has(edge.to) : false
        const earned =
          progress[edge.from]?.status === 'mastered' && progress[edge.to]?.status === 'mastered'
        const active = inPlan || inHover
        const className = active ? 'active' : hasFocus ? 'muted' : earned ? 'earned' : 'idle'

        return (
          <path
            key={key}
            data-edge={key}
            d={d}
            stroke={branchColor(edge.branchId)}
            className={className}
          />
        )
      })}
    </svg>
  )
}
