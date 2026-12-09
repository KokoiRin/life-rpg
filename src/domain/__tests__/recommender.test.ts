import { expect, it } from 'vitest'
import { createSeed, recommendNextActions, type QuestItem } from '..'
function world(energy: number, quests: Partial<QuestItem>[]) {
  const state = createSeed('2026-04-05T16:00:00.000Z')
  state.profile.energy = energy
  state.attributes = state.attributes.map((a) => ({ ...a, totalXp: 20 }))
  state.quests = quests.map((q, i) => ({
    ...state.quests[0],
    id: 'q' + i,
    kind: 'daily',
    energyCost: 5,
    ...q,
  }))
  return state
}
it('prioritizes restoration over other vitality and career quests at low energy', () => {
  const s = world(44, [
    { kind: 'main' },
    { domain: 'vitality', attributeId: 'fitness' },
    { domain: 'vitality', attributeId: 'recovery', energyCost: -10 },
  ])
  const list = recommendNextActions(s)
  expect(list.map((r) => r.questId)).toEqual(['q2', 'q1', 'q0'])
  expect(list[0]).toMatchObject({ tag: '优先回血', reason: expect.stringContaining('精力偏低') })
})
it('chooses a main quest from 70 energy and a daily task at moderate energy', () => {
  const s = world(70, [{}, { kind: 'main' }])
  expect(recommendNextActions(s)[0].questId).toBe('q1')
  s.profile.energy = 69
  expect(recommendNextActions(s)[0].questId).toBe('q0')
})
it('boosts a near-level attribute at exactly 65 percent', () => {
  const s = world(60, [{}, { attributeId: 'leverage' }])
  s.attributes[1].totalXp = 165
  expect(recommendNextActions(s)[0]).toMatchObject({ questId: 'q1', tag: '临门一脚' })
})
it('highlights a lagging capability and skips completed quests', () => {
  const s = world(55, [{ completed: true }, {}, { attributeId: 'leverage' }])
  s.attributes[1].totalXp = 5
  expect(recommendNextActions(s).map((r) => r.questId)).toEqual(['q2', 'q1'])
  expect(recommendNextActions(s)[0].tag).toBe('补齐短板')
})
it('keeps ties deterministic and supports a limit without mutating input', () => {
  const s = world(55, [{}, {}, {}]),
    snapshot = structuredClone(s)
  expect(recommendNextActions(s, { limit: 2 }).map((r) => r.questId)).toEqual(['q0', 'q1'])
  expect(recommendNextActions(s, { limit: 0 })).toEqual([])
  expect(s).toEqual(snapshot)
})
it('handles empty and all-completed boards', () => {
  expect(recommendNextActions(world(80, []))).toEqual([])
  expect(recommendNextActions(world(30, [{ completed: true }]))).toEqual([])
})
