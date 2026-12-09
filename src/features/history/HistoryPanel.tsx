import { History, Check, Flag, ChevronsUp, Activity } from 'lucide-react'
import { useRpgStore } from '../../store/useRpgStore'
const types = {
  quest: [Check, '完成任务'],
  milestone: [Flag, '达成里程碑'],
  'level-up': [ChevronsUp, '能力升级'],
  checkin: [Activity, '状态快检'],
} as const
const time = new Intl.DateTimeFormat('zh-CN', {
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})
export function HistoryPanel() {
  const events = useRpgStore((s) => s.save.activity)
  return (
    <section id="history" className="panel" aria-labelledby="history-title">
      <div className="section-head">
        <h2 id="history-title">
          <History />
          成长轨迹
        </h2>
      </div>
      <ol className="history-list">
        {events.map((e) => {
          const [Icon, label] = types[e.type]
          return (
            <li key={e.id}>
              <span className={'event-icon ' + e.type}>
                <Icon size={15} />
              </span>
              <div>
                <strong>{e.title}</strong>
                <p>
                  {label}
                  {e.xpDelta > 0 && ' · +' + e.xpDelta + ' XP'}
                  {e.energyDelta !== 0 &&
                    ' · 精力 ' + (e.energyDelta > 0 ? '+' : '') + e.energyDelta}
                </p>
                {e.type === 'checkin' && e.note && <p>{e.note}</p>}
              </div>
              <time dateTime={e.at}>{time.format(new Date(e.at))}</time>
            </li>
          )
        })}
      </ol>
      {!events.length && <p className="empty">第一次打卡后，成长记录会出现在这里。</p>}
    </section>
  )
}
