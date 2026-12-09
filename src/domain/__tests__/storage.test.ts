import { expect, it } from 'vitest'
import { emptySave, exportSave, importSave, restoreSave, validateSave, type SaveData } from '..'
const example: SaveData = {
  ...emptySave(),
  destination: { kind: 'node', nodeId: 'binder' },
  progress: {
    binder: {
      unlocked: true,
      evidence: '交付接口重连测试与运行日志',
      unlockedAt: '2026-01-01T00:00:00Z',
    },
    components: { steps: [true, false, true, false, false], evidence: '草稿', unlocked: false },
  },
}
it('round-trips portable v3 JSON, including unsorted entry steps and an experienced unlock', () => {
  expect(importSave(exportSave(example))).toEqual({ ok: true, save: example })
  expect(restoreSave(example)).toEqual(example)
})
it.each(['[', 'null', '{}', '{"schemaVersion":2}', '{"schemaVersion":99}'])(
  'rejects malformed or legacy import %s',
  (input) => {
    expect(importSave(input).ok).toBe(false)
  },
)
it.each([
  undefined,
  { schemaVersion: 2, quests: [] },
  { schemaVersion: 4 },
  [],
  { ...example, progress: [] },
  { ...example, destination: { kind: 'chapter', chapterId: 'ch-9' } },
  { ...example, destination: { kind: 'node', nodeId: 'missing' } },
  { ...example, destination: { kind: 'node', nodeId: 'binder', chapterId: 'ch-1' } },
  { ...example, progress: { ghost: { unlocked: false, evidence: '' } } },
  { ...example, extra: true },
])('falls back safely when hydration data is incompatible', (input) => {
  expect(restoreSave(input)).toEqual(emptySave())
})
it.each([
  ['components', { evidence: '足够长的项目复测证据', unlocked: true }],
  [
    'components',
    { evidence: '足够长的项目复测证据', unlocked: true, steps: [true, true, false, true, true] },
  ],
  ['components', { evidence: '', unlocked: false, steps: [true, false] }],
  ['components', { evidence: '', unlocked: false, steps: [true, true, true, true, 1] }],
  ['binder', { evidence: '   短   ', unlocked: true }],
  ['binder', { evidence: '', unlocked: false, steps: [false, false, false, false, false] }],
  ['binder', { evidence: 3, unlocked: false }],
  ['binder', { evidence: '', unlocked: 1 }],
  ['binder', { evidence: '', unlocked: false, updatedAt: 'yesterday' }],
  ['binder', { evidence: '', unlocked: false, unlockedAt: '2026-01-01T00:00:00Z' }],
  ['binder', { evidence: '', unlocked: false, typo: true }],
] as const)('rejects inconsistent progress for %s', (id, value) => {
  expect(validateSave({ ...example, progress: { [id]: value } }).ok).toBe(false)
})
it('rejects prototype names as skill IDs', () => {
  expect(importSave('{"schemaVersion":3,"destination":null,"progress":{"__proto__":{}}}').ok).toBe(
    false,
  )
})
