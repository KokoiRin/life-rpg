import { describe, expect, it } from 'vitest'
import {
  computeNavigationPlan,
  computeProgressSummary,
  getAncestorIds,
  getDirectUnlockIds,
  nodes,
  stages,
  type Destination,
  type NodeProgress,
} from '..'

const mastered: NodeProgress = { status: 'mastered', note: '' }
const learning: NodeProgress = { status: 'learning', note: '' }

const deliveryNodeIds = [
  'kotlin',
  'coroutines',
  'flow',
  'lifecycle',
  'compose',
  'okhttp',
  'debug-tools',
  'gradle-basics',
  'ai-collab',
  'mvvm-mvi',
  'di',
  'unit-testing',
  'release-ops',
  'independent-delivery',
]

it('finds transitive ancestors through the keystone and deduplicates shared prerequisites', () => {
  expect(getAncestorIds(['ndk-native', 'tech-owner'], nodes)).toEqual(
    new Set([
      ...deliveryNodeIds,
      'java-concurrency',
      'handler-looper',
      'art-gc',
      'binder-ipc',
      'tech-design',
      'cross-team',
      'on-device-ai',
    ]),
  )
  expect(getAncestorIds(['kotlin', 'missing'], nodes)).toEqual(new Set())
})

it('finds only immediate downstream nodes in catalog order', () => {
  expect(getDirectUnlockIds('independent-delivery', nodes)).toEqual([
    'perfetto',
    'handler-looper',
    'modularization',
    'tech-design',
    'on-device-ai',
  ])
  expect(getDirectUnlockIds('tech-owner', nodes)).toEqual([])
  expect(getDirectUnlockIds('missing', nodes)).toEqual([])
})

describe('navigation plans', () => {
  it('highlights the keystone path into a specialization, including the exact prerequisite edges', () => {
    expect(computeNavigationPlan({ kind: 'node', nodeId: 'perfetto' }, nodes, stages, {})).toEqual({
      highlightedNodeIds: new Set([...deliveryNodeIds, 'perfetto']),
      highlightedEdgeKeys: new Set([
        'kotlin->coroutines',
        'coroutines->flow',
        'kotlin->compose',
        'lifecycle->compose',
        'coroutines->okhttp',
        'flow->mvvm-mvi',
        'lifecycle->mvvm-mvi',
        'compose->mvvm-mvi',
        'mvvm-mvi->di',
        'mvvm-mvi->unit-testing',
        'ai-collab->unit-testing',
        'debug-tools->release-ops',
        'gradle-basics->release-ops',
        'okhttp->release-ops',
        'mvvm-mvi->independent-delivery',
        'di->independent-delivery',
        'unit-testing->independent-delivery',
        'release-ops->independent-delivery',
        'independent-delivery->perfetto',
      ]),
      masteredCount: 0,
      remainingCount: 15,
      frontierNodeIds: ['kotlin', 'lifecycle', 'debug-tools', 'gradle-basics', 'ai-collab'],
      nextStepHint: '先看看「Kotlin」',
    })
  })

  it('moves the frontier from the keystone to specialization and counts only path progress', () => {
    const destination = { kind: 'node', nodeId: 'perfetto' } as const
    const progress = {
      ...Object.fromEntries(deliveryNodeIds.map((id) => [id, mastered])),
      'independent-delivery': learning,
      'java-concurrency': mastered,
    }
    expect(computeNavigationPlan(destination, nodes, stages, progress)).toMatchObject({
      masteredCount: 13,
      remainingCount: 2,
      frontierNodeIds: ['independent-delivery'],
      nextStepHint: '先看看「独立交付」',
    })
    expect(
      computeNavigationPlan(destination, nodes, stages, {
        ...progress,
        'independent-delivery': mastered,
      }),
    ).toMatchObject({
      masteredCount: 14,
      remainingCount: 1,
      frontierNodeIds: ['perfetto'],
      nextStepHint: '先看看「Perfetto」',
    })
    expect(
      computeNavigationPlan(destination, nodes, stages, {
        ...progress,
        'independent-delivery': mastered,
        perfetto: mastered,
      }),
    ).toMatchObject({
      masteredCount: 15,
      remainingCount: 0,
      frontierNodeIds: [],
      nextStepHint: '这条路上的节点都已掌握',
    })
  })

  it('keeps unfinished prerequisites in the path when the destination is already mastered', () => {
    expect(
      computeNavigationPlan({ kind: 'node', nodeId: 'flow' }, nodes, stages, { flow: mastered }),
    ).toMatchObject({
      highlightedNodeIds: new Set(['kotlin', 'coroutines', 'flow']),
      masteredCount: 1,
      remainingCount: 2,
      frontierNodeIds: ['kotlin'],
    })
  })

  it('joins the stage-5 targets across two specialization groups without double-counting delivery', () => {
    const progress = Object.fromEntries(deliveryNodeIds.map((id) => [id, mastered]))
    const plan = computeNavigationPlan(
      { kind: 'stage', stageId: 'stage-5' },
      nodes,
      stages,
      progress,
    )

    expect(plan).toMatchObject({
      highlightedNodeIds: new Set([
        ...deliveryNodeIds,
        'java-concurrency',
        'handler-looper',
        'art-gc',
        'binder-ipc',
        'ndk-native',
        'tech-design',
        'on-device-ai',
        'cross-team',
        'tech-owner',
      ]),
      masteredCount: 14,
      remainingCount: 9,
      frontierNodeIds: ['java-concurrency', 'tech-design', 'on-device-ai'],
    })
    expect(plan.highlightedEdgeKeys.size).toBe(30)
    expect(plan.highlightedEdgeKeys).toContain('independent-delivery->handler-looper')
    expect(plan.highlightedEdgeKeys).toContain('independent-delivery->tech-design')
    expect(plan.highlightedEdgeKeys).toContain('binder-ipc->ndk-native')
    expect(plan.highlightedEdgeKeys).toContain('on-device-ai->tech-owner')
  })

  const unavailable: Destination[] = [
    null,
    { kind: 'node', nodeId: 'missing' },
    { kind: 'stage', stageId: 'missing' },
  ]
  it.each(unavailable)('offers a destination prompt for %j', (target) => {
    expect(computeNavigationPlan(target, nodes, stages, { kotlin: mastered })).toEqual({
      highlightedNodeIds: new Set(),
      highlightedEdgeKeys: new Set(),
      masteredCount: 0,
      remainingCount: 0,
      frontierNodeIds: [],
      nextStepHint: '选一个阶段或技能，看看可以从哪里开始',
    })
  })

  it('reports unfinished work when a custom path has no reachable frontier', () => {
    const incompleteCatalog = nodes.filter((node) => node.id !== 'kotlin')
    expect(
      computeNavigationPlan({ kind: 'node', nodeId: 'coroutines' }, incompleteCatalog, stages, {}),
    ).toMatchObject({
      highlightedNodeIds: new Set(['coroutines']),
      highlightedEdgeKeys: new Set(),
      masteredCount: 0,
      remainingCount: 1,
      frontierNodeIds: [],
      nextStepHint: '可以回头看看这条路的前置技能',
    })
  })
})

describe('progress summary', () => {
  it('counts known statuses and selects the first stage with unfinished targets', () => {
    expect(computeProgressSummary(nodes, stages, {})).toEqual({
      nodeCount: 39,
      masteredCount: 0,
      learningCount: 0,
      activeStage: stages[0],
    })
    expect(
      computeProgressSummary(nodes, stages, {
        kotlin: mastered,
        lifecycle: mastered,
        recyclerview: mastered,
        okhttp: mastered,
        'debug-tools': mastered,
        coroutines: learning,
        'independent-delivery': { status: 'idle', note: '稍后练习' },
        'tech-owner': mastered,
        'removed-node': learning,
      }),
    ).toEqual({
      nodeCount: 39,
      masteredCount: 6,
      learningCount: 1,
      activeStage: stages[1],
    })
  })

  it('keeps the final stage active after completion and handles an empty catalog', () => {
    const progress = Object.fromEntries(nodes.map((node) => [node.id, mastered]))
    expect(computeProgressSummary(nodes, stages, progress)).toEqual({
      nodeCount: 39,
      masteredCount: 39,
      learningCount: 0,
      activeStage: stages.at(-1),
    })
    expect(computeProgressSummary([], [], progress)).toEqual({
      nodeCount: 0,
      masteredCount: 0,
      learningCount: 0,
      activeStage: undefined,
    })
  })
})
