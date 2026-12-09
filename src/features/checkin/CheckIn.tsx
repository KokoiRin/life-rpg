import { useState } from 'react'
import { Sun, CloudSun, Moon } from 'lucide-react'
import { presets, type PresetId } from '../../domain'
import { Modal } from '../../components/Modal'
import { useRpgStore } from '../../store/useRpgStore'
const icons = [Sun, CloudSun, Moon]
export function CheckIn({ onClose }: { onClose: () => void }) {
  const checkIn = useRpgStore((s) => s.checkIn)
  const [preset, setPreset] = useState<PresetId | null>(null),
    [note, setNote] = useState('')
  return (
    <Modal onClose={onClose} title="今日状态快检">
      <p className="dialog-intro">花 10 秒，记录此刻的精力。</p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (preset) {
            checkIn(preset, note)
            onClose()
          }
        }}
      >
        <fieldset className="preset-list">
          <legend className="sr-only">当前精力</legend>
          {presets.map((p, i) => {
            const Icon = icons[i]
            return (
              <label key={p.id}>
                <input
                  type="radio"
                  name="preset"
                  required
                  value={p.id}
                  checked={preset === p.id}
                  onChange={() => setPreset(p.id)}
                />
                <Icon size={22} />
                <b>{p.title}</b>
                <small>{p.energy} 精力</small>
              </label>
            )
          })}
        </fieldset>
        <label>
          状态备注 <small>（选填）</small>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={160}
            placeholder="有什么想记下来的？"
          />
        </label>
        <button className="primary modal-submit" disabled={!preset}>
          记录状态
        </button>
      </form>
    </Modal>
  )
}
