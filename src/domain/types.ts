export type ZoneId = 'foundation' | 'delivery' | 'specialization'

export type GroupId =
  | 'lang-async'
  | 'ui-system'
  | 'data-device'
  | 'dev-tooling'
  | 'engineering'
  | 'spec-perf'
  | 'spec-system'
  | 'spec-arch'
  | 'spec-leverage'

export type NodeKind = 'skill' | 'keystone' | 'capstone'

export interface SkillGroup {
  id: GroupId
  zone: ZoneId
  name: string
  tagline: string
  color: string
}

export interface SkillNode {
  id: string
  groupId: GroupId
  zone: ZoneId
  kind: NodeKind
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
  schemaVersion: 5
  progress: Progress
  destination: Destination
}
