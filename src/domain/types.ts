export type BranchId = 'core' | 'lang' | 'ui' | 'data' | 'arch'

export interface TreeBranch {
  id: BranchId
  name: string
  color: string
}

export interface SkillNode {
  id: string
  branchId: BranchId
  parentId: string | null
  relatedIds: string[]
  name: string
  summary: string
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
  schemaVersion: 6
  progress: Progress
  destination: Destination
}
