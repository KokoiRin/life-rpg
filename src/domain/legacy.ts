import { toggleQuest } from './activity'
import { createSeed } from './seed'
import { integer, record, shortText, validateSave } from './storage'
import type { QuestItem, SaveData } from './types'

// The scaffold used Zustand's default version (0) and retained XP within the current level.
export function migrateLegacy(raw: unknown, now: string): SaveData | undefined {
  if (
    !record(raw) ||
    !record(raw.profile) ||
    !Array.isArray(raw.attributes) ||
    !Array.isArray(raw.quests)
  )
    return
  const profile = raw.profile
  if (
    !shortText(profile.name, 24) ||
    !shortText(profile.title, 40) ||
    !integer(profile.energy, 0, 100)
  )
    return
  const state = createSeed(now)
  state.activity = []
  state.quests = state.quests.filter((q) => !q.completed)
  state.profile = { name: profile.name, title: profile.title, energy: profile.energy }
  state.startingEnergy = profile.energy
  const completed: QuestItem[] = []
  for (const item of raw.attributes) {
    if (
      !record(item) ||
      !integer(item.level, 1) ||
      !integer(item.xpToNext, 1) ||
      !integer(item.xp, 0, item.xpToNext - 1)
    )
      return
    const attr = state.attributes.find((a) => a.id === item.id)
    if (!attr) return
    attr.totalXp = (item.level - 1) * item.xpToNext + item.xp
  }
  for (const item of raw.quests) {
    if (
      !record(item) ||
      !shortText(item.id, 128) ||
      !shortText(item.title, 64) ||
      !integer(item.xpReward, 1, 200) ||
      (item.kind !== 'main' && item.kind !== 'daily') ||
      typeof item.completed !== 'boolean'
    )
      return
    const attr = state.attributes.find((a) => a.id === item.attributeId)
    if (!attr || state.quests.some((q) => q.id === item.id)) return
    const quest: QuestItem = {
      id: item.id,
      title: item.title,
      attributeId: attr.id,
      domain: attr.domain,
      kind: item.kind,
      xpReward: item.xpReward,
      energyCost: 0,
      custom: false,
      createdAt: now,
      completed: false,
    }
    state.quests.push(quest)
    if (item.completed) {
      attr.totalXp -= quest.xpReward
      completed.push(quest)
    }
  }
  const result = completed.reduce((s, q) => toggleQuest(s, q.id, now), state)
  return validateSave(result).ok ? result : undefined
}
