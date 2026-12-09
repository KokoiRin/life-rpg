import { useState } from 'react'
import { ArrowUpRight, Check, ChevronRight, Circle, Flag, PinOff, Save } from 'lucide-react'
import { Toast } from '../../components/Toast'
import { Modal } from '../../components/Modal'
import {
  branches,
  getAncestorIds,
  getDirectUnlockIds,
  nodes,
  stepNames,
  tierDescriptions,
  tierNames,
  type Progress,
  type SkillNode,
} from '../../domain'
import { useSkillTreeStore } from '../../store/useSkillTreeStore'
import { accent } from '../tree/presentation'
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
      {ids.map((id) => (
        <button
          key={id}
          onClick={() => onOpen(id)}
          aria-label={
            (progress[id]?.unlocked ? '已点亮 ' : '待点亮 ') + nodes.find((n) => n.id === id)?.name
          }
        >
          {progress[id]?.unlocked ? <Check size={12} /> : <Circle size={9} />}{' '}
          {nodes.find((n) => n.id === id)?.name}
          <ChevronRight size={11} />
        </button>
      ))}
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
    toggleStep,
    saveEvidence,
    unlockNode,
    undoNode,
    toast,
    dismissToast,
  } = useSkillTreeStore()
  const progress = save.progress[node.id],
    branch = branches.find((b) => b.id === node.branchId)
  const [evidence, setEvidence] = useState(progress?.evidence ?? ''),
    [error, setError] = useState('')
  const guide = node.entryGuide,
    downstream = getDirectUnlockIds(node.id, nodes),
    unfinished = [...getAncestorIds([node.id], nodes)].filter((id) => !save.progress[id]?.unlocked)
  const pinned = save.destination?.kind === 'node' && save.destination.nodeId === node.id
  return (
    <Modal
      drawer
      title={node.name}
      onClose={onClose}
      kicker={
        <div className="drawer-kicker" style={accent(branch?.color ?? '#34d399')}>
          <i />
          {branch?.name}
          <span> / </span>T{node.tier} {tierNames[node.tier]}
        </div>
      }
    >
      <button
        className={'outline-button pin-button ' + (pinned ? 'selected' : '')}
        onClick={() =>
          pinned ? clearDestination() : pinDestination({ kind: 'node', nodeId: node.id })
        }
      >
        {pinned ? <PinOff size={14} /> : <Flag size={14} />}
        {pinned ? '取消目标' : '设为目标目的地'}
      </button>
      <section className="detail-section">
        <h3>能力定位与关系</h3>
        <p>{node.summary}</p>
        <h4>前置依赖</h4>
        {node.prerequisites.length ? (
          <JumpChips ids={node.prerequisites} progress={save.progress} onOpen={onOpen} />
        ) : (
          <small>入口节点，可直接开始。</small>
        )}
        <h4>点亮后解锁</h4>
        {downstream.length ? (
          <JumpChips ids={downstream} progress={save.progress} onOpen={onOpen} />
        ) : (
          <small>已到达此条路径的终点。</small>
        )}
      </section>
      <section className="detail-section">
        <h3>
          推进路径 {guide && <small>{progress?.steps?.filter(Boolean).length ?? 0} / 5</small>}
        </h3>
        {guide ? (
          <div className="checklist">
            {guide.steps.map((prompt, i) => (
              <label key={i}>
                <input
                  type="checkbox"
                  checked={progress?.steps?.[i] ?? false}
                  onChange={() => {
                    toggleStep(node.id, i)
                    setError('')
                  }}
                />
                <span>
                  <b>
                    P{i} · {stepNames[i]}
                  </b>
                  {prompt}
                </span>
              </label>
            ))}
          </div>
        ) : (
          <>
            <p>
              T{node.tier} · {tierDescriptions[node.tier]}
            </p>
            {unfinished.length > 0 && (
              <>
                <p>还有前置能力待点亮。有项目证据时，可以直接验证当前节点。</p>
                <JumpChips ids={unfinished} progress={save.progress} onOpen={onOpen} />
              </>
            )}
          </>
        )}
      </section>
      <section className="detail-section">
        <h3>
          <label htmlFor="proof">真实收获与证据</label>
        </h3>
        <p id="proof-hint">{guide?.proofCriteria ?? node.proofHint}</p>
        <textarea
          id="proof"
          aria-describedby={'proof-hint' + (error ? ' proof-error' : '')}
          aria-invalid={!!error}
          value={evidence}
          onChange={(e) => {
            setEvidence(e.target.value)
            setError('')
          }}
          placeholder="记录交付了什么、如何验证，或附上产物链接…"
          rows={4}
        />
        {error && (
          <p role="alert" className="error" id="proof-error">
            {error}
          </p>
        )}
        <div className="form-actions">
          <button className="primary" onClick={() => setError(unlockNode(node.id, evidence) ?? '')}>
            <Check size={15} />
            {progress?.unlocked ? '更新证据' : '保存证据并点亮节点'}
          </button>
          {progress?.unlocked ? (
            <button
              className="text-button"
              onClick={() => {
                undoNode(node.id)
                setError('')
              }}
            >
              撤销点亮
            </button>
          ) : (
            <button
              className="text-button"
              onClick={() => setError(saveEvidence(node.id, evidence) ?? '')}
            >
              <Save size={13} />
              保存草稿
            </button>
          )}
        </div>
      </section>
      {guide && (
        <section className="detail-section">
          <h3>精选参考资料</h3>
          {guide.resources.map((r) => (
            <a className="resource" key={r.url} href={r.url} target="_blank" rel="noreferrer">
              {r.title}
              <ArrowUpRight size={14} />
            </a>
          ))}
        </section>
      )}
      <Toast toast={toast} dismiss={dismissToast} />
    </Modal>
  )
}
