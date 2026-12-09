import { Check, ChevronRight, FileText, Flame } from 'lucide-react'
import type { NodeProgress, SkillLevel, SkillNode } from '../../domain'

const levelShort: Record<SkillLevel, string> = {
  0: 'Lv.0',
  1: 'Lv.1',
  2: 'Lv.2',
  3: 'Lv.3',
}

export function NodeCard({
  node,
  progress,
  requiredLevel,
  isBreakthrough,
  dim,
  highlight,
  onOpen,
  onHover,
}: {
  node: SkillNode
  progress?: NodeProgress
  requiredLevel?: 1 | 2 | 3
  isBreakthrough: boolean
  dim: boolean
  highlight: boolean
  onOpen: (id: string) => void
  onHover: (id: string | null) => void
}) {
  const level: SkillLevel = progress?.level ?? 0
  const hasNote = Boolean(progress?.note?.trim())
  const met = requiredLevel !== undefined && level >= requiredLevel
  const hasGap = requiredLevel !== undefined && level < requiredLevel

  return (
    <button
      data-node-id={node.id}
      className={[
        'node-card',
        dim ? 'dim' : '',
        highlight ? 'highlight' : '',
        isBreakthrough ? 'priority' : '',
        met ? 'met' : '',
        hasGap ? 'has-gap' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      onClick={() => onOpen(node.id)}
      onMouseEnter={() => onHover(node.id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(node.id)}
      onBlur={() => onHover(null)}
    >
      <span className="node-top">
        <span className="tier-tag">T{node.tier}</span>
        {isBreakthrough && (
          <span className="pill-priority">
            <Flame size={10} /> 优先突破
          </span>
        )}
        {!isBreakthrough && met && (
          <span className="pill-met">
            <Check size={10} /> 达标
          </span>
        )}
        {!isBreakthrough && hasGap && <span className="pill-gap">目标 Lv.{requiredLevel}</span>}
        <ChevronRight className="node-chevron" size={13} />
      </span>

      <strong className="node-title">{node.name}</strong>

      <span className="node-foot">
        <span className="level-bars" aria-hidden="true">
          {[1, 2, 3].map((step) => (
            <i
              key={step}
              className={[
                level >= step ? 'filled' : '',
                requiredLevel !== undefined && step <= requiredLevel && level < step
                  ? 'target'
                  : '',
              ]
                .filter(Boolean)
                .join(' ')}
            />
          ))}
        </span>
        <span className="level-text">
          {levelShort[level]}
          {requiredLevel !== undefined ? ` / ${requiredLevel}` : ''}
        </span>
        {hasNote && (
          <span className="note-dot" title="已记录个人能力笔记">
            <FileText size={11} />
          </span>
        )}
      </span>
    </button>
  )
}
