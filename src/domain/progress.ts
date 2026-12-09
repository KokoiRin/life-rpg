import type { NodeProgress, SkillLevel } from './types'

const maxNoteLength = 500

export function isSkillLevel(value: unknown): value is SkillLevel {
  return value === 0 || value === 1 || value === 2 || value === 3
}

export function normalizeNote(note: string): string {
  return Array.from(note.trim()).slice(0, maxNoteLength).join('').trimEnd()
}

export function setLevel(
  progress: NodeProgress | undefined,
  level: SkillLevel,
  now: string,
): NodeProgress {
  return { level, note: progress?.note ?? '', updatedAt: now }
}

export function setNote(
  progress: NodeProgress | undefined,
  note: string,
  now: string,
): NodeProgress {
  return { level: progress?.level ?? 0, note: normalizeNote(note), updatedAt: now }
}
