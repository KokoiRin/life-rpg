import { Check, Flag, Sparkles } from 'lucide-react'
import type { NodeProgress, SkillNode } from '../../domain'
import { branchIcons } from './presentation'

const RING_R = 25
const RING_C = 2 * Math.PI * RING_R

export function NodeCard({
  node,
  progress,
  frontier,
  pinned,
  dim,
  highlight,
  onOpen,
  onHover,
}: {
  node: SkillNode
  progress?: NodeProgress
  frontier: boolean
  pinned: boolean
  dim: boolean
  highlight: boolean
  onOpen: (id: string) => void
  onHover: (id: string | null) => void
}) {
  const Icon = branchIcons[node.branchId]
  const stepCount = progress?.steps?.filter(Boolean).length ?? 0
  const isEntry = Boolean(node.entryGuide)
  const unlocked = Boolean(progress?.unlocked)
  const ratio = unlocked ? 1 : isEntry ? stepCount / 5 : 0
  const dashOffset = RING_C * (1 - ratio)

  return (
    <button
      data-node-id={node.id}
      className={[
        'skill-node',
        dim ? 'dim' : '',
        frontier ? 'frontier' : '',
        highlight ? 'highlight' : '',
        unlocked ? 'unlocked' : '',
        isEntry ? 'entry' : '',
        pinned ? 'pinned' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      onClick={() => onOpen(node.id)}
      onMouseEnter={() => onHover(node.id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(node.id)}
      onBlur={() => onHover(null)}
    >
      {pinned && (
        <span className="node-ribbon ribbon-pin">
          <Flag size={10} /> 目标
        </span>
      )}
      {!pinned && frontier && (
        <span className="node-ribbon ribbon-next">
          <Sparkles size={10} /> 下一步
        </span>
      )}

      <span className="node-gem">
        <svg className="gem-ring" viewBox="0 0 58 58" aria-hidden="true">
          <circle className="ring-track" cx="29" cy="29" r={RING_R} />
          {ratio > 0 && (
            <circle
              className="ring-fill"
              cx="29"
              cy="29"
              r={RING_R}
              strokeDasharray={RING_C}
              strokeDashoffset={dashOffset}
            />
          )}
        </svg>
        <span className="gem-core">
          {unlocked ? <Check size={20} strokeWidth={2.6} /> : <Icon size={19} strokeWidth={1.9} />}
        </span>
        <span className="gem-tier">T{node.tier}</span>
      </span>

      <span className="node-label">{node.name}</span>

      <span className="node-caption">
        {unlocked ? '已点亮' : isEntry ? `探索 ${stepCount}/5` : '待解锁'}
      </span>
    </button>
  )
}
