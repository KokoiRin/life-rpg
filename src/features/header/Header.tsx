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
        <div className="brand" aria-label="Life RPG · 客户端修业技能树">
          <span className="brand-mark">
            <Waypoints size={24} />
          </span>
          <strong>Life RPG</strong>
          <span className="brand-divider">/</span>
          <span className="brand-title">客户端修业技能树</span>
        </div>
        <div className="metrics">
          {[
            ['T1 入口', summary.unlockedEntries, summary.entryCount],
            ['P0–P4 步骤', summary.completedSteps, summary.stepCount],
            ['已点亮节点', summary.unlockedNodes, summary.nodeCount],
          ].map(([label, value, total]) => (
            <div className="metric" key={label}>
              <span>{label}</span>
              <b>
                {value}
                <small> / {total}</small>
              </b>
            </div>
          ))}
        </div>
        <button className="outline-button storage-button" onClick={onSettings}>
          <Archive size={15} />
          存档管理
        </button>
      </div>
    </header>
  )
}
