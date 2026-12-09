import { expect, it } from 'vitest'
import { createJSONStorage } from 'zustand/middleware'
import { createRpgStore } from './useRpgStore'
import { createSeed, validateSave, type QuestDraft, type SaveData } from '../domain'
const now = () => '2026-06-11T09:00:00.000Z'
const key = 'life-rpg-storage-v1'
function setup(initial?: string) {
  const memory = new Map<string, string>()
  if (initial) memory.set(key, initial)
  const storage = createJSONStorage<{ save: SaveData }>(() => ({
    getItem: (k) => memory.get(k) ?? null,
    setItem: (k, v) => {
      memory.set(k, v)
    },
    removeItem: (k) => {
      memory.delete(k)
    },
  }))
  let i = 0
  const open = () => createRpgStore(storage, now, () => String(++i))
  const store = open()
  return { get: store.getState, open, memory }
}
const draft: QuestDraft = {
  title: '午后散步',
  kind: 'daily',
  attributeId: 'fitness',
  xpReward: 30,
  energyCost: -15,
}
it('awards quest XP, logs and toasts a level-up, and restores the entire save on undo', () => {
  const { get } = setup(),
    before = get().save
  get().toggleQuest('practice')
  const after = get().save
  expect(after.attributes[0].totalXp).toBe(before.attributes[0].totalXp + 40)
  expect(after.quests[0]).toMatchObject({ completed: true, completedAt: now() })
  expect(after.activity.slice(0, 2).map((e) => e.type)).toEqual(['level-up', 'quest'])
  expect(get().toast?.message).toContain('Lv.3')
  get().toggleQuest('practice')
  expect(get().save).toEqual(before)
})
it('handles milestone undo out of order and rebuilds the remaining level-up event', () => {
  const { get } = setup(),
    before = get().save
  get().toggleQuest('practice')
  get().toggleMilestone('core-skill-1')
  get().toggleQuest('practice')
  expect(get().save.attributes[0].totalXp).toBe(before.attributes[0].totalXp + 35)
  expect(get().save.activity[0]).toMatchObject({
    type: 'level-up',
    sourceId: 'milestone:core-skill-1',
  })
  expect(validateSave(get().save).ok).toBe(true)
  get().toggleMilestone('core-skill-1')
  expect(get().save).toEqual(before)
})
it('preserves later absolute check-ins when deleting a completed custom quest', () => {
  const { get } = setup(),
    before = get().save
  expect(get().createQuest(draft)).toBe(true)
  const q = get().save.quests[0]
  expect(q).toMatchObject({ custom: true, domain: 'vitality' })
  get().toggleQuest(q.id)
  get().checkIn('tired', '  睡得晚  ')
  get().deleteQuest(q.id)
  const end = get().save
  expect(end.quests).toEqual(before.quests)
  expect(end.attributes).toEqual(before.attributes)
  expect(end.profile.energy).toBe(30)
  expect(end.activity[0]).toMatchObject({
    type: 'checkin',
    note: '睡得晚',
    energyDelta: 30 - before.profile.energy,
  })
  expect(validateSave(end).ok).toBe(true)
})
it('ignores missing IDs, protects starter quests and rejects invalid drafts', () => {
  const { get } = setup(),
    before = get().save
  get().toggleQuest('missing')
  get().toggleMilestone('missing')
  get().deleteQuest('practice')
  for (const change of [
    { attributeId: 'unknown' },
    { title: ' ' },
    { energyCost: -101 },
    { xpReward: 0 },
    { xpReward: 201 },
  ])
    expect(get().createQuest({ ...draft, ...change })).toBe(false)
  expect(get().save).toBe(before)
})
it('persists profile, quests and check-ins across store instances, excluding transient UI', () => {
  const { get, open, memory } = setup()
  expect(get().updateProfile(' ', '称号')).toBe(false)
  expect(get().updateProfile('  阿青  ', '观察者')).toBe(true)
  get().createQuest(draft)
  get().checkIn('steady', '睡得很好')
  const loaded = open().getState()
  expect(loaded.save).toEqual(get().save)
  expect(loaded.save.profile.name).toBe('阿青')
  expect(loaded.toast).toBeNull()
  expect(JSON.parse(memory.get(key) ?? 'null')).toEqual({ state: { save: get().save }, version: 2 })
  get().dismissToast()
  expect(get().toast).toBeNull()
})
it('rejects a bad import atomically and restores a valid export after reset', () => {
  const { get, memory } = setup()
  get().toggleMilestone('recovery-2')
  get().createQuest(draft)
  const before = get().save,
    persisted = memory.get(key),
    json = get().exportJson()
  expect(get().importJson('{}')).toBeTruthy()
  expect(get().save).toBe(before)
  expect(memory.get(key)).toBe(persisted)
  get().resetDemo()
  expect(get().save).toEqual(createSeed(now()))
  expect(get().importJson(json)).toBeNull()
  expect(get().save).toEqual(before)
})
it('validates persisted snapshots before hydration', () => {
  const { get } = setup(
    JSON.stringify({ version: 2, state: { save: { schemaVersion: 2, profile: null } } }),
  )
  expect(get().save).toEqual(createSeed(now()))
})
it('migrates the scaffold save, preserving profile, accumulated XP and reversible legacy rewards', () => {
  const old = {
    profile: { name: '老玩家', title: '新手村探索者', energy: 75, maxEnergy: 100 },
    attributes: [{ id: 'core-skill', xp: 20, level: 2, xpToNext: 100 }],
    quests: [
      {
        id: 'q-1',
        attributeId: 'core-skill',
        title: '旧任务',
        kind: 'main',
        domain: 'career',
        xpReward: 40,
        completed: true,
      },
    ],
  }
  const { get, open } = setup(JSON.stringify({ state: old, version: 0 }))
  expect(get().save.profile).toMatchObject({ name: '老玩家', energy: 75 })
  expect(get().save.attributes).toHaveLength(6)
  expect(get().save.attributes[0].totalXp).toBe(120)
  expect(open().getState().save).toEqual(get().save)
  get().toggleQuest('q-1')
  expect(get().save.attributes[0].totalXp).toBe(80)
  expect(get().save.profile.energy).toBe(75)
})
