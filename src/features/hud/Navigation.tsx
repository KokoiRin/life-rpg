import { useEffect, useState } from 'react'
import { Orbit, LayoutDashboard, Hexagon, ListChecks, History, Database } from 'lucide-react'
const links = [
  { id: 'overview', label: '总览', icon: LayoutDashboard },
  { id: 'skills', label: '能力图谱', icon: Hexagon },
  { id: 'quests', label: '任务板', icon: ListChecks },
  { id: 'history', label: '成长轨迹', icon: History },
]
export function Navigation({ onSettings }: { onSettings: () => void }) {
  const [active, setActive] = useState(location.hash.slice(1) || 'overview')
  useEffect(() => {
    const update = () => setActive(location.hash.slice(1) || 'overview')
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  return (
    <header className="topbar">
      <div className="nav-inner">
        <a className="brand" href="#overview">
          <span className="brand-mark">
            <Orbit size={22} />
          </span>
          Life RPG
        </a>
        <nav aria-label="主导航">
          {links.map(({ id, label, icon: Icon }) => (
            <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}>
              <Icon size={15} />
              {label}
            </a>
          ))}
        </nav>
        <button onClick={onSettings} className="save-button">
          <Database size={15} />
          存档管理
        </button>
      </div>
    </header>
  )
}
