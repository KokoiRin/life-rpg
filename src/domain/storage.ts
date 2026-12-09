import { actionsOf, replay, validDraft } from './activity'
import { presets } from './energy'
import { MILESTONE_XP } from './progression'
import {
  SCHEMA_VERSION,
  type ActivityEvent,
  type AttributeStat,
  type QuestItem,
  type SaveData,
  type SaveResult,
  type SkillMilestone,
} from './types'

export function record(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}
export function integer(v: unknown, min: number, max = Number.MAX_SAFE_INTEGER): v is number {
  return typeof v === 'number' && Number.isSafeInteger(v) && v >= min && v <= max
}
export function shortText(v: unknown, max: number): v is string {
  return typeof v === 'string' && v.trim().length > 0 && v.length <= max
}
function date(v: unknown): v is string {
  return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(v) && Number.isFinite(Date.parse(v))
}
const domain = (v: unknown) => v === 'career' || v === 'vitality'
function milestone(v: unknown): v is SkillMilestone {
  return (
    record(v) &&
    shortText(v.id, 128) &&
    integer(v.targetLevel, 1, 5) &&
    shortText(v.title, 100) &&
    shortText(v.criteria, 500) &&
    typeof v.completed === 'boolean'
  )
}
function attribute(v: unknown): v is AttributeStat {
  return (
    record(v) &&
    shortText(v.id, 128) &&
    shortText(v.name, 40) &&
    domain(v.domain) &&
    shortText(v.description, 500) &&
    integer(v.totalXp, 0) &&
    Array.isArray(v.milestones) &&
    v.milestones.length === 5 &&
    v.milestones.every((m, i) => milestone(m) && m.targetLevel === i + 1)
  )
}
function quest(v: unknown): v is QuestItem {
  if (
    !record(v) ||
    !shortText(v.id, 128) ||
    !domain(v.domain) ||
    !shortText(v.title, 64) ||
    !shortText(v.attributeId, 128) ||
    (v.kind !== 'main' && v.kind !== 'daily') ||
    typeof v.xpReward !== 'number' ||
    typeof v.energyCost !== 'number'
  )
    return false
  return (
    validDraft({
      title: v.title,
      attributeId: v.attributeId,
      kind: v.kind,
      xpReward: v.xpReward,
      energyCost: v.energyCost,
    }) &&
    typeof v.custom === 'boolean' &&
    date(v.createdAt) &&
    typeof v.completed === 'boolean' &&
    (v.completed ? date(v.completedAt) : v.completedAt === undefined)
  )
}
function event(v: unknown): v is ActivityEvent {
  if (
    !record(v) ||
    !shortText(v.id, 300) ||
    !shortText(v.title, 160) ||
    !date(v.at) ||
    !integer(v.xpDelta, 0, 200) ||
    !integer(v.energyDelta, -100, 100)
  )
    return false
  if (v.type === 'checkin')
    return (
      v.id.startsWith('checkin:') &&
      presets.some((p) => p.energy === v.energy && p.title === v.title) &&
      v.xpDelta === 0 &&
      typeof v.note === 'string' &&
      v.note.length <= 160
    )
  return (
    shortText(v.attributeId, 128) &&
    shortText(v.sourceId, 256) &&
    (v.type === 'quest' ||
      v.type === 'milestone' ||
      (v.type === 'level-up' && integer(v.level, 2) && v.xpDelta === 0))
  )
}
function consistent(state: SaveData): boolean {
  const attrs = new Map(state.attributes.map((a) => [a.id, a]))
  const quests = new Map(state.quests.map((q) => [q.id, q]))
  const milestones = new Map(
    state.attributes.flatMap((a) => a.milestones.map((m) => [m.id, { m, a }] as const)),
  )
  const events = new Map(state.activity.map((e) => [e.id, e]))
  if (
    attrs.size !== state.attributes.length ||
    quests.size !== state.quests.length ||
    events.size !== state.activity.length ||
    milestones.size !== state.attributes.length * 5 ||
    !Number.isSafeInteger(state.attributes.reduce((sum, a) => sum + a.totalXp, 0))
  )
    return false
  for (const q of state.quests) {
    if (
      attrs.get(q.attributeId)?.domain !== q.domain ||
      q.completed !== (events.get('quest:' + q.id)?.type === 'quest')
    )
      return false
  }
  for (const { m } of milestones.values()) {
    if (m.completed !== (events.get('milestone:' + m.id)?.type === 'milestone')) return false
  }
  const balances = new Map(state.attributes.map((a) => [a.id, a.totalXp]))
  for (const e of actionsOf(state)) {
    if (e.type === 'checkin') continue
    if (e.id !== e.type + ':' + e.sourceId) return false
    if (e.type === 'quest') {
      const q = quests.get(e.sourceId)
      if (
        !q?.completed ||
        q.attributeId !== e.attributeId ||
        q.xpReward !== e.xpDelta ||
        q.completedAt !== e.at ||
        q.title !== e.title
      )
        return false
    } else {
      const entry = milestones.get(e.sourceId)
      if (
        !entry?.m.completed ||
        entry.a.id !== e.attributeId ||
        e.xpDelta !== MILESTONE_XP ||
        entry.m.title !== e.title
      )
        return false
    }
    const base = (balances.get(e.attributeId) ?? 0) - e.xpDelta
    if (base < 0) return false
    balances.set(e.attributeId, base)
  }
  const rebuilt = replay(state, actionsOf(state))
  return (
    rebuilt.profile.energy === state.profile.energy &&
    rebuilt.activity.length === state.activity.length &&
    rebuilt.activity.every((e, i) => {
      const original = state.activity[i]
      return (
        e.id === original.id &&
        e.energyDelta === original.energyDelta &&
        (e.type !== 'level-up' ||
          (original.type === 'level-up' &&
            e.level === original.level &&
            e.attributeId === original.attributeId &&
            e.title === original.title &&
            e.sourceId === original.sourceId &&
            e.at === original.at))
      )
    })
  )
}

export function validateSave(v: unknown): SaveResult {
  const bad = { ok: false, error: '存档内容不完整或数据不一致。' } as const
  if (!record(v)) return bad
  if (v.schemaVersion !== SCHEMA_VERSION)
    return { ok: false, error: '存档版本不兼容，需要 v0.2 存档。' }
  const p = v.profile
  if (
    !record(p) ||
    !shortText(p.name, 24) ||
    !shortText(p.title, 40) ||
    !integer(p.energy, 0, 100) ||
    !integer(v.startingEnergy, 0, 100) ||
    !Array.isArray(v.attributes) ||
    v.attributes.length !== 6 ||
    !v.attributes.every(attribute) ||
    !Array.isArray(v.quests) ||
    !v.quests.every(quest) ||
    !Array.isArray(v.activity) ||
    !v.activity.every(event)
  )
    return bad
  const data: SaveData = {
    schemaVersion: SCHEMA_VERSION,
    profile: { name: p.name, title: p.title, energy: p.energy },
    startingEnergy: v.startingEnergy,
    attributes: v.attributes,
    quests: v.quests,
    activity: v.activity,
  }
  return consistent(data) ? { ok: true, data } : bad
}
export function importSave(json: string): SaveResult {
  try {
    return validateSave(JSON.parse(json))
  } catch {
    return { ok: false, error: '无法读取 JSON，请检查文件格式。' }
  }
}
export function exportSave(save: SaveData): string {
  return JSON.stringify(save, null, 2)
}
