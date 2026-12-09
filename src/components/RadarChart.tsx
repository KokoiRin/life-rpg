import { useId } from 'react'
import { progression, type AttributeStat } from '../domain'
const cx = 214,
  cy = 127,
  r = 88
function point(index: number, count: number, length: number) {
  const angle = (index * 2 * Math.PI) / count - Math.PI / 2
  return { x: cx + Math.cos(angle) * length, y: cy + Math.sin(angle) * length }
}
export function RadarChart({
  attributes,
  focus,
  onFocus,
}: {
  attributes: AttributeStat[]
  focus: string | null
  onFocus: (id: string) => void
}) {
  const fill = useId()
  const n = attributes.length
  const values = attributes.map((a) => {
    const p = progression(a.totalXp)
    return p.level + p.percent / 100
  })
  const scale = Math.max(5, ...values.map(Math.ceil))
  const points = (length: (i: number) => number) =>
    attributes
      .map((_, i) => {
        const p = point(i, n, length(i))
        return p.x + ',' + p.y
      })
      .join(' ')
  return (
    <svg
      className="radar"
      viewBox="0 0 428 254"
      aria-label="六维能力雷达，选择坐标轴查看里程碑"
      role="group"
    >
      <defs>
        <linearGradient id={fill} x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox">
          <stop stopColor="#aa9eff" stopOpacity=".48" />
          <stop offset="1" stopColor="#6673e8" stopOpacity=".18" />
        </linearGradient>
      </defs>
      <g aria-hidden="true">
        {[1, 2, 3, 4, 5].map((i) => (
          <polygon
            key={i}
            points={points(() => (r * i) / 5)}
            fill={i === 5 ? 'none' : '#8999cc05'}
            stroke="#354258"
            strokeWidth=".9"
          />
        ))}
        {attributes.map((a, i) => {
          const p = point(i, n, r)
          return (
            <line
              key={a.id}
              x1={cx}
              y1={cy}
              x2={p.x}
              y2={p.y}
              stroke="#394459"
              strokeDasharray="3 3"
            />
          )
        })}
        <polygon
          points={points((i) => (r * values[i]) / scale)}
          fill={'url(#' + fill + ')'}
          stroke="#a69aff"
          strokeWidth="1.8"
        />
      </g>
      {attributes.map((a, i) => {
        const p = point(i, n, (r * values[i]) / scale),
          l = point(i, n, r + 17)
        const anchor = Math.abs(l.x - cx) < 1 ? 'middle' : l.x > cx ? 'start' : 'end'
        const tint = a.domain === 'career' ? '#b8b3ff' : '#84d8be'
        return (
          <g
            key={a.id}
            className="radar-axis"
            role="button"
            tabIndex={0}
            aria-label={a.name + '，查看里程碑'}
            aria-pressed={focus === a.id}
            onClick={() => onFocus(a.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onFocus(a.id)
              }
            }}
          >
            <line x1={cx} y1={cy} x2={l.x} y2={l.y} stroke="transparent" strokeWidth="18" />
            <circle cx={p.x} cy={p.y} r="8" fill={tint} opacity=".12" />
            <circle cx={p.x} cy={p.y} r={focus === a.id ? 4.8 : 3.5} fill={tint} stroke="#211d3d" />
            <rect
              x={anchor === 'start' ? l.x - 6 : anchor === 'end' ? l.x - 80 : l.x - 40}
              y={l.y - 13}
              width="86"
              height="26"
              rx="4"
              fill="transparent"
            />
            <text x={l.x} y={l.y + 4} textAnchor={anchor} fill={tint}>
              {a.name}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
