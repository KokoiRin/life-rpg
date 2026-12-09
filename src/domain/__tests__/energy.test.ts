import { expect, it } from 'vitest'
import { clampEnergy, energyStatus, presets, checkIn, createSeed, toggleQuest } from '..'
const at = '2026-02-03T10:30:00.000Z'
it.each([
  [-1, 0],
  [0, 0],
  [46.6, 47],
  [100, 100],
  [150, 100],
  [NaN, 0],
])('clamps %s to %s', (n, want) => expect(clampEnergy(n)).toBe(want))
it.each([
  [0, 'low'],
  [44, 'low'],
  [45, 'steady'],
  [74, 'steady'],
  [75, 'flow'],
  [100, 'flow'],
] as const)('classifies energy %i as %s', (energy, status) =>
  expect(energyStatus(energy).id).toBe(status),
)
it.each(presets)('records absolute energy, actual delta and optional note for $title', (preset) => {
  const before = createSeed(at),
    after = checkIn(before, preset.id, '  今天有空  ', 'checkin:1', at)
  expect(after.profile.energy).toBe(preset.energy)
  expect(after.activity[0]).toMatchObject({
    type: 'checkin',
    energy: preset.energy,
    energyDelta: preset.energy - before.profile.energy,
    note: '今天有空',
    xpDelta: 0,
    at,
  })
  expect(after.attributes).toEqual(before.attributes)
})
it('caps recovery at 100 and only credits the energy actually restored', () => {
  const before = createSeed(at),
    after = toggleQuest(before, 'wind-down', at)
  expect(after.profile.energy).toBe(100)
  expect(after.activity.find((e) => e.id === 'quest:wind-down')?.energyDelta).toBe(
    100 - before.profile.energy,
  )
  expect(toggleQuest(after, 'wind-down', at)).toEqual(before)
})
it('respects a later check-in and later capped spend when undoing an earlier quest', () => {
  const before = createSeed(at)
  before.quests[0].energyCost = 100
  const spent = toggleQuest(before, 'practice', at)
  expect(spent.profile.energy).toBe(0)
  const log = checkIn(spent, 'tired', '', 'checkin:2', at)
  const alsoSpent = toggleQuest(log, 'portfolio', at)
  const undone = toggleQuest(alsoSpent, 'practice', at)
  expect(undone).toEqual(
    toggleQuest(checkIn(before, 'tired', '', 'checkin:2', at), 'portfolio', at),
  )
})
