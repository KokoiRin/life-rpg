import { expect, it } from 'vitest'
import {
  emptySave,
  exportSave,
  importSave,
  restoreSave,
  SCHEMA_VERSION,
  setLevel,
  setNote,
  storageKey,
  validTargetProfileId,
  type SaveData,
} from '..'

const example: SaveData = {
  schemaVersion: 7,
  targetProfileId: 'perf-specialist',
  progress: {
    'memory-opt': { level: 3, note: '', updatedAt: '2026-01-01T00:00:00Z' },
    kotlin: { level: 2, note: '练习用密封类描述加载状态' },
    coroutines: { level: 1, note: '' },
    'ai-collab': { level: 0, note: '记录验收方式' },
  },
}

it('creates independent defaults for the versioned v7 storage key', () => {
  expect(SCHEMA_VERSION).toBe(7)
  expect(storageKey).toBe('life-rpg-skill-tree-v7')
  expect(emptySave()).toEqual({ schemaVersion: 7, targetProfileId: 'solid-ic', progress: {} })
  expect(emptySave().progress).not.toBe(emptySave().progress)
})

it.each([null, 'solid-ic', 'perf-specialist', 'arch-multiplatform', 'tech-owner'])(
  'round-trips sparse progress with target %j',
  (targetProfileId) => {
    const save = { ...example, targetProfileId }
    expect(validTargetProfileId(targetProfileId)).toBe(true)
    expect(importSave(exportSave(save))).toEqual({ ok: true, save })
    expect(restoreSave(save)).toEqual(save)
  },
)

it('updates the level and note independently using a caller-supplied timestamp', () => {
  const now = '2026-01-01T00:00:00Z'
  const later = '2026-02-01T00:00:00Z'
  expect(setLevel(undefined, 3, now)).toEqual({ level: 3, note: '', updatedAt: now })
  const initial = setNote(undefined, ' 初始笔记 ', now)
  expect(initial).toEqual({ level: 0, note: '初始笔记', updatedAt: now })

  const updated = setLevel(initial, 2, later)
  expect(initial).toEqual({ level: 0, note: '初始笔记', updatedAt: now })
  expect(updated).toEqual({ level: 2, note: '初始笔记', updatedAt: later })
  expect(setNote(updated, '\t\n ', later)).toEqual({ level: 2, note: '', updatedAt: later })
})

it('normalizes notes on update, import and restore without splitting Unicode code points', () => {
  const raw = '  ' + '🌱'.repeat(501) + '  '
  const clipped = '🌱'.repeat(500)
  expect(setNote(undefined, raw, '').note).toBe(clipped)
  const progress = {
    kotlin: { level: 2, note: raw },
    'ai-collab': { level: 0, note: ' \n\t ' },
    recyclerview: { level: 3, note: '字'.repeat(499) + '  下一步' },
  }

  const save = {
    ...example,
    progress: {
      kotlin: { level: 2, note: clipped },
      'ai-collab': { level: 0, note: '' },
      recyclerview: { level: 3, note: '字'.repeat(499) },
    },
  }
  expect(importSave(JSON.stringify({ ...example, progress }))).toEqual({ ok: true, save })
  expect(restoreSave({ ...example, progress })).toEqual(save)
})

it('distinguishes malformed JSON from unsupported save versions', () => {
  expect(importSave('{')).toEqual({ ok: false, error: expect.stringContaining('JSON') })
  for (const input of ['null', '{}', '{"schemaVersion":6}', '{"schemaVersion":8}']) {
    expect(importSave(input)).toEqual({ ok: false, error: expect.stringContaining('v0.7') })
  }
})

it.each([undefined, [], {}, 'unknown', '__proto__', 'constructor', 'kotlin'])(
  'rejects unrecognized target %j on import and restore',
  (targetProfileId) => {
    const input = { ...example, targetProfileId }
    expect(validTargetProfileId(targetProfileId)).toBe(false)
    expect(importSave(JSON.stringify(input))).toEqual({
      ok: false,
      error: expect.stringContaining('目标'),
    })
    expect(restoreSave(input)).toEqual(emptySave())
  },
)

it.each([
  undefined,
  [],
  { ...example, schemaVersion: 6 },
  { ...example, schemaVersion: '7' },
  { schemaVersion: 7 },
  { ...example, progress: [] },
  { ...example, progress: null },
  { ...example, extra: true },
])('falls back to an empty save for incompatible data %#', (value) => {
  expect(restoreSave(value)).toEqual(emptySave())
})

it.each([
  null,
  [],
  { level: -1, note: '' },
  { level: 4, note: '' },
  { level: 1.5, note: '' },
  { level: '2', note: '' },
  { level: 1 },
  { note: '' },
  { level: 0, note: null },
  { level: 1, note: '', updatedAt: 'yesterday' },
  { level: 0, note: '', updatedAt: null },
  { level: 3, note: '', unlocked: true },
])('rejects invalid progress without returning partial data %#', (entry) => {
  const value = { ...example, progress: { ...example.progress, recyclerview: entry } }
  expect(importSave(JSON.stringify(value))).toEqual({
    ok: false,
    error: expect.stringContaining('recyclerview'),
  })
  expect(restoreSave(value)).toEqual(emptySave())
})

it.each(['removed-skill', '__proto__', 'constructor', 'toString'])(
  'rejects %s as a skill ID',
  (id) => {
    const value = { ...example, progress: { [id]: { level: 0, note: '' } } }
    expect(importSave(JSON.stringify(value)).ok).toBe(false)
  },
)
