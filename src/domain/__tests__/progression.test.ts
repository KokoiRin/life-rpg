import { describe, expect, it } from 'vitest'
import { createSeed, playerProgress, progression, toggleQuest } from '..'
const at = '2026-05-01T12:00:00.000Z'
describe('total XP progression', () => {
  it.each([
    [0, 1, 0],
    [1, 1, 1],
    [65, 1, 65],
    [99, 1, 99],
    [100, 2, 0],
    [199, 2, 99],
    [200, 3, 0],
    [374.9, 4, 74],
    [-4, 1, 0],
    [NaN, 1, 0],
    [Infinity, 1, 0],
  ])('%s XP yields level %s and %s XP within the level', (input, level, xp) => {
    expect(progression(input)).toEqual({ level, xp, percent: xp, required: 100 })
  })
  it('derives overall level from summed attribute XP, including an empty player', () => {
    const { attributes } = createSeed(at)
    const total = attributes.reduce((acc, a) => acc + a.totalXp, 0)
    expect(playerProgress(attributes)).toEqual({ totalXp: total, ...progression(total) })
    expect(playerProgress([])).toMatchObject({ level: 1, totalXp: 0 })
  })
  it('reverses a multi-level award without changing the input', () => {
    const before = createSeed(at)
    before.quests[0].xpReward = 200
    const snapshot = structuredClone(before)
    const after = toggleQuest(before, 'practice', at)
    expect(progression(after.attributes[0].totalXp).level).toBe(
      progression(before.attributes[0].totalXp).level + 2,
    )
    expect(after.activity[0]).toMatchObject({ type: 'level-up', xpDelta: 0 })
    expect(toggleQuest(after, 'practice', at)).toEqual(before)
    expect(before).toEqual(snapshot)
  })
})
