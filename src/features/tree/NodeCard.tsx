import { Check, Flag, Sparkles } from 'lucide-react'
import type { CSSProperties } from 'react'
import type { NodeProgress, SkillNode } from '../../domain'
import { accent, branchIcons } from './presentation'

export function NodeCard({
  node,
  style,
  progress,
  frontier,
  pinned,
  dim,
  highlight,
  onOpen,
  onHover,
}: {
  node: SkillNode
  style: CSSProperties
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
  const isRoot = node.parentId === null

  const size = isRoot ? 56 : 46
  const radius = size / 2 - 3.5
  const circumference = 2 * Math.PI * radius
  const ratio = mastered ? 1 : learning ? 0.54 : 0
  const dashOffset = circumference * (1 - ratio)

  return (
    <button
      data-node-id={node.id}
      style={{ ...accent(node.branchId), ...style }}
      className={[
        'tree-node',
        isRoot ? 'is-root' : '',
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
          <Flag size={9} /> 目标
        </span>
      )}
      {!pinned && frontier && (
        <span className="node-ribbon ribbon-next">
          <Sparkles size={9} /> 下一步
        </span>
      )}

      <span className="node-gem" style={{ width: size, height: size }}>
        <svg className="gem-ring" viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
          <circle className="ring-track" cx={size / 2} cy={size / 2} r={radius} />
          {ratio > 0 && (
            <circle
              className="ring-fill"
              cx={size / 2}
              cy={size / 2}
              r={radius}
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
            />
          )}
        </svg>
        <span className="gem-core">
          {mastered ? (
            <Check size={isRoot ? 21 : 17} strokeWidth={2.8} />
          ) : (
            <Icon size={isRoot ? 21 : 16} strokeWidth={2} />
          )}
        </span>
      </span>

      <span className="node-label">{node.name}</span>
    </button>
  )
}
