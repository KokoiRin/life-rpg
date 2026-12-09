import { useState } from 'react'
import { useRpgStore } from '../../store/useRpgStore'
import type { QuestKind } from '../../domain'
export function QuestForm({ onDone }: { onDone: () => void }) {
  const attrs = useRpgStore((s) => s.save.attributes),
    createQuest = useRpgStore((s) => s.createQuest)
  const [error, setError] = useState('')
  return (
    <form
      className="quest-form"
      onSubmit={(e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        const kind = data.get('kind') as QuestKind
        if (
          createQuest({
            title: String(data.get('title')),
            attributeId: String(data.get('attribute')),
            kind,
            xpReward: Number(data.get('xp')),
            energyCost: Number(data.get('cost')),
          })
        )
          onDone()
        else setError('请检查任务名称及奖励数值。')
      }}
    >
      <label>
        任务名称
        <input name="title" autoFocus required maxLength={64} placeholder="想完成什么小事？" />
      </label>
      <div className="form-grid">
        <label>
          关联能力
          <select name="attribute">
            {attrs.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          任务类型
          <select name="kind">
            <option value="daily">日常</option>
            <option value="main">主线</option>
          </select>
        </label>
        <label>
          经验奖励
          <input required type="number" name="xp" min="1" max="200" defaultValue="25" />
        </label>
        <label>
          精力消耗
          <input required type="number" name="cost" min="-100" max="100" defaultValue="5" />
        </label>
      </div>
      <p className="hint">精力消耗填负数可恢复精力。</p>
      {error && <p role="alert">{error}</p>}
      <div className="form-actions">
        <button className="primary">创建任务</button>
        <button type="button" className="quiet-button" onClick={onDone}>
          取消
        </button>
      </div>
    </form>
  )
}
