import { useLayoutEffect, useState, type RefObject } from 'react'
import { branches, type NavigationPlan, type SkillNode } from '../../domain'
interface Edge {
  from: string
  to: string
  d: string
  color: string
}
export function Edges({
  canvas,
  visible,
  plan,
  hover,
}: {
  canvas: RefObject<HTMLDivElement | null>
  visible: SkillNode[]
  plan: NavigationPlan
  hover: string | null
}) {
  const [edges, setEdges] = useState<Edge[]>([])
  useLayoutEffect(() => {
    const root = canvas.current
    if (!root) return
    const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-node-id]'))
    function measure() {
      if (!root) return
      const origin = root.getBoundingClientRect()
      const rects = new Map(
        cards.map((card) => [card.dataset.nodeId, card.getBoundingClientRect()]),
      )
      const paths: Edge[] = []
      for (const n of visible) {
        const b = rects.get(n.id)
        if (!b) continue
        for (const p of n.prerequisites) {
          const a = rects.get(p)
          if (!a) continue
          const side = Math.abs(a.top - b.top) < 4
          const right = a.left < b.left
          const x1 = (side ? (right ? a.right : a.left) : a.left + a.width / 2) - origin.left,
            y1 = (side ? a.top + a.height / 2 : a.bottom) - origin.top
          const x2 = (side ? (right ? b.left : b.right) : b.left + b.width / 2) - origin.left,
            y2 = (side ? b.top + b.height / 2 : b.top) - origin.top
          const bend = Math.max(14, Math.abs(y2 - y1) * 0.52)
          const controls = side
            ? `${(x1 + x2) / 2} ${y1}, ${(x1 + x2) / 2} ${y2}`
            : `${x1} ${y1 + bend}, ${x2} ${y2 - bend}`
          paths.push({
            from: p,
            to: n.id,
            d: `M ${x1} ${y1} C ${controls}, ${x2} ${y2}`,
            color: branches.find((b) => b.id === n.branchId)?.color ?? 'currentColor',
          })
        }
      }
      setEdges(paths)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    cards.forEach((c) => observer.observe(c))
    return () => observer.disconnect()
  }, [canvas, visible])
  return (
    <svg className="edges" aria-hidden="true">
      {edges.map((e) => {
        const key = e.from + '->' + e.to,
          active =
            plan.highlightedEdgeKeys.has(key) ||
            (!plan.highlightedNodeIds.size && (e.from === hover || e.to === hover))
        return (
          <path
            key={key}
            data-edge={key}
            d={e.d}
            stroke={e.color}
            className={active ? 'active' : plan.highlightedNodeIds.size ? 'muted' : ''}
          />
        )
      })}
    </svg>
  )
}
