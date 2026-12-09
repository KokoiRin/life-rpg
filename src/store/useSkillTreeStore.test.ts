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

it('exposes a hook backed by the same initial store contract', () => {
  expect(useSkillTreeStore.getInitialState()).toMatchObject({
    save: emptySave(),
    toast: null,
    setNodeStatus: expect.any(Function),
    setNodeNote: expect.any(Function),
  })
})

it('switches between all three statuses and preserves notes on a leaf', () => {
  const { get, open } = setup()
  const id = 'tech-lead'
  get().setNodeStatus(id, 'mastered')
  expect(get().save.progress).toEqual({
    [id]: { status: 'mastered', note: '', updatedAt: '2026-01-01T00:00:00.000Z' },
  })
  expect(get().toast?.message).toContain('已掌握')

  get().setNodeNote(id, '  记录方案取舍  ')
  expect(get().save.progress[id]).toEqual({
    status: 'mastered',
    note: '记录方案取舍',
    updatedAt: '2026-01-01T00:00:01.000Z',
  })
  const previousToast = get().toast
  get().setNodeStatus(id, 'learning')
  expect(get().toast?.id).not.toBe(previousToast?.id)
  expect(get().toast?.message).toContain('在练')
  expect(get().save.progress[id]).toMatchObject({ status: 'learning', note: '记录方案取舍' })

  get().setNodeStatus(id, 'idle')
  const final = { status: 'idle', note: '记录方案取舍', updatedAt: '2026-01-01T00:00:03.000Z' }
  expect(get().save.progress[id]).toEqual(final)
  expect(open().getState().save.progress[id]).toEqual(final)
})

it('creates optional notes on untouched nodes, limits their length, and supports clearing them', () => {
  const { get, open } = setup()
  const id = 'kotlin'
  get().setNodeNote(id, ' \n ' + '🌱'.repeat(500) + '额外内容\t ')
  expect(open().getState().save.progress[id]).toMatchObject({
    status: 'idle',
    note: '🌱'.repeat(500),
  })
  expect(get().toast?.message).toContain('笔记')
  get().setNodeNote(id, ' \n\t ')
  expect(get().save.progress[id]).toMatchObject({ status: 'idle', note: '' })
})

it('ignores unknown and prototype-shaped node IDs without modifying state or persistence', () => {
  const { get, memory } = setup()
  const initial = get()
  for (const id of ['missing', '__proto__']) {
    get().setNodeStatus(id, 'mastered')
    get().setNodeNote(id, '笔记')
  }
  expect(get()).toBe(initial)
  expect(memory.has(storageKey)).toBe(false)
})

it('pins both destination kinds, persists data only, and clears the pinned destination', () => {
  const { get, open, memory } = setup()
  const stage = { kind: 'stage', stageId: 'stage-4' } as const
  get().pinDestination(stage)
  expect(open().getState().save.destination).toEqual(stage)
  expect(get().toast?.message).toContain('目标')

  const node = { kind: 'node', nodeId: 'client-root' } as const
  get().pinDestination(node)
  const current = get()
  get().pinDestination({ kind: 'stage', stageId: 'missing' })
  get().pinDestination({ kind: 'node', nodeId: 'missing' })
  expect(get()).toBe(current)
  expect(open().getState().save.destination).toEqual(node)
  expect(open().getState().toast).toBeNull()
  expect(JSON.parse(memory.get(storageKey) ?? 'null')).toEqual({
    state: { save: current.save },
    version: 6,
  })

  get().clearDestination()
  expect(open().getState().save.destination).toBeNull()
  expect(get().toast?.message).toContain('已清除')
})

it('imports atomically, round-trips progress after reset, and dismisses toasts', () => {
  const { get, open, memory } = setup()
  get().setNodeStatus('memory-opt', 'mastered')
  get().setNodeNote('local-db', '先画数据流')
  get().pinDestination({ kind: 'stage', stageId: 'stage-3' })
  const original = get().save
  const json = get().exportJson()
  const persisted = memory.get(storageKey)
  const exportToast = get().toast
  expect(exportToast?.message).toContain('导出')
  expect(JSON.parse(json)).toEqual(original)

  expect(get().importJson('{')).toBeTruthy()
  expect(get().importJson(JSON.stringify({ ...original, schemaVersion: 5 }))).toBeTruthy()
  expect(
    get().importJson(
      JSON.stringify({
        ...original,
        progress: { 'arch-evolution': { status: 'mastered', note: '' } },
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
  get().dismissToast()
  expect(get().toast).toBeNull()
  expect(get().save).toEqual(original)
})

const persistedSave = {
  ...emptySave(),
  progress: { 'tech-lead': { status: 'mastered', note: '' } },
} satisfies SaveData

it.each([
  '{',
  JSON.stringify({ state: { save: persistedSave }, version: 5 }),
  JSON.stringify({ state: { save: persistedSave }, version: 7 }),
  JSON.stringify({ state: { save: { ...persistedSave, schemaVersion: 5 } }, version: 6 }),
  JSON.stringify({ state: { save: { ...emptySave(), progress: { bogus: {} } } }, version: 6 }),
  JSON.stringify({ state: null, version: 6 }),
])('recovers from invalid persisted state and accepts later edits %#', (initial) => {
  const { get, open } = setup({ [storageKey]: initial })
  expect(get().save).toEqual(emptySave())
  get().setNodeStatus('modular', 'learning')
  expect(open().getState().save.progress.modular?.status).toBe('learning')
})

it('starts fresh from the v6 key and leaves v5 local data intact', () => {
  const oldKey = 'life-rpg-skill-tree-v5'
  const legacy = JSON.stringify({
    state: {
      save: {
        schemaVersion: 5,
        destination: { kind: 'node', nodeId: 'arch-evolution' },
        progress: { 'arch-evolution': { status: 'mastered', note: '' } },
      },
    },
    version: 5,
  })
  const { get, memory } = setup({ [oldKey]: legacy })
  expect(get().save).toEqual(emptySave())
  get().setNodeStatus('kotlin', 'learning')
  expect(memory.has(storageKey)).toBe(true)
  expect(memory.get(oldKey)).toBe(legacy)
})
