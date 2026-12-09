export type LifeDomain = 'career' | 'vitality'

export interface AttributeStat {
  id: string
  name: string
  domain: LifeDomain
  level: number
  xp: number
  xpToNext: number
  description: string
}

export interface QuestItem {
  id: string
  title: string
  domain: LifeDomain
  attributeId: string
  kind: 'main' | 'daily'
  xpReward: number
  completed: boolean
}

export interface PlayerProfile {
  name: string
  title: string
  energy: number
  maxEnergy: number
}
