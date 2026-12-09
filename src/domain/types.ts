export const SCHEMA_VERSION = 2
export type LifeDomain = 'career' | 'vitality'
export type QuestKind = 'main' | 'daily'
export interface PlayerProfile {
  name: string
  title: string
  energy: number
}
export interface SkillMilestone {
  id: string
  targetLevel: number
  title: string
  criteria: string
  completed: boolean
}
export interface AttributeStat {
  id: string
  name: string
  domain: LifeDomain
  description: string
  totalXp: number
  milestones: SkillMilestone[]
}
export interface QuestDraft {
  title: string
  attributeId: string
  kind: QuestKind
  xpReward: number
  energyCost: number
}
export interface QuestItem extends QuestDraft {
  id: string
  domain: LifeDomain
  custom: boolean
  completed: boolean
  createdAt: string
  completedAt?: string
}
interface EventBase {
  id: string
  at: string
  title: string
  xpDelta: number
  energyDelta: number
}
export type ActivityEvent = EventBase &
  (
    | { type: 'quest' | 'milestone'; sourceId: string; attributeId: string }
    | { type: 'level-up'; sourceId: string; attributeId: string; level: number }
    | { type: 'checkin'; energy: number; note: string }
  )
export interface SaveData {
  schemaVersion: typeof SCHEMA_VERSION
  profile: PlayerProfile
  startingEnergy: number
  attributes: AttributeStat[]
  quests: QuestItem[]
  activity: ActivityEvent[]
}
export interface Recommendation {
  questId: string
  headline: string
  reason: string
  tag: string
}
export type SaveResult = { ok: true; data: SaveData } | { ok: false; error: string }
