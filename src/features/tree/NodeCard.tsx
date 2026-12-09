import { Award, Check, Crown, Flag, Sparkles } from 'lucide-react'
import type { NodeProgress, SkillNode } from '../../domain'
import { groupIcons } from './presentation'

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
  const Icon = groupIcons[node.groupId]
  const status = progress?.status ?? 'idle'
  const mastered = status === 'mastered'
  const learning = status === 'learning'
  const isKeystone = node.kind === 'keystone'
  const isCapstone = node.kind === 'capstone'

  const size = isKeystone ? 76 : isCapstone ? 64 : 54
  const radius = size / 2 - 4
  const circumference = 2 * Math.PI * radius
  const ratio = mastered ? 1 : learning ? 0.52 : 0
  const dashOffset = circumference * (1 - ratio)

  return (
    <button
      data-node-id={node.id}
      className={[
        'skill-node',
        'kind-' + node.kind,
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
            <Check size={isKeystone ? 26 : 19} strokeWidth={2.7} />
          ) : isKeystone ? (
            <Award size={26} strokeWidth={1.9} />
          ) : isCapstone ? (
            <Crown size={21} strokeWidth={1.9} />
          ) : (
            <Icon size={18} strokeWidth={1.9} />
          )}
        </span>
      </span>

      <span className="node-label">{node.name}</span>

      {(mastered || learning || isKeystone || isCapstone) && (
        <span className="node-caption">
          {mastered ? '已掌握' : learning ? '在练' : isKeystone ? '关键分水岭' : '专精顶峰'}
        </span>
      )}
    </button>
  )
}
