export type BranchId = 'runtime' | 'ui' | 'stability' | 'arch' | 'leverage'
export type Tier = 1 | 2 | 3 | 4

export interface Branch {
  id: BranchId
  name: string
  color: string
}

export interface SkillNode {
  id: string
  branchId: BranchId
  tier: Tier
  name: string
  summary: string
  prerequisites: string[]
}

export interface CareerStage {
  id: string
  order: number
  title: string
  subtitle: string
  vision: string
  targetNodeIds: string[]
}

export type Destination =
  { kind: 'node'; nodeId: string } | { kind: 'stage'; stageId: string } | null

export type NodeStatus = 'idle' | 'learning' | 'mastered'

export interface NodeProgress {
  status: NodeStatus
  note: string
  updatedAt?: string
}

export type Progress = Partial<Record<string, NodeProgress>>

export interface SaveData {
  schemaVersion: 4
  progress: Progress
  destination: Destination
}
