import {
  Check,
  ChevronRight,
  Compass,
  Flag,
  Layers3,
  Mountain,
  Network,
  Route,
  ScanLine,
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
  const pin = useSkillTreeStore((s) => s.pinDestination),
    clear = useSkillTreeStore((s) => s.clearDestination)
  const target = save.destination
  const chapter =
    target?.kind === 'chapter' ? chapters.find((c) => c.id === target.chapterId) : undefined
  const node = target?.kind === 'node' ? nodes.find((n) => n.id === target.nodeId) : undefined
  return (
    <section className="vision" aria-labelledby="vision-heading">
      <div className="vision-head">
        <Terrain />
        <div className="vision-heading">
          <div className="eyebrow">
            <Route size={13} /> 成长路线 · 探索地图
          </div>
          <h1 id="vision-heading">客户端工程师 · 修业路线</h1>
          <p>
            点选任何一个向往的未来阶段，看看从今天出发需要经过哪几站——慢慢点亮，不用一口气走完。
          </p>
        </div>
      </div>
      <div className="chapter-scroll">
        <div className="chapter-track">
          {chapters.map((c, i) => {
            const Icon = icons[i],
              selected = chapter?.id === c.id,
              earned = c.targetNodeIds.filter((id) => save.progress[id]?.unlocked).length,
              complete = earned === c.targetNodeIds.length
            return (
              <button
                key={c.id}
                aria-pressed={selected}
                aria-current={activeChapter?.id === c.id ? 'step' : undefined}
                className={
                  'chapter ' +
                  (selected ? 'pinned ' : '') +
                  (activeChapter?.id === c.id ? 'current' : '')
                }
                onClick={() => pin({ kind: 'chapter', chapterId: c.id })}
              >
                <span className="chapter-top">
                  <span className="chapter-icon">
                    <Icon size={18} />
                  </span>
                  <span className="mono">第 0{c.order} 章</span>
                  {complete ? <Check size={13} /> : selected ? <Flag size={13} /> : null}
                </span>
                <strong>{c.title}</strong>
                <small>{c.subtitle}</small>
                <ProgressBar
                  value={(100 * earned) / c.targetNodeIds.length}
                  label={c.title + '目标节点进度'}
                />
              </button>
            )
          })}
        </div>
      </div>
      {target && (
        <div className="destination">
          <div className="destination-main">
            <div className="eyebrow">
              <Telescope size={14} />
              北极星目标
            </div>
            <h3>{chapter?.title ?? node?.name}</h3>
            <p>
              {chapter
                ? '到达这里，你能够有证据地说：“' + chapter.identityShift + '”'
                : node?.summary}
            </p>
            {chapter && (
              <>
                <p>阶段挑战 · {chapter.bossChallenge}</p>
                <p>验收凭证 · {chapter.proofSummary}</p>
              </>
            )}
          </div>
          <div className="destination-actions">
            <span>
              路径共 {plan.highlightedNodeIds.size} 个节点 · 已点亮{' '}
              {plan.highlightedNodeIds.size - plan.remainingCount} · 还差 {plan.remainingCount} 个
            </span>
            {plan.frontierNodeIds[0] ? (
              <button className="frontier-action" onClick={() => onOpen(plan.frontierNodeIds[0])}>
                <Network size={14} /> 下一步 · {plan.nextStepHint}
                <ChevronRight size={14} />
              </button>
            ) : (
              <strong>{plan.nextStepHint}</strong>
            )}
            <button className="text-button" onClick={clear}>
              <X size={13} />
              清除目标聚焦
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
