import { useState } from 'react'
import { Compass, Check, Shuffle, Flag, Coffee } from 'lucide-react'
import { recommendNextActions } from '../../domain'
import { useRpgStore } from '../../store/useRpgStore'
import { QuestImpact } from '../../components/QuestImpact'
export function RecommendationPanel() {
  const save = useRpgStore((s) => s.save),
    toggle = useRpgStore((s) => s.toggleQuest)
  const [chosen, setChosen] = useState<{ save: typeof save; id: string } | null>(null)
  const ranked = recommendNextActions(save)
  const index =
    chosen?.save === save
      ? Math.max(
          0,
          ranked.findIndex((r) => r.questId === chosen.id),
        )
      : 0
  const rec = ranked[index],
    quest = save.quests.find((q) => q.id === rec?.questId)
  return (
    <section className="spotlight" aria-labelledby="recommend-title">
      <div className="spotlight-content">
        <div className="spotlight-label">
          <Compass size={16} />
          系统建议 <span> / </span> 下一步行动
        </div>
        {rec && quest ? (
          <>
            <div className="hero-title">
              <h2 id="recommend-title">{rec.headline}</h2>
              <span className="rationale">
                <Flag size={11} />
                {rec.tag}
              </span>
            </div>
            <p>{rec.reason}</p>
            <QuestImpact xp={quest.xpReward} cost={quest.energyCost} />
            <div className="hero-actions">
              <button className="primary" onClick={() => toggle(quest.id)}>
                <Check size={16} />
                立即完成
              </button>
              <button
                className="cycle"
                disabled={ranked.length < 2}
                onClick={() => setChosen({ save, id: ranked[(index + 1) % ranked.length].questId })}
              >
                <Shuffle size={14} />
                换一条建议
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 id="recommend-title">今天的任务都完成了</h2>
            <p>给自己留一段休息时间。</p>
            <a className="quiet-button" href="#quests">
              <Coffee size={15} />
              查看任务板
            </a>
          </>
        )}
      </div>
    </section>
  )
}
