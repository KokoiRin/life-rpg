import { useState } from 'react'
import { Download, Upload, RotateCcw } from 'lucide-react'
import { Toast } from '../../components/Toast'
import { Modal } from '../../components/Modal'
import { useSkillTreeStore } from '../../store/useSkillTreeStore'
export function SaveSettings({ onClose }: { onClose: () => void }) {
  const { exportJson, importJson, reset, toast, dismissToast } = useSkillTreeStore()
  const [confirmReset, setReset] = useState(false),
    [error, setError] = useState('')
  function download() {
    const url = URL.createObjectURL(new Blob([exportJson()], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'life-rpg-v03.json'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return (
    <Modal onClose={onClose} title="存档管理">
      <p className="dialog-intro">进度自动保存在此浏览器。导出的 JSON 可用于备份或换设备继续。</p>
      <button className="setting-row" onClick={download}>
        <Download size={17} />
        导出 JSON 存档
      </button>
      <label className="setting-row import-row">
        <Upload size={17} />
        导入 JSON 并替换当前进度
        <input
          type="file"
          accept=".json,application/json"
          onChange={async (e) => {
            const file = e.target.files?.[0]
            e.target.value = ''
            if (!file) return
            try {
              const message = importJson(await file.text())
              if (message) setError(message)
              else onClose()
            } catch {
              setError('无法读取所选文件。')
            }
          }}
        />
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {confirmReset ? (
        <div className="reset-confirm">
          <p>重置会清除本机的步骤、证据和目标。</p>
          <div className="form-actions">
            <button
              className="quiet-button"
              onClick={() => {
                reset()
                onClose()
              }}
            >
              确认重置
            </button>
            <button className="text-button" onClick={() => setReset(false)}>
              取消
            </button>
          </div>
        </div>
      ) : (
        <button className="setting-row reset" onClick={() => setReset(true)}>
          <RotateCcw size={16} />
          重置进度
        </button>
      )}
      <Toast toast={toast} dismiss={dismissToast} />
    </Modal>
  )
}
