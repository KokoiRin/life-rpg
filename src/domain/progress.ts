import type { NodeProgress, SkillNode, Steps } from './types'
export function emptySteps(): Steps {
  return [false, false, false, false, false]
}
export function newProgress(node: SkillNode): NodeProgress {
  return { evidence: '', unlocked: false, ...(node.entryGuide && { steps: emptySteps() }) }
}
export function unlockError(node: SkillNode, progress: NodeProgress): string | null {
  if (node.entryGuide && !progress.steps?.every(Boolean)) return '请先完成 P0–P4 的五个步骤。'
  if (Array.from(progress.evidence.trim()).length < 8)
    return '请写下至少 8 个字的具体证据，例如产物、复测结果或收获。'
  return null
}
export function undoUnlock(progress: NodeProgress, now: string): NodeProgress {
  const next = { ...progress, unlocked: false, updatedAt: now }
  delete next.unlockedAt
  return next
}
export function toggleStep(
  node: SkillNode,
  progress: NodeProgress,
  index: number,
  now: string,
): NodeProgress {
  if (!node.entryGuide || !Number.isInteger(index) || index < 0 || index > 4) return progress
  const steps: Steps = [...(progress.steps ?? emptySteps())]
  steps[index] = !steps[index]
  return { ...(progress.unlocked ? undoUnlock(progress, now) : progress), steps, updatedAt: now }
}
export function recordProof(
  node: SkillNode,
  progress: NodeProgress,
  evidence: string,
  now: string,
): NodeProgress | string {
  const next = { ...progress, evidence: evidence.trim() }
  return (
    unlockError(node, next) ?? {
      ...next,
      unlocked: true,
      unlockedAt: progress.unlockedAt ?? now,
      updatedAt: now,
    }
  )
}
