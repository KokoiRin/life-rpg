import { useMemo, useState } from 'react'
import { CheckCircle2, CircleDot, Compass, Route, Sparkles } from 'lucide-react'
import {
  branches,
  computeTreeLayout,
  getAncestorIds,
  nodes,
  type BranchId,
  type NavigationPlan,
  type SaveData,
} from '../../domain'
import { Edges } from './Edges'
import { NodeCard } from './NodeCard'
import { accent, branchIcons } from './presentation'

const TREE_OPTIONS = {
  leafGap: 112,
  levelGap: 122,
  padX: 74,
  padTop: 52,
  padBottom: 72,
} as const

export function SkillTree({
  save,
  plan,
  onOpen,
}: {
  save: SaveData
  plan: NavigationPlan
  onOpen: (id: string) => void
}) {
  const [hover, setHover] = useState<string | null>(null)
  const [branchFilter, setBranchFilter] = useState<BranchId | null>(null)

  const layout = useMemo(() => computeTreeLayout(nodes, TREE_OPTIONS), [])

  const trunkBranches = useMemo(() => branches.filter((b) => b.id !== 'core'), [])

  // Compute the set of focused node IDs from destination, branch pill, or hover.
  const activeIds = useMemo(() => {
    if (plan.highlightedNodeIds.size > 0) return plan.highlightedNodeIds
    if (branchFilter) {
      const set = new Set<string>(['client-root'])
      for (const n of nodes) if (n.branchId === branchFilter) set.add(n.id)
      return set
    }
    if (hover) {
      const set = getAncestorIds([hover], nodes)
      set.add(hover)
      return set
    }
    return null
  }, [plan.highlightedNodeIds, branchFilter, hover])

  return (
    <section className="atlas" aria-labelledby="atlas-heading">
      <div className="atlas-head">
        <div>
          <span className="atlas-kicker">
            <Compass size={13} /> 经典上→下天赋树 · 4 大主干 39 枚技能
          </span>
          <h2 id="atlas-heading">客户端技能树</h2>
        </div>

        <div className="trunk-pills" role="group" aria-label="按主干高亮">
          <button
            type="button"
            aria-pressed={branchFilter === null}
            className="trunk-pill"
            onClick={() => setBranchFilter(null)}
          >
            全树总览
          </button>
          {trunkBranches.map((b) => {
            const Icon = branchIcons[b.id]
            const active = branchFilter === b.id
            return (
              <button
                key={b.id}
                type="button"
                style={accent(b.id)}
                aria-pressed={active}
                className="trunk-pill colored"
                onClick={() => setBranchFilter(active ? null : b.id)}
              >
                <Icon size={13} />
                {b.name}
              </button>
            )
          })}
        </div>
      </div>

      <div className="tree-canvas-wrap" tabIndex={0} aria-label="上到下客户端技能树">
        <div
          className="tree-stage"
          style={{
            aspectRatio: `${layout.width} / ${layout.height}`,
            minWidth: 1120,
          }}
        >
          <Edges layout={layout} plan={plan} progress={save.progress} activeIds={activeIds} />
          {nodes.map((node) => {
            const pos = layout.positions[node.id]
            if (!pos) return null
            const focused = activeIds ? activeIds.has(node.id) : false
            return (
              <NodeCard
                key={node.id}
                node={node}
                style={{
                  left: `${(pos.x / layout.width) * 100}%`,
                  top: `${(pos.y / layout.height) * 100}%`,
                }}
                progress={save.progress[node.id]}
                pinned={save.destination?.kind === 'node' && save.destination.nodeId === node.id}
                highlight={focused}
                dim={activeIds !== null && !focused}
                frontier={plan.frontierNodeIds.includes(node.id)}
                onOpen={onOpen}
                onHover={setHover}
              />
            )
          })}
        </div>
      </div>

      <div className="atlas-foot">
        <div className="legend">
          <span>
            <Sparkles size={13} /> 下一步
          </span>
          <span>
            <CircleDot size={13} /> 半环 = 在练
          </span>
          <span>
            <CheckCircle2 size={13} /> 实心彩色 = 已掌握
          </span>
          <span>
            <Route size={13} /> 悬停节点可沿树枝回溯至起点
          </span>
        </div>
        <span className="foot-count">共 39 枚技能 · 12 条成长枝叶</span>
      </div>
    </section>
  )
}
