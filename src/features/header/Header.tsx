import { Archive, ClipboardCopy, Waypoints } from 'lucide-react'
import type { computeSummary } from '../../domain'

export function Header({
  summary,
  onCopyBrief,
  onSettings,
}: {
  summary: ReturnType<typeof computeSummary>
  onCopyBrief: () => void
  onSettings: () => void
}) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand" aria-label="Life RPG · 客户端能力导航">
          <span className="brand-mark">
            <Waypoints size={20} />
          </span>
          <strong>Life RPG</strong>
          <span className="brand-divider">/</span>
          <span className="brand-title">客户端能力导航</span>
        </div>

        <div className="metrics">
          <div className="metric">
            <span>已入门</span>
            <b>
              {summary.touchedCount}
              <small> / {summary.nodeCount}</small>
            </b>
          </div>
          <div className="metric">
            <span>胜任 Lv.2+</span>
            <b>{summary.competentCount}</b>
          </div>
          <div className="metric">
            <span>能力笔记</span>
            <b>{summary.assetCount}</b>
          </div>
        </div>

        <div className="header-actions">
          <button
            className="outline-button brief-button"
            onClick={onCopyBrief}
            title="把你当前的能力水位和前 3 个缺口整理成 Markdown，直接发给 AI 教练"
          >
            <ClipboardCopy size={14} />
            复制 AI 简报
          </button>
          <button className="outline-button storage-button" onClick={onSettings}>
            <Archive size={14} />
            存档
          </button>
        </div>
      </div>
    </header>
  )
}
