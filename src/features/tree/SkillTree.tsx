import { useMemo, useRef, useState } from 'react'
import {
  Award,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  Compass,
  Crown,
  Route,
  Sparkles,
} from 'lucide-react'
import {
  groups,
  nodes,
  type GroupId,
  type NavigationPlan,
  type SaveData,
  type SkillNode,
} from '../../domain'
import { Edges } from './Edges'
import { NodeCard } from './NodeCard'
import { accent, groupIcons } from './presentation'

const filters = [
  ['all', '全部'],
  ['path', '只看目标路径'],
  ['learning', '在练'],
  ['mastered', '已掌握'],
] as const

type Filter = (typeof filters)[number][0]

/** Group nodes inside an island/track into organic topological rows based on internal prerequisites. */
function rowsForGroup(groupNodes: SkillNode[]): SkillNode[][] {
  const ids = new Set(groupNodes.map((n) => n.id))
  const byId = new Map(groupNodes.map((n) => [n.id, n]))
  const depthMemo = new Map<string, number>()

  function depthOf(node: SkillNode): number {
    const cached = depthMemo.get(node.id)
    if (cached !== undefined) return cached
    const localPrereqs = node.prerequisites.filter((p) => ids.has(p))
    const d = localPrereqs.length
      ? 1 + Math.max(...localPrereqs.map((p) => depthOf(byId.get(p)!)))
      : 0
    depthMemo.set(node.id, d)
    return d
  }

  const buckets = new Map<number, SkillNode[]>()
  for (const n of groupNodes) {
    const d = depthOf(n)
    const list = buckets.get(d) ?? []
    list.push(n)
    buckets.set(d, list)
  }
  return [...buckets.entries()].sort(([a], [b]) => a - b).map(([, list]) => list)
}

export function SkillTree({
  save,
  plan,
  onOpen,
}: {
  save: SaveData
  plan: NavigationPlan
  onOpen: (id: string) => void
}) {
  const [filter, setFilter] = useState<Filter>('all')
  const [hover, setHover] = useState<string | null>(null)
  const canvas = useRef<HTMLDivElement>(null)

  const effectiveFilter = filter === 'path' && !save.destination ? 'all' : filter

  const visible = useMemo(
    () =>
      nodes.filter((n) => {
        const status = save.progress[n.id]?.status ?? 'idle'
        if (effectiveFilter === 'path') return plan.highlightedNodeIds.has(n.id)
        if (effectiveFilter === 'learning') return status === 'learning'
        if (effectiveFilter === 'mastered') return status === 'mastered'
        return true
      }),
    [effectiveFilter, plan, save.progress],
  )

  const visibleIds = useMemo(() => new Set(visible.map((n) => n.id)), [visible])
  const hovered = nodes.find((n) => n.id === hover)

  const foundationGroups = groups.filter((g) => g.zone === 'foundation')
  const specializationGroups = groups.filter((g) => g.zone === 'specialization')
  const deliveryNodes = visible.filter((n) => n.zone === 'delivery' && n.kind !== 'keystone')
  const keystone = visible.find((n) => n.kind === 'keystone')

  function renderNode(n: SkillNode) {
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
        pinned={save.destination?.kind === 'node' && save.destination.nodeId === n.id}
        highlight={onPath || (!save.destination && related)}
        dim={!!save.destination && !onPath}
        frontier={plan.frontierNodeIds.includes(n.id)}
        onOpen={onOpen}
        onHover={setHover}
      />
    )
  }

  function renderGroupCard(groupId: GroupId, variant: 'island' | 'track') {
    const g = groups.find((x) => x.id === groupId)!
    const groupNodes = nodes.filter((n) => n.groupId === groupId && visibleIds.has(n.id))
    if (groupNodes.length === 0) return null
    const Icon = groupIcons[groupId]
    const rows = rowsForGroup(groupNodes)
    const masteredCount = groupNodes.filter(
      (n) => save.progress[n.id]?.status === 'mastered',
    ).length

    return (
      <div key={g.id} className={'tree-' + variant} style={accent(g.id)}>
        <div className="group-head">
          <span className="group-pill">
            <Icon size={14} />
            <b>{g.name}</b>
          </span>
          <span className="group-stat">
            {masteredCount}/{groupNodes.length}
          </span>
        </div>
        <p className="group-tagline">{g.tagline}</p>
        <div className="group-rows">
          {rows.map((row, idx) => (
            <div className="node-row" key={idx}>
              {row.map(renderNode)}
            </div>
          ))}
        </div>
      </div>
    )
  }

  const hasFoundation = foundationGroups.some((g) =>
    nodes.some((n) => n.groupId === g.id && visibleIds.has(n.id)),
  )
  const hasDelivery = deliveryNodes.length > 0 || Boolean(keystone)
  const hasSpecialization = specializationGroups.some((g) =>
    nodes.some((n) => n.groupId === g.id && visibleIds.has(n.id)),
  )

  return (
    <section className="atlas" aria-labelledby="atlas-heading">
      <div className="atlas-head">
        <div>
          <span className="atlas-kicker">
            <Compass size={13} /> 三段式客户端技能树 · 39 枚原子技能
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
        </div>
      </div>

      <div className="map-canvas-wrap" aria-label="客户端技能树">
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
          <div ref={canvas} className="organic-tree">
            <Edges canvas={canvas} visible={visible} hover={hover} plan={plan} />

            {hasFoundation && (
              <div className="zone-block zone-foundation">
                <div className="zone-banner">
                  <span className="zone-tag">01 · 开发地基</span>
                  <span className="zone-desc">日常写页面、调接口与排障的高频基本功</span>
                </div>
                <div className="island-grid">
                  {foundationGroups.map((g) => renderGroupCard(g.id, 'island'))}
                </div>
              </div>
            )}

            {hasDelivery && (
              <div className="zone-block zone-delivery" style={accent('engineering')}>
                <div className="zone-banner">
                  <span className="zone-tag">02 · 工程闭环</span>
                  <span className="zone-desc">从“会写 API”迈向“独立把复杂业务稳稳上线”</span>
                </div>
                <div className="delivery-hub">
                  {deliveryNodes.length > 0 && (
                    <div className="delivery-ring-row">{deliveryNodes.map(renderNode)}</div>
                  )}
                  {keystone && <div className="keystone-wrap">{renderNode(keystone)}</div>}
                </div>
              </div>
            )}

            {hasSpecialization && (
              <div className="zone-block zone-specialization">
                <div className="zone-banner">
                  <span className="zone-tag">03 · 深水专精</span>
                  <span className="zone-desc">
                    过了「独立交付」之后，按岗位和兴趣选 1～2 条方向深挖即可，不必全点满
                  </span>
                </div>
                <div className="track-grid">
                  {specializationGroups.map((g) => renderGroupCard(g.id, 'track'))}
                </div>
              </div>
            )}
          </div>
        )}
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
            <Award size={13} /> 中心枢纽
          </span>
          <span>
            <Crown size={13} /> 专精顶峰
          </span>
          <span>
            <Route size={13} /> 悬停或选目标看依赖连线
          </span>
        </div>
        <span className="foot-count">共展示 {visible.length} 枚徽章</span>
      </div>
    </section>
  )
}
