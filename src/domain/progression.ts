import type { AttributeStat } from './types'

export const XP_PER_LEVEL = 100
export const MILESTONE_XP = 35
export function progression(totalXp: number) {
  const total = Number.isFinite(totalXp) ? Math.max(0, Math.floor(totalXp)) : 0
  const xp = total % XP_PER_LEVEL
  return {
    level: Math.floor(total / XP_PER_LEVEL) + 1,
    xp,
    required: XP_PER_LEVEL,
    percent: (xp / XP_PER_LEVEL) * 100,
  }
}

export function playerProgress(attributes: AttributeStat[]) {
  const totalXp = attributes.reduce((sum, stat) => sum + stat.totalXp, 0)
  return { totalXp, ...progression(totalXp) }
}
