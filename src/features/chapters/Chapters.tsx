import {
  Check,
  ChevronRight,
  Compass,
  Flag,
  Layers3,
  Mountain,
  Sparkles,
  Telescope,
  Waypoints,
  X,
} from 'lucide-react'
import { nodes, stages, type CareerStage, type NavigationPlan, type SaveData } from '../../domain'
import { useSkillTreeStore } from '../../store/useSkillTreeStore'
import { ProgressBar } from '../../components/ProgressBar'
import { Terrain } from './Terrain'

const icons = [Compass, Layers3, Waypoints, Flag, Mountain]

export function Chapters({
  save,
  plan,
  activeStage,
  onOpen,
}: {
  save: SaveData
  plan: NavigationPlan
  activeStage?: CareerStage
  onOpen: (id: string) => void
}) {
  const pin = useSkillTreeStore((s) => s.pinDestination)
  const clear = useSkillTreeStore((s) => s.clearDestination)
  const target = save.destination
  const stage = target?.kind === 'stage' ? stages.find((s) => s.id === target.stageId) : undefined
  const node = target?.kind === 'node' ? nodes.find((n) => n.id === target.nodeId) : undefined

  return (
    <section className="story-hero" aria-labelledby="vision-heading">
      <div className="hero-top">
        <div className="hero-copy">
          <span className="hero-kicker">
            <Sparkles size={13} /> 成长路线 · 日光探索地图
          </span>
          <h1 id="vision-heading">点一个向往的远方，慢慢走过去</h1>
          <p>
            挑一个你向往的阶段，地图会轻柔点亮沿途要经过的几站——随时标记“在练”或“已掌握”，按自己的节奏走就好。
          </p>
        </div>
        <div className="hero-art">
          <Terrain />
        </div>
      </div>

      <div className="trail-scroll">
        <div className="trail-board trail-five">
          <svg
            className="trail-line"
            viewBox="0 0 1000 32"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M 0 18 Q 125 4, 250 18 T 500 18 T 750 18 T 1000 18"
              fill="none"
              stroke="#d5cbb8"
              strokeWidth="2.5"
              strokeDasharray="6 8"
              strokeLinecap="round"
            />
          </svg>
          {stages.map((s, i) => {
            const Icon = icons[i]
            const selected = stage?.id === s.id
            const mastered = s.targetNodeIds.filter(
              (id) => save.progress[id]?.status === 'mastered',
            ).length
            const complete = mastered === s.targetNodeIds.length
            const isCurrent = activeStage?.id === s.id
            return (
              <button
                key={s.id}
                aria-pressed={selected}
                aria-current={isCurrent ? 'step' : undefined}
                className={[
                  'chapter-stop',
                  selected ? 'pinned' : '',
                  isCurrent ? 'current' : '',
                  complete ? 'complete' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => (selected ? clear() : pin({ kind: 'stage', stageId: s.id }))}
              >
                <span className="chapter-medallion">
                  <Icon size={22} strokeWidth={1.9} />
                  <span className="chapter-badge">
                    {complete ? <Check size={11} /> : `0${s.order}`}
                  </span>
                </span>
                <strong>{s.title}</strong>
                <small>{s.subtitle}</small>
                <span className="chapter-progress">
                  <ProgressBar
                    value={(100 * mastered) / s.targetNodeIds.length}
                    label={s.title + '阶段进度'}
                  />
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {target && (
        <div className="postcard">
          <div className="postcard-main">
            <span className="postcard-tag">
              <Telescope size={13} />
              当前目的地 · {stage ? `阶段 0${stage.order}` : '技能节点'}
            </span>
            <h3>{stage?.title ?? node?.name}</h3>
            <p className="postcard-quote">{stage ? stage.vision : node?.summary}</p>
          </div>
          <div className="postcard-actions">
            <span className="postcard-count">
              沿途 <b>{plan.highlightedNodeIds.size}</b> 站 · 已掌握 <b>{plan.masteredCount}</b> ·
              还差 <b>{plan.remainingCount}</b> 站
            </span>
            {plan.frontierNodeIds[0] ? (
              <button className="frontier-action" onClick={() => onOpen(plan.frontierNodeIds[0])}>
                {plan.nextStepHint}
                <ChevronRight size={15} />
              </button>
            ) : (
              <strong style={{ color: 'var(--sage-deep)', fontSize: 13 }}>
                {plan.nextStepHint}
              </strong>
            )}
            <button className="text-button" onClick={clear}>
              <X size={13} />
              回到全图漫游
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
