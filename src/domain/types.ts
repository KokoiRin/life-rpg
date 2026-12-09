export type BranchId = 'runtime' | 'ui' | 'data' | 'perf' | 'arch' | 'leverage'
export type Tier = 1 | 2 | 3 | 4
export type SkillLevel = 0 | 1 | 2 | 3

export interface Branch {
  id: BranchId
  name: string
  color: string
}

export interface TransitionGuide {
  toLevel: 1 | 2 | 3
  criteria: string
  commonTrap: string
  practiceSlice: string
}

export interface SkillNode {
  id: string
  branchId: BranchId
  tier: Tier
  name: string
  summary: string
  whyItMatters: string
  prerequisites: string[]
  transitions: [TransitionGuide, TransitionGuide, TransitionGuide]
}

export interface TargetProfile {
  id: string
  order: number
  title: string
  subtitle: string
  outcome: string
  requirements: Record<string, 1 | 2 | 3>
}

export interface NodeProgress {
  level: SkillLevel
  note: string
  updatedAt?: string
}

export type Progress = Partial<Record<string, NodeProgress>>

export interface SaveData {
  schemaVersion: 7
  targetProfileId: string | null
  progress: Progress
}
