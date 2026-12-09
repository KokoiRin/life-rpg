import { expect, it } from 'vitest'
import { createJSONStorage } from 'zustand/middleware'
import { emptySave, storageKey, type SaveData } from '../domain'
import { createSkillTreeStore } from './useSkillTreeStore'
const evidence = '提交可运行的样例及复测记录'
function setup(initial?: string) {
  const memory = new Map<string, string>()
  if (initial) memory.set(storageKey, initial)
  const storage = createJSONStorage<{ save: SaveData }>(() => ({
    getItem: (k) => memory.get(k) ?? null,
    setItem: (k, v) => {
      memory.set(k, v)
    },
    removeItem: (k) => {
      memory.delete(k)
    },
  }))
  let seconds = 0
  const open = () =>
    createSkillTreeStore(storage, () =>
      new Date(Date.UTC(2026, 0, 1, 0, 0, seconds++)).toISOString(),
    )
  return { get: open().getState, open, memory }
}
it('requires five steps and meaningful evidence, preserving draft and steps on undo', () => {
  const { get } = setup(),
    id = 'kt-core'
  expect(get().unlockNode(id, evidence)).toContain('五个步骤')
  get().saveEvidence(id, '草稿')
  for (let i = 0; i < 5; i++) get().toggleStep(id, i)
  expect(get().toast?.message).toContain('P4')
  expect(get().unlockNode(id, '   太短    ')).toContain('至少 8')
  expect(get().save.progress[id]?.evidence).toBe('草稿')
  expect(get().unlockNode(id, '  ' + evidence + '  ')).toBeNull()
  const p = get().save.progress[id]
  expect(p).toMatchObject({ unlocked: true, evidence, steps: [true, true, true, true, true] })
  expect(p?.unlockedAt).toBeTruthy()
  expect(get().saveEvidence(id, '')).toBeTruthy()
  expect(get().save.progress[id]).toBe(p)
  get().saveEvidence(id, evidence + '已更新')
  expect(get().save.progress[id]?.unlockedAt).toBe(p?.unlockedAt)
  get().undoNode(id)
  expect(get().save.progress[id]).toMatchObject({
    unlocked: false,
    evidence: evidence + '已更新',
    steps: [true, true, true, true, true],
  })
  expect(get().save.progress[id]?.unlockedAt).toBeUndefined()
  get().unlockNode(id, evidence)
  get().toggleStep(id, 1)
  expect(get().save.progress[id]).toMatchObject({
    unlocked: false,
    steps: [true, false, true, true, true],
    evidence,
  })
})
it('allows higher-tier proof without prerequisite ticks and ignores invalid step operations', () => {
  const { get } = setup(),
    before = get().save
  for (const [id, i] of [
    ['unknown', 0],
    ['binder', 1],
    ['kt-core', 5],
    ['kt-core', 1.5],
  ] as const)
    get().toggleStep(id, i)
  expect(get().save).toBe(before)
  expect(get().unlockNode('binder', evidence)).toBeNull()
  expect(get().save.progress.binder?.unlocked).toBe(true)
  expect(get().save.progress.components).toBeUndefined()
})
it('pins both destinations, rehydrates only data and clears the target', () => {
  const { get, open, memory } = setup()
  get().pinDestination({ kind: 'chapter', chapterId: 'ch-4' })
  expect(open().getState().save.destination).toEqual({ kind: 'chapter', chapterId: 'ch-4' })
  get().pinDestination({ kind: 'node', nodeId: 'aosp' })
  get().pinDestination({ kind: 'node', nodeId: 'unknown' })
  expect(open().getState().save.destination).toEqual({ kind: 'node', nodeId: 'aosp' })
  expect(open().getState().toast).toBeNull()
  expect(JSON.parse(memory.get(storageKey) ?? 'null')).toEqual({
    state: { save: get().save },
    version: 3,
  })
  get().clearDestination()
  expect(open().getState().save.destination).toBeNull()
})
it('imports atomically, round-trips progress after reset and confirms each action', () => {
  const { get, open, memory } = setup()
  get().unlockNode('binder', evidence)
  get().pinDestination({ kind: 'chapter', chapterId: 'ch-3' })
  const original = get().save,
    json = get().exportJson(),
    persisted = memory.get(storageKey)
  expect(get().toast?.message).toContain('导出')
  expect(get().importJson('{}')).toBeTruthy()
  expect(get().save).toBe(original)
  expect(memory.get(storageKey)).toBe(persisted)
  get().reset()
  expect(open().getState().save).toEqual(emptySave())
  expect(get().importJson(json)).toBeNull()
  expect(open().getState().save).toEqual(original)
  expect(get().toast?.message).toContain('导入')
  get().dismissToast()
  expect(get().toast).toBeNull()
})
it.each([
  '{',
  JSON.stringify({ state: { save: { schemaVersion: 2 } }, version: 2 }),
  JSON.stringify({ state: { save: { schemaVersion: 4 } }, version: 4 }),
  JSON.stringify({ state: { save: { malformed: true } }, version: 3 }),
])('recovers from invalid persisted state and accepts subsequent edits', (initial) => {
  const { get, open } = setup(initial)
  expect(get().save).toEqual(emptySave())
  get().toggleStep('gradle', 0)
  expect(open().getState().save.progress.gradle?.steps?.[0]).toBe(true)
})
