import { Check, Flag, Sparkles } from 'lucide-react'
import type { NodeProgress, SkillNode } from '../../domain'
import { branchIcons } from './presentation'

const RING_R = 26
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
  const status = progress?.status ?? 'idle'
  const mastered = status === 'mastered'
  const learning = status === 'learning'
  const ratio = mastered ? 1 : learning ? 0.52 : 0
  const dashOffset = RING_C * (1 - ratio)

  return (
    <button
      data-node-id={node.id}
      className={[
        'skill-node',
        dim ? 'dim' : '',
        frontier ? 'frontier' : '',
        highlight ? 'highlight' : '',
        learning ? 'learning' : '',
        mastered ? 'unlocked' : '',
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
          <Sparkles size={10} /> 眼前可看
        </span>
      )}

      <span className="node-gem">
        <svg className="gem-ring" viewBox="0 0 60 60" aria-hidden="true">
          <circle className="ring-track" cx="30" cy="30" r={RING_R} />
          {ratio > 0 && (
            <circle
              className="ring-fill"
              cx="30"
              cy="30"
              r={RING_R}
              strokeDasharray={RING_C}
              strokeDashoffset={dashOffset}
            />
          )}
        </svg>
        <span className="gem-core">
          {mastered ? <Check size={20} strokeWidth={2.6} /> : <Icon size={20} strokeWidth={1.9} />}
        </span>
        <span className="gem-tier">T{node.tier}</span>
      </span>

      <span className="node-label">{node.name}</span>

      <span className="node-caption">
        {mastered ? '已掌握' : learning ? '在练' : progress?.note ? '有笔记' : '未接触'}
      </span>
    </button>
  )
}
