import { expect, it } from 'vitest'
import {
  chapters,
  nodes,
  computeNavigationPlan,
  computeProgressSummary,
  getAncestorIds,
  getDirectUnlockIds,
  type Progress,
} from '..'
const earned = { evidence: '可复现的项目验证与复测记录', unlocked: true }
it('traverses across branches, unions overlapping targets, and keeps direct unlocks local', () => {
  expect(getAncestorIds(['jank', 'memory'], nodes)).toEqual(
    new Set(['profiling', 'render', 'components', 'jvm-mem']),
  )
  expect(getAncestorIds(['kt-core', 'missing'], nodes)).toEqual(new Set())
  expect(getDirectUnlockIds('components', nodes)).toEqual([
    'binder',
    'render',
    'proc-mem',
    'startup',
    'dynamic',
    'harmony',
  ])
})
it('highlights exactly the node path and edges, including same-tier prerequisites', () => {
  const plan = computeNavigationPlan({ kind: 'node', nodeId: 'jank' }, nodes, chapters, {})
  expect(plan.highlightedNodeIds).toEqual(new Set(['components', 'render', 'profiling', 'jank']))
  expect(plan.highlightedEdgeKeys).toEqual(
    new Set(['components->render', 'render->jank', 'profiling->jank']),
  )
  expect(plan.frontierNodeIds).toEqual(['components', 'profiling'])
  expect(plan.remainingCount).toBe(4)
})
it('unions chapter targets, advances only available frontier, and points at the first missing step', () => {
  const progress: Progress = {
    'jvm-mem': earned,
    'kt-core': { steps: [true, false, true, false, false], evidence: '', unlocked: false },
  }
  const plan = computeNavigationPlan(
    { kind: 'chapter', chapterId: 'ch-2' },
    nodes,
    chapters,
    progress,
  )
  expect(plan.highlightedNodeIds).toEqual(
    new Set(['jvm-mem', 'kt-core', 'concurrency', 'render', 'components', 'profiling']),
  )
  expect(plan.highlightedEdgeKeys).toEqual(
    new Set(['kt-core->concurrency', 'jvm-mem->concurrency', 'components->render']),
  )
  expect(plan.remainingCount).toBe(5)
  expect(plan.frontierNodeIds).toEqual(['kt-core', 'components', 'profiling'])
  expect(plan.nextStepHint).toContain('P1 建模')
})
it('asks for proof after five steps and then moves to higher-tier evidence', () => {
  const target = { kind: 'node', nodeId: 'binder' } as const
  const plan = (p: Progress) => computeNavigationPlan(target, nodes, chapters, p)
  expect(
    plan({ components: { steps: [true, true, true, true, true], evidence: '', unlocked: false } })
      .nextStepHint,
  ).toContain('补充证据点亮 T1')
  expect(plan({ components: earned })).toMatchObject({
    frontierNodeIds: ['binder'],
    remainingCount: 1,
    nextStepHint: expect.stringContaining('点亮 T2'),
  })
  expect(plan({ binder: earned }).frontierNodeIds).toEqual(['components'])
  expect(plan({ components: earned, binder: earned })).toMatchObject({
    frontierNodeIds: [],
    remainingCount: 0,
    nextStepHint: '路径已全部点亮',
  })
})
it('clears focus and distinguishes steps, evidence, touched branches and chapter completion', () => {
  expect(computeNavigationPlan(null, nodes, chapters, {})).toMatchObject({
    highlightedNodeIds: new Set(),
    highlightedEdgeKeys: new Set(),
    frontierNodeIds: [],
    remainingCount: 0,
  })
  const summary = computeProgressSummary(nodes, chapters, {
    'kt-core': { ...earned, steps: [true, true, true, true, true] },
    components: earned,
    'arch-pattern': earned,
    'ai-dev': { unlocked: false, evidence: '草稿' },
    gradle: { unlocked: false, evidence: '', steps: [false, false, false, false, false] },
  })
  expect(summary).toMatchObject({
    entryCount: 7,
    unlockedEntries: 3,
    nodeCount: 38,
    unlockedNodes: 3,
    completedSteps: 5,
    stepCount: 35,
    touchedBranches: 4,
    branchCount: 6,
    activeChapter: { id: 'ch-2' },
  })
  expect(
    computeProgressSummary(nodes, chapters, Object.fromEntries(nodes.map((n) => [n.id, earned])))
      .activeChapter?.id,
  ).toBe('ch-6')
})
