import { useState } from 'react'
import {
  Hexagon,
  Code2,
  MessageSquare,
  Trophy,
  Moon,
  Footprints,
  Crosshair,
  ChevronRight,
  Check,
  Flag,
} from 'lucide-react'
import { MILESTONE_XP, progression } from '../../domain'
import { RadarChart } from '../../components/RadarChart'
import { ProgressBar } from '../../components/ProgressBar'
import { useRpgStore } from '../../store/useRpgStore'
const icons = [Code2, MessageSquare, Trophy, Moon, Footprints, Crosshair]
export function SkillsPanel() {
  const attributes = useRpgStore((s) => s.save.attributes),
    toggle = useRpgStore((s) => s.toggleMilestone)
  const [focus, setFocus] = useState<string | null>(null)
  const attr = attributes.find((a) => a.id === focus)
  return (
    <section id="skills" className="panel" aria-labelledby="skill-title">
      <div className="section-head">
        <h2 id="skill-title">
          <Hexagon />
          能力图谱
        </h2>
        <span className="legend">
          <i />
          职业
          <i />
          身体精力
        </span>
      </div>
      <div className="chart-space">
        <RadarChart attributes={attributes} focus={focus} onFocus={setFocus} />
      </div>
      {attr && (
        <div className={'ladder ' + attr.domain}>
          <div className="ladder-head">
            <h3>
              <Flag size={15} />
              {attr.name} · 里程碑
            </h3>
            <button className="text-button" onClick={() => setFocus(null)}>
              收起
            </button>
          </div>
          <p>
            {attr.description} · 每项 +{MILESTONE_XP} XP
          </p>
          {attr.milestones.map((m) => (
            <button
              key={m.id}
              className="step"
              aria-pressed={m.completed}
              onClick={() => toggle(m.id)}
            >
              <span className={'checkbox ' + (m.completed ? 'checked' : '')}>
                {m.completed && <Check size={12} />}
              </span>
              <span>
                <b>
                  <small>Lv.{m.targetLevel}</small> {m.title}
                </b>
                <span>{m.criteria}</span>
              </span>
            </button>
          ))}
        </div>
      )}
      <div className="attr-grid">
        {attributes.map((a, i) => {
          const p = progression(a.totalXp),
            Icon = icons[i] ?? Hexagon
          return (
            <button
              className={'attr ' + a.domain}
              key={a.id}
              aria-expanded={focus === a.id}
              onClick={() => setFocus(focus === a.id ? null : a.id)}
            >
              <span className="attr-top">
                <Icon size={14} />
                <b>{a.name}</b>
                <ChevronRight className="attr-arrow" size={12} />
              </span>
              <span className="attr-numbers">
                <strong>Lv.{p.level}</strong>
                <small>
                  {p.xp}/{p.required} XP
                </small>
              </span>
              <ProgressBar value={p.percent} label={a.name + '经验进度'} />
            </button>
          )
        })}
      </div>
    </section>
  )
}
