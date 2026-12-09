import { Check, ChevronRight, Diamond, Flag, Play } from 'lucide-react'
import type { NodeProgress, SkillNode } from '../../domain'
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
  const count = progress?.steps?.filter(Boolean).length ?? 0
  return (
    <button
      data-node-id={node.id}
      className={[
        'node',
        dim ? 'dim' : '',
        frontier ? 'frontier' : '',
        highlight ? 'highlight' : '',
        progress?.unlocked ? 'unlocked' : '',
      ].join(' ')}
      onClick={() => onOpen(node.id)}
      onMouseEnter={() => onHover(node.id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(node.id)}
      onBlur={() => onHover(null)}
    >
      <span className="node-meta">
        <span className="tier-tag">T{node.tier}</span>
        {pinned && (
          <span>
            <Flag size={10} />
            目标
          </span>
        )}
        {frontier && (
          <span>
            <Play size={9} />
            下一步
          </span>
        )}
        <ChevronRight className="node-chevron" size={12} />
      </span>
      <strong>{node.name}</strong>
      {progress?.unlocked ? (
        <span className="node-status success">
          <Check size={11} />
          已点亮
        </span>
      ) : node.entryGuide ? (
        <span className="node-status">
          <span className="segments">
            {node.entryGuide.steps.map((_, i) => (
              <i className={progress?.steps?.[i] ? 'filled' : ''} key={i} />
            ))}
          </span>
          <span>P {count}/5</span>
        </span>
      ) : (
        <span className="node-status">
          <Diamond size={10} />
          待验证
        </span>
      )}
    </button>
  )
}
