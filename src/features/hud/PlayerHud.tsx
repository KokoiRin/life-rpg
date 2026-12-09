import { useState } from 'react'
import { MountainSnow, Pencil, Zap, Activity, ChevronRight, CalendarDays } from 'lucide-react'
import { useRpgStore } from '../../store/useRpgStore'
import { energyStatus, playerProgress } from '../../domain'
import { ProgressBar } from '../../components/ProgressBar'
export function PlayerHud({ onCheckIn }: { onCheckIn: () => void }) {
  const profile = useRpgStore((s) => s.save.profile),
    attrs = useRpgStore((s) => s.save.attributes),
    update = useRpgStore((s) => s.updateProfile)
  const [editing, setEditing] = useState(false),
    [name, setName] = useState(''),
    [title, setTitle] = useState('')
  const p = playerProgress(attrs),
    status = energyStatus(profile.energy)
  const date = new Intl.DateTimeFormat('zh-CN', {
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  }).format(new Date())
  return (
    <section id="overview" aria-labelledby="overview-title">
      <div className="page-heading">
        <h1 id="overview-title">成长总览</h1>
        <span>
          <CalendarDays size={14} />
          {date}
        </span>
      </div>
      <div className="player panel">
        <div className="identity">
          <div className="avatar">
            <MountainSnow size={34} strokeWidth={1.45} />
          </div>
          {editing ? (
            <form
              className="profile-form"
              onSubmit={(e) => {
                e.preventDefault()
                if (update(name, title)) setEditing(false)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setEditing(false)
              }}
            >
              <input
                aria-label="角色名称"
                maxLength={24}
                required
                pattern=".*\S.*"
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <input
                aria-label="角色称号"
                maxLength={40}
                required
                pattern=".*\S.*"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <div>
                <button className="text-button">保存</button>{' '}
                <button type="button" onClick={() => setEditing(false)}>
                  取消
                </button>
              </div>
            </form>
          ) : (
            <button
              className="profile-button"
              aria-label="编辑角色名称和称号"
              onClick={() => {
                setName(profile.name)
                setTitle(profile.title)
                setEditing(true)
              }}
            >
              <span className="name-button">
                {profile.name}
                <Pencil size={13} />
              </span>
              <span className="player-title">{profile.title}</span>
            </button>
          )}
        </div>
        <div className="player-stat">
          <span className="stat-label">角色等级</span>
          <strong className="mono">Lv. {String(p.level).padStart(2, '0')}</strong>
        </div>
        <div className="player-stat">
          <span className="stat-label">累计经验</span>
          <strong className="mono">
            {p.totalXp.toLocaleString()} <small>XP</small>
          </strong>
        </div>
        <div className={'energy-box ' + status.id}>
          <div className="energy-line">
            <span>
              <Zap size={14} />
              当前精力
            </span>
            <b className="mono">
              {profile.energy}
              <small> / 100</small>
            </b>
          </div>
          <ProgressBar value={profile.energy} label="当前精力" />
          <span className="status-dot">{status.label}</span>
        </div>
        <button className="quiet-button checkin-button" onClick={onCheckIn}>
          <Activity size={15} />
          今日状态快检
          <ChevronRight size={13} />
        </button>
      </div>
    </section>
  )
}
