import {
  Check,
  ChevronRight,
  Compass,
  Flag,
  Layers3,
  Mountain,
  Route,
  ScanLine,
  Sparkles,
  Telescope,
  Waypoints,
  X,
} from 'lucide-react'
import { chapters, nodes, type Chapter, type NavigationPlan, type SaveData } from '../../domain'
import { useSkillTreeStore } from '../../store/useSkillTreeStore'
import { ProgressBar } from '../../components/ProgressBar'
import { Terrain } from './Terrain'

const icons = [Compass, Layers3, Flag, Waypoints, ScanLine, Mountain]

export function Chapters({
  save,
  plan,
  activeChapter,
  onOpen,
}: {
  save: SaveData
  plan: NavigationPlan
  activeChapter?: Chapter
  onOpen: (id: string) => void
}) {
  const pin = useSkillTreeStore((s) => s.pinDestination)
  const clear = useSkillTreeStore((s) => s.clearDestination)
  const target = save.destination
  const chapter =
    target?.kind === 'chapter' ? chapters.find((c) => c.id === target.chapterId) : undefined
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
            这里不是催着你打卡的待办表。挑一个你想成为的工程师阶段，地图会自动点亮沿途要经过的几站——一次只走一步就够了。
          </p>
        </div>
        <div className="hero-art">
          <Terrain />
        </div>
      </div>

      <div className="trail-scroll">
        <div className="trail-board">
          <svg
            className="trail-line"
            viewBox="0 0 1000 32"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M 0 18 Q 100 4, 200 18 T 400 18 T 600 18 T 800 18 T 1000 18"
              fill="none"
              stroke="#d5cbb8"
              strokeWidth="2.5"
              strokeDasharray="6 8"
              strokeLinecap="round"
            />
          </svg>
          {chapters.map((c, i) => {
            const Icon = icons[i]
            const selected = chapter?.id === c.id
            const earned = c.targetNodeIds.filter((id) => save.progress[id]?.unlocked).length
            const complete = earned === c.targetNodeIds.length
            const isCurrent = activeChapter?.id === c.id
            return (
              <button
                key={c.id}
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
                onClick={() => (selected ? clear() : pin({ kind: 'chapter', chapterId: c.id }))}
              >
                <span className="chapter-medallion">
                  <Icon size={22} strokeWidth={1.9} />
                  <span className="chapter-badge">
                    {complete ? <Check size={11} /> : `0${c.order}`}
                  </span>
                </span>
                <strong>{c.title}</strong>
                <small>{c.subtitle}</small>
                <span className="chapter-progress">
                  <ProgressBar
                    value={(100 * earned) / c.targetNodeIds.length}
                    label={c.title + '目标节点进度'}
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
              当前目的地 · {chapter ? `第 0${chapter.order} 章` : '技能节点'}
            </span>
            <h3>{chapter?.title ?? node?.name}</h3>
            <p className="postcard-quote">
              {chapter ? `走到这里时，你能够踏实地说：“${chapter.identityShift}”` : node?.summary}
            </p>
            {chapter && (
              <div className="postcard-meta">
                <span>
                  <Route size={12} style={{ display: 'inline', verticalAlign: '-2px' }} />{' '}
                  关键考验：
                  {chapter.bossChallenge}
                </span>
                <span>• 收获凭证：{chapter.proofSummary}</span>
              </div>
            )}
          </div>
          <div className="postcard-actions">
            <span className="postcard-count">
              沿途 <b>{plan.highlightedNodeIds.size}</b> 站 · 已点亮{' '}
              <b>{plan.highlightedNodeIds.size - plan.remainingCount}</b> · 还差{' '}
              <b>{plan.remainingCount}</b> 站
            </span>
            {plan.frontierNodeIds[0] ? (
              <button className="frontier-action" onClick={() => onOpen(plan.frontierNodeIds[0])}>
                出发 · {plan.nextStepHint}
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
