import { Archive, Waypoints } from 'lucide-react'
import type { computeProgressSummary } from '../../domain'

export function Header({
  summary,
  onSettings,
}: {
  summary: ReturnType<typeof computeProgressSummary>
  onSettings: () => void
}) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand" aria-label="Life RPG · 客户端成长地图">
          <span className="brand-mark">
            <Waypoints size={20} />
          </span>
          <strong>Life RPG</strong>
          <span className="brand-divider">/</span>
          <span className="brand-title">客户端成长地图</span>
        </div>

        <div className="metrics">
          <div className="metric">
            <span>在练</span>
            <b>{summary.learningCount}</b>
          </div>
          <div className="metric">
            <span>已掌握</span>
            <b>
              {summary.masteredCount}
              <small> / {summary.nodeCount}</small>
            </b>
          </div>
        </div>

        <button className="outline-button storage-button" onClick={onSettings}>
          <Archive size={14} />
          存档
        </button>
      </div>
    </header>
  )
}
