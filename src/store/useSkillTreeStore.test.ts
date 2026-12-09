import { expect, it } from 'vitest'
import { createJSONStorage } from 'zustand/middleware'
import { emptySave, storageKey, type SaveData } from '../domain'
import { createSkillTreeStore, useSkillTreeStore } from './useSkillTreeStore'

function setup(items: Record<string, string> = {}) {
  const memory = new Map(Object.entries(items))
  const storage = createJSONStorage<{ save: SaveData }>(() => ({
    getItem: (key) => memory.get(key) ?? null,
    setItem: (key, value) => {
      memory.set(key, value)
    },
    removeItem: (key) => {
      memory.delete(key)
    },
  }))
  let seconds = 0
  const open = () =>
    createSkillTreeStore(storage, () =>
      new Date(Date.UTC(2026, 0, 1, 0, 0, seconds++)).toISOString(),
    )
  return { get: open().getState, open, memory }
}

it('exposes the initial v7 state and all guidance actions from the hook', () => {
  expect(useSkillTreeStore.getInitialState()).toMatchObject({
    save: emptySave(),
    toast: null,
    selectTargetProfile: expect.any(Function),
    setNodeLevel: expect.any(Function),
    setNodeNote: expect.any(Function),
    exportJson: expect.any(Function),
    importJson: expect.any(Function),
    reset: expect.any(Function),
    dismissToast: expect.any(Function),
  })
})

it('switches between all four levels without requiring predecessors and preserves notes on a leaf', () => {
  const { get, open } = setup()
  const id = 'tech-owner'
  get().setNodeLevel(id, 3)
  expect(get().save.progress).toEqual({
    [id]: { level: 3, note: '', updatedAt: '2026-01-01T00:00:00.000Z' },
  })
  expect(get().toast?.message).toContain('Lv.3')

  get().setNodeNote(id, '  记录方案取舍  ')
  expect(get().save.progress[id]).toEqual({
    level: 3,
    note: '记录方案取舍',
    updatedAt: '2026-01-01T00:00:01.000Z',
  })
  for (const level of [2, 1, 0] as const) {
    const previousToast = get().toast
    get().setNodeLevel(id, level)
    expect(get().toast?.id).not.toBe(previousToast?.id)
    expect(get().toast?.message).toContain('Lv.' + level)
    expect(get().save.progress[id]).toMatchObject({ level, note: '记录方案取舍' })
  }

  const final = { level: 0, note: '记录方案取舍', updatedAt: '2026-01-01T00:00:04.000Z' }
  expect(open().getState().save.progress[id]).toEqual(final)
})

it('creates optional notes at level 0, limits their length, and supports clearing them', () => {
  const { get, open } = setup()
  get().setNodeNote('kotlin', ' \n ' + '🌱'.repeat(500) + '额外内容\t ')
  expect(open().getState().save.progress.kotlin).toMatchObject({
    level: 0,
    note: '🌱'.repeat(500),
  })
  expect(get().toast?.message).toContain('笔记')
  get().setNodeNote('kotlin', ' \n\t ')
  expect(open().getState().save.progress.kotlin).toMatchObject({ level: 0, note: '' })
})

it('ignores unknown or prototype-shaped IDs and invalid runtime levels', () => {
  const { get, memory } = setup()
  const initial = get()
  for (const id of ['missing', '__proto__', 'constructor']) {
    get().setNodeLevel(id, 3)
    get().setNodeNote(id, '笔记')
    get().selectTargetProfile(id)
  }
  Reflect.apply(get().setNodeLevel, undefined, ['kotlin', 4])
  expect(get()).toBe(initial)
  expect(memory.has(storageKey)).toBe(false)
})

it('switches and clears target profiles while persisting data only', () => {
  const { get, open, memory } = setup()
  expect(get().save.targetProfileId).toBe('solid-ic')
  get().setNodeLevel('gradle', 1)
  get().selectTargetProfile('arch-multiplatform')
  const current = get()
  expect(open().getState().save).toEqual(current.save)
  expect(open().getState().save.progress.gradle?.level).toBe(1)
  expect(open().getState().toast).toBeNull()
  expect(JSON.parse(memory.get(storageKey) ?? 'null')).toEqual({
    state: { save: current.save },
    version: 7,
  })

  get().selectTargetProfile(null)
  expect(open().getState().save.targetProfileId).toBeNull()
  expect(get().toast?.message).toContain('已清除')
})

it('imports atomically, round-trips data after reset, and dismisses toasts', () => {
  const { get, open, memory } = setup()
  get().setNodeLevel('memory-opt', 3)
  get().setNodeNote('local-db', '先画数据流')
  get().selectTargetProfile('perf-specialist')
  const original = get().save
  const json = get().exportJson()
  const persisted = memory.get(storageKey)
  const exportToast = get().toast
  expect(exportToast?.message).toContain('导出')
  expect(JSON.parse(json)).toEqual(original)

  expect(get().importJson('{')).toBeTruthy()
  expect(get().importJson(JSON.stringify({ ...original, schemaVersion: 6 }))).toBeTruthy()
  expect(
    get().importJson(
      JSON.stringify({
        ...original,
        progress: { ...original.progress, bogus: { level: 3, note: '' } },
      }),
    ),
  ).toBeTruthy()
  expect(get().save).toBe(original)
  expect(get().toast).toBe(exportToast)
  expect(memory.get(storageKey)).toBe(persisted)

  get().reset()
  expect(get().toast?.message).toContain('重置')
  expect(open().getState().save).toEqual(emptySave())
  expect(get().importJson(json)).toBeNull()
  expect(open().getState().save).toEqual(original)
  expect(get().toast?.message).toContain('导入')
  expect(get().importJson(JSON.stringify({ ...emptySave(), targetProfileId: null }))).toBeNull()
  expect(open().getState().save).toEqual({ ...emptySave(), targetProfileId: null })
  get().dismissToast()
  expect(get().toast).toBeNull()
})

const persistedSave = {
  ...emptySave(),
  progress: { 'tech-owner': { level: 3, note: '' } },
} satisfies SaveData

it.each([
  '{',
  JSON.stringify({ state: { save: persistedSave }, version: 6 }),
  JSON.stringify({ state: { save: persistedSave }, version: 8 }),
  JSON.stringify({ state: { save: { ...persistedSave, schemaVersion: 6 } }, version: 7 }),
  JSON.stringify({ state: { save: { ...emptySave(), progress: { bogus: {} } } }, version: 7 }),
  JSON.stringify({ state: null, version: 7 }),
])('recovers from invalid persisted state and accepts later edits %#', (initial) => {
  const { get, open } = setup({ [storageKey]: initial })
  expect(get().save).toEqual(emptySave())
  get().setNodeLevel('modular', 1)
  expect(open().getState().save.progress.modular?.level).toBe(1)
})

it('starts fresh from the v7 key and leaves v6 local data intact', () => {
  const oldKey = 'life-rpg-skill-tree-v6'
  const legacy = JSON.stringify({
    state: {
      save: {
        schemaVersion: 6,
        destination: { kind: 'node', nodeId: 'kotlin' },
        progress: { kotlin: { status: 'mastered', note: '' } },
      },
    },
    version: 6,
  })
  const { get, memory } = setup({ [oldKey]: legacy })
  expect(get().save).toEqual(emptySave())
  get().setNodeLevel('kotlin', 1)
  expect(memory.has(storageKey)).toBe(true)
  expect(memory.get(oldKey)).toBe(legacy)
})
