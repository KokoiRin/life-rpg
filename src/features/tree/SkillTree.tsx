import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import {
  Check,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  Flame,
  GitBranch,
  Grid2X2,
  Layers3,
  Map as MapIcon,
  ScanLine,
} from 'lucide-react'
import {
  branches,
  nodes,
  targetProfiles,
  tiers,
  tierNames,
  type BranchId,
  type GapPlan,
  type SaveData,
} from '../../domain'
import { Edges } from './Edges'
import { NodeCard } from './NodeCard'
import { accent, branchIcons } from './presentation'

const filters = [
  ['all', '全部能力'],
  ['required', '当前目标必考'],
  ['gap', '有差距待补'],
  ['met', '已达标'],
  ['notes', '有个人笔记'],
] as const

type Filter = (typeof filters)[number][0]

export function SkillTree({
  save,
  gapPlan,
  onOpen,
}: {
  save: SaveData
  gapPlan: GapPlan | null
  onOpen: (id: string) => void
}) {
  const [narrow, setNarrow] = useState(() => window.matchMedia('(max-width: 960px)').matches)
  const [view, setView] = useState<'overview' | 'branch' | null>(null)
  const single = (view ?? (narrow ? 'branch' : 'overview')) === 'branch'
  const [branch, setBranch] = useState<BranchId>('runtime')
  const [filter, setFilter] = useState<Filter>('all')
  const [hover, setHover] = useState<string | null>(null)
  const canvas = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const q = window.matchMedia('(max-width: 960px)')
    const change = () => {
      setNarrow(q.matches)
      setView(null)
    }
    q.addEventListener('change', change)
    return () => q.removeEventListener('change', change)
  }, [])

  const activeProfile = targetProfiles.find((p) => p.id === save.targetProfileId) ?? null
  const breakthroughIds = useMemo(
    () => new Set(gapPlan?.topBreakthroughs.map((b) => b.node.id) ?? []),
    [gapPlan],
  )

  const needsProfile = filter === 'required' || filter === 'gap' || filter === 'met'
  const effectiveFilter: Filter = needsProfile && !activeProfile ? 'all' : filter

  const visible = useMemo(
    () =>
      nodes.filter((n) => {
        if (single && n.branchId !== branch) return false
        const level = save.progress[n.id]?.level ?? 0
        const req = activeProfile?.requirements[n.id]
        if (effectiveFilter === 'required') return req !== undefined
        if (effectiveFilter === 'gap') return req !== undefined && level < req
        if (effectiveFilter === 'met') return req !== undefined && level >= req
        if (effectiveFilter === 'notes') return Boolean(save.progress[n.id]?.note?.trim())
        return true
      }),
    [single, branch, effectiveFilter, activeProfile, save.progress],
  )

  const columns = single ? branches.filter((b) => b.id === branch) : branches
  const hovered = nodes.find((n) => n.id === hover)

  return (
    <section className="atlas" aria-labelledby="atlas-heading">
      <div className="atlas-header">
        <div>
          <span className="eyebrow">
            <MapIcon size={12} /> 真实 T1～T4 层级图谱 · 6 领域 35 项能力
          </span>
          <h2 id="atlas-heading">能力层级地图</h2>
        </div>

        <div className="switcher">
          <button type="button" aria-pressed={!single} onClick={() => setView('overview')}>
            <Grid2X2 size={14} />
            全景视图
          </button>
          <button type="button" aria-pressed={single} onClick={() => setView('branch')}>
            <GitBranch size={14} />
            单分支视图
          </button>
        </div>
      </div>

      <div className="filterbar">
        <div className="pills">
          {filters.map(([id, label]) => {
            const disabled = (id === 'required' || id === 'gap' || id === 'met') && !activeProfile
            return (
              <button
                key={id}
                type="button"
                disabled={disabled}
                title={disabled ? '先在上方选择一个目标职业形态' : undefined}
                aria-pressed={id === effectiveFilter}
                onClick={() => setFilter(id)}
              >
                {id === effectiveFilter && <Check size={12} />} {label}
              </button>
            )
          })}
        </div>
        <span className="count">
          <Layers3 size={13} />
          {visible.length} 项能力
        </span>
      </div>

      {single && (
        <div className="branch-picker" aria-label="选择分支">
          {branches.map((b) => {
            const Icon = branchIcons[b.id]
            return (
              <button
                key={b.id}
                type="button"
                style={accent(b.id)}
                aria-pressed={branch === b.id}
                onClick={() => setBranch(b.id)}
              >
                <Icon size={13} />
                {b.name}
              </button>
            )
          })}
        </div>
      )}

      <div className="map-scroll" tabIndex={0} aria-label="客户端能力层级图谱">
        <div ref={canvas} className={'map-grid ' + (single ? 'single' : 'overview')}>
          <Edges canvas={canvas} visible={visible} hover={hover} gapPlan={gapPlan} />
          <div className="map-axis" aria-hidden="true">
            <ScanLine size={15} />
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
              <strong>当前筛选下暂无能力卡片</strong>
              <button type="button" className="text-button" onClick={() => setFilter('all')}>
                查看全部能力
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
                          const req = activeProfile?.requirements[n.id]
                          const related =
                            hover === n.id ||
                            hovered?.prerequisites.includes(n.id) ||
                            (!!hover && n.prerequisites.includes(hover))
                          const dimByTarget = Boolean(activeProfile && req === undefined && !hover)
                          const dimByHover = Boolean(hover && !related)
                          return (
                            <NodeCard
                              key={n.id}
                              node={n}
                              progress={save.progress[n.id]}
                              requiredLevel={req}
                              isBreakthrough={breakthroughIds.has(n.id)}
                              highlight={related || (Boolean(activeProfile) && req !== undefined)}
                              dim={dimByTarget || dimByHover}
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
          <Flame size={12} /> 优先突破（当前目标最值钱缺口）
        </span>
        <span>
          <CheckCircle2 size={12} /> 已达目标水位
        </span>
        <span>
          <span className="legend-bars">
            <i className="filled" />
            <i className="target" />
            <i />
          </span>
          三格进度条 = Lv.0～Lv.3（浅色格为目标要求）
        </span>
        <span>悬停卡片可查看前置与下游连线</span>
      </div>
    </section>
  )
}
