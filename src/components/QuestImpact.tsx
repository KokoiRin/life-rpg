import { Sparkles, Zap } from 'lucide-react'
export function QuestImpact({ xp, cost }: { xp: number; cost: number }) {
  return (
    <span className="impact">
      <span className="reward">
        <Sparkles size={12} />+{xp} XP
      </span>
      <span className={cost < 0 ? 'restore' : 'cost'}>
        <Zap size={12} />
        {cost < 0 ? '+' : '−'}
        {Math.abs(cost)} 精力
      </span>
    </span>
  )
}
