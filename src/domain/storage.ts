import { nodes, targetProfiles } from './catalog'
import { isSkillLevel, normalizeNote } from './progress'
import type { Progress, SaveData } from './types'

export const SCHEMA_VERSION = 7
export const storageKey = 'life-rpg-skill-tree-v7'
export const defaultTargetProfileId = 'solid-ic'

export function emptySave(): SaveData {
  return { schemaVersion: SCHEMA_VERSION, targetProfileId: defaultTargetProfileId, progress: {} }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function hasOnlyKeys(value: Record<string, unknown>, keys: string[]): boolean {
  return Object.keys(value).every((key) => keys.includes(key))
}

export function validTargetProfileId(value: unknown): value is SaveData['targetProfileId'] {
  return value === null || targetProfiles.some(({ id }) => id === value)
}

function isTimestamp(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}T/.test(value) &&
    Number.isFinite(Date.parse(value))
  )
}

type SaveResult = { ok: true; save: SaveData } | { ok: false; error: string }

function validateSave(value: unknown): SaveResult {
  if (!isRecord(value) || value.schemaVersion !== SCHEMA_VERSION) {
    return { ok: false, error: '存档版本不兼容，请选择 v0.' + SCHEMA_VERSION + ' 导出的 JSON。' }
  }
  if (
    !hasOnlyKeys(value, ['schemaVersion', 'progress', 'targetProfileId']) ||
    !validTargetProfileId(value.targetProfileId) ||
    !isRecord(value.progress)
  ) {
    return { ok: false, error: '存档结构或目标无效。' }
  }

  const progress: Progress = {}
  for (const [id, entry] of Object.entries(value.progress)) {
    if (
      !nodes.some((node) => node.id === id) ||
      !isRecord(entry) ||
      !hasOnlyKeys(entry, ['level', 'note', 'updatedAt']) ||
      !isSkillLevel(entry.level) ||
      typeof entry.note !== 'string' ||
      (entry.updatedAt !== undefined && !isTimestamp(entry.updatedAt))
    ) {
      return { ok: false, error: '节点或进度无效：' + id }
    }
    progress[id] = {
      level: entry.level,
      note: normalizeNote(entry.note),
      ...(entry.updatedAt !== undefined && { updatedAt: entry.updatedAt }),
    }
  }
  return {
    ok: true,
    save: { schemaVersion: SCHEMA_VERSION, targetProfileId: value.targetProfileId, progress },
  }
}

export function restoreSave(value: unknown): SaveData {
  const result = validateSave(value)
  return result.ok ? result.save : emptySave()
}

export function exportSave(save: SaveData): string {
  return JSON.stringify(save, null, 2)
}

export function importSave(json: string): SaveResult {
  let parsed: unknown
  try {
    parsed = JSON.parse(json)
  } catch {
    return { ok: false, error: '无法解析 JSON，请检查文件内容。' }
  }
  return validateSave(parsed)
}
