import type { NodeProgress, NodeStatus } from './types'

const maxNoteLength = 500

export function isNodeStatus(value: unknown): value is NodeStatus {
  return value === 'idle' || value === 'learning' || value === 'mastered'
}

export function normalizeNote(note: string): string {
  return Array.from(note.trim()).slice(0, maxNoteLength).join('').trimEnd()
}

export function setStatus(
  progress: NodeProgress | undefined,
  status: NodeStatus,
  now: string,
): NodeProgress {
  return { status, note: progress?.note ?? '', updatedAt: now }
}

export function setNote(
  progress: NodeProgress | undefined,
  note: string,
  now: string,
): NodeProgress {
  return { status: progress?.status ?? 'idle', note: normalizeNote(note), updatedAt: now }
}
