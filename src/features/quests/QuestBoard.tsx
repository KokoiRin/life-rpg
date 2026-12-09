import { useState } from 'react'
import { ListChecks, Plus, Check, Trash2, Flag, Repeat2 } from 'lucide-react'
import { useRpgStore } from '../../store/useRpgStore'
import type { LifeDomain, QuestKind } from '../../domain'
import { QuestImpact } from '../../components/QuestImpact'
import { QuestForm } from './QuestForm'
export function QuestBoard() {
  const quests = useRpgStore((s) => s.save.quests),
    toggle = useRpgStore((s) => s.toggleQuest),
    remove = useRpgStore((s) => s.deleteQuest)
  const [domain, setDomain] = useState<'all' | LifeDomain>('all'),
    [kind, setKind] = useState<'all' | QuestKind>('all'),
    [adding, setAdding] = useState(false)
  const filtered = quests.filter(
    (q) => (domain === 'all' || q.domain === domain) && (kind === 'all' || q.kind === kind),
  )
  return (
    <section id="quests" className="panel quest-board" aria-labelledby="quest-title">
      <div className="section-head">
        <h2 id="quest-title">
          <ListChecks />
          任务板
        </h2>
        <button className="add-button" aria-expanded={adding} onClick={() => setAdding(!adding)}>
          <Plus size={14} />
          新增任务
        </button>
      </div>
      {adding && (
        <QuestForm
          onDone={() => {
            setAdding(false)
            setKind('all')
            setDomain('all')
          }}
        />
      )}
      <div className="filters">
        <div className="segments" role="group" aria-label="任务领域">
          {(
            [
              ['all', '全部'],
              ['career', '职业'],
              ['vitality', '身体精力'],
            ] as const
          ).map(([v, t]) => (
            <button key={v} aria-pressed={domain === v} onClick={() => setDomain(v)}>
              {t}
            </button>
          ))}
        </div>
        <div className="kind-filter" role="group" aria-label="任务类型">
          {(
            [
              ['all', '全部'],
              ['main', '主线'],
              ['daily', '日常'],
            ] as const
          ).map(([v, t]) => (
            <button key={v} aria-pressed={kind === v} onClick={() => setKind(v)}>
              {t}
            </button>
          ))}
        </div>
      </div>
      <ul className="quest-list">
        {filtered.map((q) => (
          <li key={q.id} className={q.completed ? 'done' : ''}>
            <button
              className="quest-toggle"
              aria-pressed={q.completed}
              onClick={() => toggle(q.id)}
            >
              <span className={'checkbox ' + (q.completed ? 'checked' : '')}>
                {q.completed && <Check size={12} />}
              </span>
              <span className="quest-body">
                <strong>{q.title}</strong>
                <span className="quest-meta">
                  <span className={'domain-tag ' + q.domain}>
                    {q.domain === 'career' ? '职业' : '身体精力'}
                  </span>
                  <span>
                    {q.kind === 'main' ? <Flag size={11} /> : <Repeat2 size={11} />}
                    {q.kind === 'main' ? '主线' : '日常'}
                  </span>
                  <QuestImpact xp={q.xpReward} cost={q.energyCost} />
                </span>
              </span>
            </button>
            {q.custom && (
              <button
                className="icon-button"
                aria-label={'删除任务 ' + q.title}
                onClick={() => remove(q.id)}
              >
                <Trash2 size={14} />
              </button>
            )}
          </li>
        ))}
      </ul>
      {!filtered.length && <p className="empty">这个分类还没有任务。</p>}
    </section>
  )
}
