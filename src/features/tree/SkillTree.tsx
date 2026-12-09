import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import {
  Check,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  Compass,
  GitBranch,
  Grid2X2,
  Route,
  Sparkles,
} from 'lucide-react'
import {
  branches,
  nodes,
  tiers,
  tierNames,
  type BranchId,
  type NavigationPlan,
  type SaveData,
} from '../../domain'
import { Edges } from './Edges'
import { NodeCard } from './NodeCard'
import { accent, branchIcons } from './presentation'

const filters = [
  ['all', '全部'],
  ['path', '只看目标路径'],
  ['learning', '在练'],
  ['mastered', '已掌握'],
] as const

type Filter = (typeof filters)[number][0]

export function SkillTree({
  save,
  plan,
  onOpen,
}: {
  save: SaveData
  plan: NavigationPlan
  onOpen: (id: string) => void
}) {
  const [narrow, setNarrow] = useState(() => window.matchMedia('(max-width: 900px)').matches)
  const [view, setView] = useState<'overview' | 'branch' | null>(null)
  const single = (view ?? (narrow ? 'branch' : 'overview')) === 'branch'
  const [branch, setBranch] = useState<BranchId>('runtime')
  const [filter, setFilter] = useState<Filter>('all')
  const [hover, setHover] = useState<string | null>(null)
  const canvas = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const q = window.matchMedia('(max-width: 900px)')
    const change = () => {
      setNarrow(q.matches)
      setView(null)
    }
    q.addEventListener('change', change)
    return () => q.removeEventListener('change', change)
  }, [])

  const effectiveFilter = filter === 'path' && !save.destination ? 'all' : filter

  const visible = useMemo(
    () =>
      nodes.filter((n) => {
        if (single && n.branchId !== branch) return false
        const status = save.progress[n.id]?.status ?? 'idle'
        if (effectiveFilter === 'path') return plan.highlightedNodeIds.has(n.id)
        if (effectiveFilter === 'learning') return status === 'learning'
        if (effectiveFilter === 'mastered') return status === 'mastered'
        return true
      }),
    [single, branch, effectiveFilter, plan, save.progress],
  )

  const columns = single ? branches.filter((b) => b.id === branch) : branches
  const hovered = nodes.find((n) => n.id === hover)

  return (
    <section className="atlas" aria-labelledby="atlas-heading">
      <div className="atlas-head">
        <div>
          <span className="atlas-kicker">
            <Compass size={13} /> 5 条实用方向 · 20 枚技能徽章
          </span>
          <h2 id="atlas-heading">技能星图</h2>
        </div>

        <div className="atlas-controls">
          <div className="pills">
            {filters.map(([id, label]) => (
              <button
                key={id}
                disabled={id === 'path' && !save.destination}
                title={
                  id === 'path' && !save.destination ? '先选一个阶段或节点设为目标' : undefined
                }
                aria-pressed={id === effectiveFilter}
                onClick={() => setFilter(id)}
              >
                {id === effectiveFilter && <Check size={12} />} {label}
              </button>
            ))}
          </div>

          <div className="switcher">
            <button aria-pressed={!single} onClick={() => setView('overview')}>
              <Grid2X2 size={14} />
              全景图
            </button>
            <button aria-pressed={single} onClick={() => setView('branch')}>
              <GitBranch size={14} />
              单分支
            </button>
          </div>
        </div>
      </div>

      {single && (
        <div className="branch-picker" aria-label="选择分支">
          {branches.map((b) => {
            const Icon = branchIcons[b.id]
            return (
              <button
                key={b.id}
                style={accent(b.id)}
                aria-pressed={branch === b.id}
                onClick={() => setBranch(b.id)}
              >
                <Icon size={14} />
                {b.name}
              </button>
            )
          })}
        </div>
      )}

      <div className="map-canvas-wrap" tabIndex={0} aria-label="技能依赖图">
        <div ref={canvas} className={'map-grid ' + (single ? 'single' : 'overview')}>
          <Edges canvas={canvas} visible={visible} hover={hover} plan={plan} />

          <div className="map-corner" aria-hidden="true" />
          {columns.map((b) => {
            const Icon = branchIcons[b.id]
            return (
              <div className="branch-head" key={b.id} style={accent(b.id)}>
                <span className="branch-pill">
                  <Icon size={14} />
                  <b>{b.name}</b>
                </span>
              </div>
            )
          })}

          {visible.length === 0 ? (
            <div className="empty-map">
              <CircleDot size={24} />
              <strong>
                {effectiveFilter === 'mastered'
                  ? '还没有标记为「已掌握」的技能，点开任意一枚徽章即可切换状态'
                  : effectiveFilter === 'learning'
                    ? '目前没有正在练习中的技能，挑一个感兴趣的开始吧'
                    : '当前筛选下没有节点'}
              </strong>
              <button className="tactile-btn" onClick={() => setFilter('all')}>
                查看全部技能
                <ChevronRight size={14} />
              </button>
            </div>
          ) : (
            tiers.map((tier) => {
              if (!visible.some((n) => n.tier === tier)) return null
              return (
                <Fragment key={tier}>
                  <div className="tier-axis">
                    <b>T{tier}</b>
                    <small>{tierNames[tier]}</small>
                  </div>
                  {columns.map((b) => (
                    <div key={b.id} className="map-cell" style={accent(b.id)}>
                      {visible
                        .filter((n) => n.tier === tier && n.branchId === b.id)
                        .map((n) => {
                          const onPath = plan.highlightedNodeIds.has(n.id)
                          const related =
                            hover === n.id ||
                            hovered?.prerequisites.includes(n.id) ||
                            (!!hover && n.prerequisites.includes(hover))
                          return (
                            <NodeCard
                              key={n.id}
                              node={n}
                              progress={save.progress[n.id]}
                              pinned={
                                save.destination?.kind === 'node' &&
                                save.destination.nodeId === n.id
                              }
                              highlight={onPath || (!save.destination && related)}
                              dim={!!save.destination && !onPath}
                              frontier={plan.frontierNodeIds.includes(n.id)}
                              onOpen={onOpen}
                              onHover={setHover}
                            />
                          )
                        })}
                    </div>
                  ))}
                </Fragment>
              )
            })
          )}
        </div>
      </div>

      <div className="atlas-foot">
        <div className="legend">
          <span>
            <Sparkles size={13} /> 眼前可看
          </span>
          <span>
            <CircleDot size={13} /> 半环 = 在练
          </span>
          <span>
            <CheckCircle2 size={13} /> 实心彩色 = 已掌握
          </span>
          <span>
            <Route size={13} /> 彩色连线 = 前置依赖
          </span>
        </div>
        <span className="foot-count">共展示 {visible.length} 枚徽章</span>
      </div>
    </section>
  )
}
