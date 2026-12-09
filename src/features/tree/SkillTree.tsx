import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import {
  Check,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  GitBranch,
  Grid2X2,
  Layers3,
  Map,
  Route,
  ScanLine,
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
  ['all', '全部节点'],
  ['path', '仅看目标路径'],
  ['entry', '7 个 0→T1 入口'],
  ['unlocked', '已点亮'],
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
  const [branch, setBranch] = useState<BranchId>('runtime'),
    [filter, setFilter] = useState<Filter>('all'),
    [hover, setHover] = useState<string | null>(null)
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
      nodes.filter(
        (n) =>
          (!single || n.branchId === branch) &&
          (effectiveFilter === 'all' ||
            (effectiveFilter === 'path'
              ? plan.highlightedNodeIds.has(n.id)
              : effectiveFilter === 'entry'
                ? !!n.entryGuide
                : save.progress[n.id]?.unlocked)),
      ),
    [single, branch, effectiveFilter, plan, save.progress],
  )
  const columns = single ? branches.filter((b) => b.id === branch) : branches
  const hovered = nodes.find((n) => n.id === hover)
  return (
    <section className="atlas" aria-labelledby="atlas-heading">
      <div className="atlas-header">
        <div>
          <div className="eyebrow">
            <Map size={13} /> 能力地图 · 6 分支 38 节点
          </div>
          <h2 id="atlas-heading">修业技能树</h2>
        </div>
        <div className="switcher">
          <button aria-pressed={!single} onClick={() => setView('overview')}>
            <Grid2X2 size={15} />
            全景技能树
          </button>
          <button aria-pressed={single} onClick={() => setView('branch')}>
            <GitBranch size={15} />
            单分支视图
          </button>
        </div>
      </div>
      <div className="filterbar">
        <div className="pills">
          {filters.map(([id, label]) => (
            <button
              key={id}
              disabled={id === 'path' && !save.destination}
              title={id === 'path' && !save.destination ? '先选择章节或节点作为目标' : undefined}
              aria-pressed={id === effectiveFilter}
              onClick={() => setFilter(id)}
            >
              {id === effectiveFilter && <Check size={12} />} {label}
            </button>
          ))}
        </div>
        <span className="count">
          <Layers3 size={13} />
          {visible.length} 个节点
        </span>
      </div>
      {single && (
        <div className="branch-picker" aria-label="选择分支">
          {branches.map((b) => (
            <button
              key={b.id}
              style={accent(b.id)}
              aria-pressed={branch === b.id}
              onClick={() => setBranch(b.id)}
            >
              {b.name}
            </button>
          ))}
        </div>
      )}
      <div className="map-scroll" tabIndex={0} aria-label="技能依赖图">
        <div ref={canvas} className={'map-grid ' + (single ? 'single' : 'overview')}>
          <Edges canvas={canvas} visible={visible} hover={hover} plan={plan} />
          <div className="map-axis">
            <ScanLine size={16} />
          </div>
          {columns.map((b) => {
            const Icon = branchIcons[b.id]
            return (
              <div className="branch-head" key={b.id} style={accent(b.id)}>
                <span className="branch-icon">
                  <Icon size={15} />
                </span>
                <b>{b.name}</b>
              </div>
            )
          })}
          {visible.length === 0 ? (
            <div className="empty-map">
              <CircleDot size={22} />
              <strong>
                {effectiveFilter === 'unlocked' ? '还没有已点亮的节点' : '此分支没有匹配节点'}
              </strong>
              <button className="text-button" onClick={() => setFilter('all')}>
                查看全部节点
                <ChevronRight size={13} />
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
                          const path = plan.highlightedNodeIds.has(n.id),
                            related =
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
                              highlight={path || (!save.destination && related)}
                              dim={!!save.destination && !path}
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
      <div className="legend">
        <span>
          <CircleDot size={12} />
          当前可推进
        </span>
        <span>
          <span className="legend-steps">▰▰▱</span>探索中
        </span>
        <span>
          <CheckCircle2 size={12} />
          已用证据点亮
        </span>
        <span>
          <Route size={12} />
          目标路径
        </span>
      </div>
    </section>
  )
}
