import { useState } from 'react'
import { Check, ChevronRight, Circle, CircleDot, Flag, PinOff, Save } from 'lucide-react'
import { Toast } from '../../components/Toast'
import { Modal } from '../../components/Modal'
import {
  getDirectUnlockIds,
  groups,
  nodes,
  zones,
  type NodeStatus,
  type Progress,
  type SkillNode,
} from '../../domain'
import { useSkillTreeStore } from '../../store/useSkillTreeStore'
import { accent } from '../tree/presentation'

const statusOptions: { value: NodeStatus; label: string; hint: string }[] = [
  { value: 'idle', label: '未接触', hint: '先放着' },
  { value: 'learning', label: '在练', hint: '正在摸索' },
  { value: 'mastered', label: '已掌握', hint: '能稳稳用起来' },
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
        const status = progress[id]?.status ?? 'idle'
        const name = nodes.find((n) => n.id === id)?.name ?? id
        return (
          <button
            key={id}
            onClick={() => onOpen(id)}
            className={'jump-chip chip-' + status}
            aria-label={name}
          >
            {status === 'mastered' ? (
              <Check size={12} />
            ) : status === 'learning' ? (
              <CircleDot size={11} />
            ) : (
              <Circle size={9} />
            )}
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
  onClose,
  onOpen,
}: {
  node: SkillNode
  onClose: () => void
  onOpen: (id: string) => void
}) {
  const {
    save,
    pinDestination,
    clearDestination,
    setNodeStatus,
    setNodeNote,
    toast,
    dismissToast,
  } = useSkillTreeStore()

  const progress = save.progress[node.id]
  const status: NodeStatus = progress?.status ?? 'idle'
  const group = groups.find((g) => g.id === node.groupId)
  const zone = zones.find((z) => z.id === node.zone)
  const downstream = getDirectUnlockIds(node.id, nodes)
  const pinned = save.destination?.kind === 'node' && save.destination.nodeId === node.id
  const [note, setNote] = useState(progress?.note ?? '')
  const dirty = note.trim() !== (progress?.note ?? '')

  return (
    <Modal
      drawer
      title={node.name}
      onClose={onClose}
      kicker={
        <div className="drawer-kicker" style={accent(group?.id ?? 'lang-async')}>
          <i />
          {zone?.name}
          <span> / </span>
          {group?.name}
        </div>
      }
    >
      <p className="drawer-lead">{node.summary}</p>
      {group && <p className="drawer-tier-note">{group.tagline}</p>}

      <div className="drawer-quick-row">
        <button
          className={'outline-button pin-button ' + (pinned ? 'selected' : '')}
          onClick={() =>
            pinned ? clearDestination() : pinDestination({ kind: 'node', nodeId: node.id })
          }
        >
          {pinned ? <PinOff size={14} /> : <Flag size={14} />}
          {pinned ? '取消目标聚焦' : '设为目标目的地'}
        </button>
      </div>

      <section className="detail-section">
        <h3>当前状态</h3>
        <div className="status-segmented" role="group" aria-label="技能掌握状态">
          {statusOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              aria-pressed={status === opt.value}
              className={'status-pill status-' + opt.value}
              onClick={() => setNodeStatus(node.id, opt.value)}
            >
              <strong>{opt.label}</strong>
              <small>{opt.hint}</small>
            </button>
          ))}
        </div>
      </section>

      <section className="detail-section">
        <h3>在地图里的位置</h3>
        <h4>前置依赖</h4>
        {node.prerequisites.length ? (
          <JumpChips ids={node.prerequisites} progress={save.progress} onOpen={onOpen} />
        ) : (
          <small>这是起点技能，随时可以直接开始。</small>
        )}

        <h4>点亮后通向</h4>
        {downstream.length ? (
          <JumpChips ids={downstream} progress={save.progress} onOpen={onOpen} />
        ) : (
          <small>已经是这条专精路线的顶峰节点。</small>
        )}
      </section>

      <section className="detail-section">
        <h3>
          <label htmlFor="node-note">随手小记</label>
          <small>可选</small>
        </h3>
        <textarea
          id="node-note"
          value={note}
          maxLength={500}
          onChange={(e) => setNote(e.target.value)}
          placeholder="想记一句心得、做过的项目或想法就写在这，不写也完全不影响点亮…"
          rows={3}
        />
        <div className="form-actions">
          <button
            className="tactile-btn"
            disabled={!dirty}
            onClick={() => setNodeNote(node.id, note)}
          >
            <Save size={13} />
            {dirty ? '保存小记' : '已保存'}
          </button>
          <small>{note.trim().length} / 500</small>
        </div>
      </section>

      <Toast toast={toast} dismiss={dismissToast} />
    </Modal>
  )
}
