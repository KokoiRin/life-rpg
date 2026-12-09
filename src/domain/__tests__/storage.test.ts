import { expect, it } from 'vitest'
import {
  emptySave,
  exportSave,
  importSave,
  restoreSave,
  SCHEMA_VERSION,
  storageKey,
  validDestination,
  type Destination,
  type SaveData,
} from '..'

const example: SaveData = {
  schemaVersion: 6,
  destination: { kind: 'node', nodeId: 'memory-opt' },
  progress: {
    'memory-opt': { status: 'mastered', note: '', updatedAt: '2026-01-01T00:00:00Z' },
    kotlin: { status: 'learning', note: '练习用密封类描述加载状态' },
    'ai-collab': { status: 'idle', note: '记录验收方式' },
  },
}

it('creates fresh defaults for the versioned v6 storage key', () => {
  expect(SCHEMA_VERSION).toBe(6)
  expect(storageKey).toBe('life-rpg-skill-tree-v6')
  const save = emptySave()
  expect(save).toEqual({ schemaVersion: 6, progress: {}, destination: null })
  expect(save.progress).not.toBe(emptySave().progress)
})

const destinations: Destination[] = [
  null,
  example.destination,
  { kind: 'stage', stageId: 'stage-4' },
]
it.each(destinations)('round-trips sparse progress with destination %j', (destination) => {
  const save = { ...example, destination }
  expect(validDestination(destination)).toBe(true)
  expect(importSave(exportSave(save))).toEqual({ ok: true, save })
  expect(restoreSave(save)).toEqual(save)
})

it.each([
  undefined,
  [],
  { kind: 'stage', stageId: 'stage-6' },
  { kind: 'node', nodeId: 'kotlin-core' },
  { kind: 'node', nodeId: 'arch-evolution' },
  { kind: 'node', nodeId: '__proto__' },
  { kind: 'node', nodeId: 'kotlin', stageId: 'stage-1' },
])('rejects invalid destination %j', (destination) => {
  expect(validDestination(destination)).toBe(false)
})

it('normalizes notes on import and restore while preserving whole Unicode code points', () => {
  const untrimmed = {
    ...example,
    progress: {
      kotlin: { status: 'learning', note: '  ' + '🌱'.repeat(501) + '  ' },
      'ai-collab': { status: 'idle', note: ' \n\t ' },
      recyclerview: { status: 'mastered', note: '字'.repeat(499) + '  下一步' },
    },
  }
  const save = {
    ...example,
    progress: {
      kotlin: { status: 'learning', note: '🌱'.repeat(500) },
      'ai-collab': { status: 'idle', note: '' },
      recyclerview: { status: 'mastered', note: '字'.repeat(499) },
    },
  }
  expect(importSave(JSON.stringify(untrimmed))).toEqual({ ok: true, save })
  expect(restoreSave(untrimmed)).toEqual(save)
})

it('distinguishes malformed JSON from unsupported save versions', () => {
  expect(importSave('{')).toEqual({ ok: false, error: expect.stringContaining('JSON') })
  for (const input of ['null', '{}', '{"schemaVersion":5}', '{"schemaVersion":7}']) {
    expect(importSave(input)).toEqual({ ok: false, error: expect.stringContaining('v0.6') })
  }
})

it.each([
  undefined,
  [],
  { ...example, schemaVersion: 5 },
  { ...example, schemaVersion: '6' },
  { schemaVersion: 6 },
  { ...example, progress: [] },
  { ...example, destination: { kind: 'stage', stageId: 'stage-9' } },
  { ...example, destination: { kind: 'node', nodeId: 'missing' } },
  { ...example, destination: { kind: 'chapter', chapterId: 'ch-1' } },
  { ...example, destination: { kind: 'node', nodeId: 'kotlin', stageId: 'stage-1' } },
  { ...example, progress: { ghost: { status: 'idle', note: '' } } },
  { ...example, extra: true },
])('falls back to an empty save for incompatible data %#', (value) => {
  expect(restoreSave(value)).toEqual(emptySave())
})

it.each([
  null,
  [],
  { status: 'done', note: '' },
  { status: 'learning' },
  { note: '' },
  { status: 'idle', note: null },
  { status: 'learning', note: '', updatedAt: 'yesterday' },
  { status: 'idle', note: '', updatedAt: null },
  { status: 'mastered', note: '', unlocked: true },
])('rejects invalid progress without returning partial data %#', (entry) => {
  const value = { ...example, progress: { ...example.progress, recyclerview: entry } }
  expect(importSave(JSON.stringify(value))).toEqual({
    ok: false,
    error: expect.stringContaining('recyclerview'),
  })
  expect(restoreSave(value)).toEqual(emptySave())
})

it.each(['__proto__', 'constructor', 'toString'])('rejects %s as a skill ID', (id) => {
  const value = { ...example, progress: { [id]: { status: 'idle', note: '' } } }
  expect(importSave(JSON.stringify(value)).ok).toBe(false)
})
