import { chapters, nodes } from './catalog'
import { unlockError } from './progress'
import type { Destination, NodeProgress, Progress, SaveData, SkillNode, Steps } from './types'
export const storageKey = 'life-rpg-skill-tree-v3'
export function emptySave(): SaveData {
  return { schemaVersion: 3, progress: {}, destination: null }
}
function object(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
function allowed(value: Record<string, unknown>, keys: string[]) {
  return Object.keys(value).every((k) => keys.includes(k))
}
export function validDestination(value: unknown): value is Destination {
  if (value === null) return true
  if (!object(value)) return false
  return (
    (value.kind === 'node' &&
      allowed(value, ['kind', 'nodeId']) &&
      nodes.some((n) => n.id === value.nodeId)) ||
    (value.kind === 'chapter' &&
      allowed(value, ['kind', 'chapterId']) &&
      chapters.some((c) => c.id === value.chapterId))
  )
}
function validSteps(value: unknown): value is Steps {
  return Array.isArray(value) && value.length === 5 && value.every((v) => typeof v === 'boolean')
}
function timestamp(value: unknown) {
  return (
    typeof value === 'string' &&
    /^\d{4}-\d\d-\d\dT/.test(value) &&
    Number.isFinite(Date.parse(value))
  )
}
function validProgress(node: SkillNode, value: unknown): value is NodeProgress {
  if (
    !object(value) ||
    !allowed(value, ['steps', 'evidence', 'unlocked', 'updatedAt', 'unlockedAt']) ||
    typeof value.evidence !== 'string' ||
    typeof value.unlocked !== 'boolean'
  )
    return false
  if (value.steps !== undefined && (!node.entryGuide || !validSteps(value.steps))) return false
  if (value.updatedAt !== undefined && !timestamp(value.updatedAt)) return false
  if (value.unlockedAt !== undefined && (!value.unlocked || !timestamp(value.unlockedAt)))
    return false
  return (
    !value.unlocked ||
    !unlockError(node, {
      evidence: value.evidence,
      unlocked: true,
      steps: validSteps(value.steps) ? value.steps : undefined,
    })
  )
}
type SaveResult = { ok: true; save: SaveData } | { ok: false; error: string }
export function validateSave(value: unknown): SaveResult {
  if (!object(value) || value.schemaVersion !== 3)
    return { ok: false, error: '存档版本不兼容，请选择 v0.3 导出的 JSON。' }
  if (
    !allowed(value, ['schemaVersion', 'progress', 'destination']) ||
    !validDestination(value.destination) ||
    !object(value.progress)
  )
    return { ok: false, error: '存档结构或目标无效。' }
  const progress: Progress = {}
  for (const [id, p] of Object.entries(value.progress)) {
    const node = nodes.find((n) => n.id === id)
    if (!node || !validProgress(node, p)) return { ok: false, error: '节点或进度凭证无效：' + id }
    progress[id] = p
  }
  return { ok: true, save: { schemaVersion: 3, destination: value.destination, progress } }
}
export function restoreSave(value: unknown) {
  const result = validateSave(value)
  return result.ok ? result.save : emptySave()
}
export function exportSave(save: SaveData) {
  return JSON.stringify(save, null, 2)
}
export function importSave(json: string): SaveResult {
  try {
    return validateSave(JSON.parse(json))
  } catch {
    return { ok: false, error: '无法解析 JSON，请检查文件内容。' }
  }
}
