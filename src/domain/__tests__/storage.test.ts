import { expect, it } from 'vitest'
import {
  checkIn,
  createSeed,
  exportSave,
  importSave,
  toggleQuest,
  toggleMilestone,
  validateSave,
  type SaveData,
} from '..'
const at = '2026-03-02T16:00:00.000Z'
const sample = () =>
  toggleMilestone(
    toggleQuest(checkIn(createSeed(at), 'tired', '', 'checkin:x', at), 'practice', at),
    'focus-1',
    at,
  )
it('round-trips check-ins, completion timestamps, level-ups and milestones', () => {
  const state = sample()
  expect(importSave(exportSave(state))).toEqual({ ok: true, data: state })
})
it.each(['', '{', 'null', '[]', '{"schemaVersion":1}', '{"schemaVersion":999}'])(
  'rejects invalid or unsupported JSON %j',
  (json) => {
    expect(importSave(json).ok).toBe(false)
  },
)
const cases: [string, (s: SaveData) => void][] = [
  [
    'blank profile',
    (s) => {
      s.profile.name = ' '
    },
  ],
  [
    'out-of-range energy',
    (s) => {
      s.profile.energy = 101
    },
  ],
  [
    'invalid energy ledger',
    (s) => {
      s.profile.energy = 99
    },
  ],
  [
    'negative XP',
    (s) => {
      s.attributes[0].totalXp = -1
    },
  ],
  [
    'unfunded reward',
    (s) => {
      s.attributes[0].totalXp = 0
    },
  ],
  [
    'fractional XP',
    (s) => {
      s.quests[0].xpReward = 1.5
    },
  ],
  [
    'unknown attribute',
    (s) => {
      s.quests[0].attributeId = 'missing'
    },
  ],
  [
    'domain mismatch',
    (s) => {
      s.quests[0].domain = 'vitality'
    },
  ],
  [
    'duplicate quest',
    (s) => {
      s.quests.push(s.quests[0])
    },
  ],
  [
    'missing dimension',
    (s) => {
      s.attributes.pop()
    },
  ],
  [
    'duplicate milestone',
    (s) => {
      s.attributes[1].milestones[0].id = s.attributes[0].milestones[0].id
    },
  ],
  [
    'invalid ladder',
    (s) => {
      s.attributes[0].milestones.reverse()
    },
  ],
  [
    'invalid timestamp',
    (s) => {
      s.quests[0].createdAt = 'yesterday'
    },
  ],
  [
    'missing quest receipt',
    (s) => {
      s.activity = s.activity.filter((e) => e.id !== 'quest:practice')
    },
  ],
  [
    'wrong milestone completion',
    (s) => {
      s.attributes[0].milestones[0].completed = true
    },
  ],
  [
    'tampered level up',
    (s) => {
      s.activity = s.activity.filter((e) => e.type !== 'level-up')
    },
  ],
  [
    'incorrect energy delta',
    (s) => {
      s.activity[0].energyDelta = 80
    },
  ],
  [
    'duplicate activity',
    (s) => {
      s.activity.push(s.activity[0])
    },
  ],
]
it.each(cases)('rejects %s', (_, corrupt) => {
  const state = sample()
  corrupt(state)
  expect(validateSave(state).ok).toBe(false)
})
