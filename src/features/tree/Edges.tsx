import { useLayoutEffect, useState, type RefObject } from 'react'
import { type NavigationPlan, type SkillNode } from '../../domain'
import { groupColor } from './presentation'

interface Edge {
  from: string
  to: string
  d: string
  color: string
  sameGroup: boolean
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
    const byId = new Map(visible.map((n) => [n.id, n]))

    function measure() {
      if (!root) return
      const origin = root.getBoundingClientRect()
      const rects = new Map(
        cards.map((card) => {
          const gem = card.querySelector<HTMLElement>('.node-gem') ?? card
          return [
            card.dataset.nodeId,
            { card: card.getBoundingClientRect(), gem: gem.getBoundingClientRect() },
          ]
        }),
      )
      const paths: Edge[] = []
      for (const n of visible) {
        const b = rects.get(n.id)
        if (!b) continue
        for (const p of n.prerequisites) {
          const a = rects.get(p)
          const parent = byId.get(p)
          if (!a || !parent) continue

          const ax = a.gem.left + a.gem.width / 2 - origin.left
          const ay = a.gem.top + a.gem.height / 2 - origin.top
          const bx = b.gem.left + b.gem.width / 2 - origin.left
          const by = b.gem.top + b.gem.height / 2 - origin.top
          const sameRow = Math.abs(ay - by) < 22

          let d: string
          if (sameRow) {
            const dir = ax < bx ? 1 : -1
            const x1 = ax + dir * (a.gem.width / 2 + 4)
            const x2 = bx - dir * (b.gem.width / 2 + 4)
            const midX = (x1 + x2) / 2
            d = `M ${x1} ${ay} C ${midX} ${ay - 18}, ${midX} ${by - 18}, ${x2} ${by}`
          } else {
            const y1 = a.card.bottom - origin.top + 2
            const y2 = b.gem.top - origin.top - 4
            const bend = Math.max(24, Math.abs(y2 - y1) * 0.44)
            d = `M ${ax} ${y1} C ${ax} ${y1 + bend}, ${bx} ${y2 - bend}, ${bx} ${y2}`
          }

          paths.push({
            from: p,
            to: n.id,
            d,
            color: groupColor(n.groupId),
            sameGroup: parent.groupId === n.groupId,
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

  const hasPlan = plan.highlightedNodeIds.size > 0

  return (
    <svg className="edges" aria-hidden="true">
      {edges.map((e) => {
        const key = e.from + '->' + e.to
        const active =
          plan.highlightedEdgeKeys.has(key) || (!hasPlan && (e.from === hover || e.to === hover))
        const className = active ? 'active' : hasPlan ? 'muted' : e.sameGroup ? 'local' : 'cross'
        return <path key={key} data-edge={key} d={e.d} stroke={e.color} className={className} />
      })}
    </svg>
  )
}
