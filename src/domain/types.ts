export type BranchId = 'runtime' | 'system' | 'perf' | 'build' | 'arch' | 'ai'
export type Tier = 1 | 2 | 3 | 4
export interface Branch {
  id: BranchId
  name: string
  color: string
}
export interface EntryGuide {
  steps: [string, string, string, string, string]
  proofCriteria: string
  resources: { title: string; url: string }[]
}
export interface SkillNode {
  id: string
  branchId: BranchId
  tier: Tier
  name: string
  summary: string
  prerequisites: string[]
  entryGuide?: EntryGuide
  proofHint: string
}
export interface Chapter {
  id: string
  order: number
  title: string
  subtitle: string
  horizon: string
  identityShift: string
  bossChallenge: string
  proofSummary: string
  targetNodeIds: string[]
}
export type Destination =
  { kind: 'chapter'; chapterId: string } | { kind: 'node'; nodeId: string } | null
export type Steps = [boolean, boolean, boolean, boolean, boolean]
export interface NodeProgress {
  steps?: Steps
  evidence: string
  unlocked: boolean
  unlockedAt?: string
  updatedAt?: string
}
export type Progress = Partial<Record<string, NodeProgress>>
export interface SaveData {
  schemaVersion: 3
  progress: Progress
  destination: Destination
}
