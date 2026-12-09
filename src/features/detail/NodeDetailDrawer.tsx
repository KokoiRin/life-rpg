import { useState } from 'react'
import {
  AlertTriangle,
  Check,
  ChevronRight,
  Compass,
  Lightbulb,
  Save,
  Sparkles,
  Target,
} from 'lucide-react'
import { Toast } from '../../components/Toast'
import { Modal } from '../../components/Modal'
import {
  branches,
  getDirectUnlockIds,
  nodes,
  targetProfiles,
  tierDescriptions,
  tierNames,
  type GapPlan,
  type Progress,
  type SkillLevel,
  type SkillNode,
} from '../../domain'
import { useSkillTreeStore } from '../../store/useSkillTreeStore'
import { accent } from '../tree/presentation'

const levelMeta: { level: SkillLevel; title: string; subtitle: string }[] = [
  { level: 0, title: 'Lv.0', subtitle: '陌生' },
  { level: 1, title: 'Lv.1', subtitle: '入门' },
  { level: 2, title: 'Lv.2', subtitle: '胜任' },
  { level: 3, title: 'Lv.3', subtitle: '资深' },
]

function JumpChips({
  ids,
  progress,
  onOpen,
}: {
  ids: string[]
  progress: Progress
  onOpen: (id: string) => void
}) {
  return (
    <div className="chips">
      {ids.map((id) => {
        const lv = progress[id]?.level ?? 0
        const name = nodes.find((n) => n.id === id)?.name ?? id
        return (
          <button
            key={id}
            type="button"
            onClick={() => onOpen(id)}
            className={'jump-chip ' + (lv >= 2 ? 'chip-mastered' : lv === 1 ? 'chip-learning' : '')}
          >
            <span className="chip-lv">Lv.{lv}</span>
            {name}
            <ChevronRight size={11} />
          </button>
        )
      })}
    </div>
  )
}

export function NodeDetailDrawer({
  node,
  gapPlan,
  onClose,
  onOpen,
}: {
  node: SkillNode
  gapPlan: GapPlan | null
  onClose: () => void
  onOpen: (id: string) => void
}) {
  const { save, setNodeLevel, setNodeNote, toast, dismissToast } = useSkillTreeStore()
  const progress = save.progress[node.id]
  const currentLevel: SkillLevel = progress?.level ?? 0
  const branch = branches.find((b) => b.id === node.branchId)
  const activeProfile = targetProfiles.find((p) => p.id === save.targetProfileId) ?? null
  const requiredLevel = activeProfile?.requirements[node.id]
  const downstream = getDirectUnlockIds(node.id, nodes)

  // Default focus transition: next level up from currentLevel (or Lv.3 if already maxed)
  const defaultGuideLevel: 1 | 2 | 3 = currentLevel < 3 ? ((currentLevel + 1) as 1 | 2 | 3) : 3
  const [inspectLevel, setInspectLevel] = useState<1 | 2 | 3 | null>(null)
  const shownLevel = inspectLevel ?? defaultGuideLevel
  const transition = node.transitions.find((t) => t.toLevel === shownLevel) ?? node.transitions[0]

  const [note, setNote] = useState(progress?.note ?? '')
  const dirty = note.trim() !== (progress?.note ?? '')
  const metTarget = requiredLevel !== undefined && currentLevel >= requiredLevel
  const isTopBreakthrough = Boolean(gapPlan?.topBreakthroughs.some((b) => b.node.id === node.id))

  return (
    <Modal
      drawer
      title={node.name}
      onClose={onClose}
      kicker={
        <div className="drawer-kicker" style={accent(branch?.id ?? 'runtime')}>
          <i />
          {branch?.name}
          <span> / </span>T{node.tier} · {tierNames[node.tier]}
        </div>
      }
    >
      <p className="drawer-lead">{node.summary}</p>
      <p className="drawer-tier-note">{tierDescriptions[node.tier]}</p>

      {requiredLevel !== undefined && activeProfile && (
        <div className={'target-callout ' + (metTarget ? 'is-met' : '')}>
          <Target size={14} />
          <span>
            「{activeProfile.title}」要求达到 <b>Lv.{requiredLevel}</b>
            {metTarget
              ? ' — 你已达标'
              : isTopBreakthrough
                ? ` — 当前 Lv.${currentLevel}，属于眼下优先突破口`
                : ` — 当前 Lv.${currentLevel}，还差 ${requiredLevel - currentLevel} 级`}
          </span>
        </div>
      )}

      {/* Section 1: Self-assessment scale Lv.0 - Lv.3 */}
      <section className="detail-section">
        <h3>
          自评当前水位
          <small>点击切换</small>
        </h3>
        <div className="level-picker" role="group" aria-label="能力自评等级">
          {levelMeta.map((item) => {
            const active = currentLevel === item.level
            const isTarget = requiredLevel === item.level
            return (
              <button
                key={item.level}
                type="button"
                aria-pressed={active}
                className={'level-btn ' + (active ? 'active ' : '') + (isTarget ? 'is-target' : '')}
                onClick={() => {
                  setNodeLevel(node.id, item.level)
                  setInspectLevel(null)
                }}
              >
                <strong>{item.title}</strong>
                <small>{item.subtitle}</small>
                {isTarget && <span className="target-dot">目标</span>}
              </button>
            )
          })}
        </div>
        <div className="criteria-box">
          <b>{currentLevel === 0 ? 'Lv.0 陌生' : `Lv.${currentLevel} 达标判断（你当前所选）`}</b>
          <p>
            {currentLevel === 0
              ? '听说过概念或偶尔见过代码，但还没亲手做过验证或排障。先从下方 Lv.0 → Lv.1 最小实战开始。'
              : node.transitions[currentLevel - 1].criteria}
          </p>
        </div>
      </section>

      {/* Section 2: Level-aware transition guidance */}
      <section className="detail-section">
        <div className="guide-head">
          <h3>
            <Compass size={15} />
            跨级实战攻略
          </h3>
          <div className="guide-tabs" role="tablist" aria-label="查看各阶段跨级指南">
            {([1, 2, 3] as const).map((lv) => (
              <button
                key={lv}
                type="button"
                role="tab"
                aria-selected={shownLevel === lv}
                className={shownLevel === lv ? 'active' : ''}
                onClick={() => setInspectLevel(lv)}
              >
                Lv.{lv - 1}→{lv}
              </button>
            ))}
          </div>
        </div>

        <div className="guidance-cards">
          <div className="guide-card card-why">
            <div className="guide-label">
              <Lightbulb size={13} /> 为什么这关值钱
            </div>
            <p>{node.whyItMatters}</p>
          </div>

          <div className="guide-card card-criteria">
            <div className="guide-label">
              <Check size={13} /> 升到 Lv.{transition.toLevel} 的真实标准
            </div>
            <p>{transition.criteria}</p>
          </div>

          <div className="guide-card card-trap">
            <div className="guide-label">
              <AlertTriangle size={13} /> 常见「假掌握」陷阱
            </div>
            <p>{transition.commonTrap}</p>
          </div>

          <div className="guide-card card-slice">
            <div className="guide-label">
              <Sparkles size={13} /> 最小实战切片（1～2 小时闭环）
            </div>
            <p>{transition.practiceSlice}</p>
          </div>
        </div>
      </section>

      {/* Section 3: Relations */}
      <section className="detail-section">
        <h3>前置与延伸</h3>
        <h4>直接前置</h4>
        {node.prerequisites.length ? (
          <JumpChips ids={node.prerequisites} progress={save.progress} onOpen={onOpen} />
        ) : (
          <small>基础入口能力，可直接开始。</small>
        )}
        <h4>掌握后延伸</h4>
        {downstream.length ? (
          <JumpChips ids={downstream} progress={save.progress} onOpen={onOpen} />
        ) : (
          <small>已是高阶专项终点。</small>
        )}
      </section>

      {/* Section 4: Personal Asset Note */}
      <section className="detail-section">
        <h3>
          <label htmlFor="node-note">个人能力资产笔记</label>
          <small>可选 · 自动带入 AI 简报</small>
        </h3>
        <textarea
          id="node-note"
          value={note}
          maxLength={500}
          onChange={(e) => setNote(e.target.value)}
          placeholder="记录你做过的真实项目、踩过的坑、定位过的问题或核心心法，积累成自己的弹药库…"
          rows={3}
        />
        <div className="form-actions">
          <button
            type="button"
            className="tactile-btn"
            disabled={!dirty}
            onClick={() => setNodeNote(node.id, note)}
          >
            <Save size={13} />
            {dirty ? '保存资产笔记' : '已保存'}
          </button>
          <small>{note.trim().length} / 500</small>
        </div>
      </section>

      <Toast toast={toast} dismiss={dismissToast} />
    </Modal>
  )
}
