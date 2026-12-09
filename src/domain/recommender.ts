import { progression } from './progression'
import type { Recommendation, SaveData } from './types'

export function recommendNextActions(
  state: SaveData,
  options: { limit?: number } = {},
): Recommendation[] {
  const {
    attributes,
    quests,
    profile: { energy },
  } = state
  const lowest = (domain: string) =>
    Math.min(...attributes.filter((a) => a.domain === domain).map((a) => a.totalXp))
  return quests
    .flatMap((quest) => {
      const attr = attributes.find((a) => a.id === quest.attributeId)
      if (!attr || quest.completed) return []
      const recovering = energy < 45 && (quest.domain === 'vitality' || quest.energyCost < 0)
      const restoring = recovering && quest.energyCost < 0
      const near = progression(attr.totalXp).percent >= 65
      const behind = attr.totalXp === lowest(attr.domain)
      const main = energy >= 70 && quest.kind === 'main'
      const light = energy < 70 && quest.kind === 'daily'
      const score =
        Number(recovering) * 1000 +
        Number(restoring) * 500 +
        Number(main) * 100 +
        Number(near) * 40 +
        Number(behind) * 18 +
        Number(light) * 35 -
        quest.energyCost / 20
      const [tag, reason] = recovering
        ? ['优先回血', '当前精力偏低，先照顾身体，再回到职业主线。']
        : near
          ? ['临门一脚', attr.name + '接近升级，再向前迈一小步。']
          : main
            ? ['主线突破', '今天的精力充足，适合把时间留给职业与成长主线。']
            : behind
              ? ['补齐短板', attr.name + '还有提升空间，从这个小任务开始。']
              : ['稳步推进', '配合当下的精力，完成一件力所能及的小事。']
      return [{ score, recommendation: { questId: quest.id, headline: quest.title, reason, tag } }]
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, options.limit)
    .map((r) => r.recommendation)
}
