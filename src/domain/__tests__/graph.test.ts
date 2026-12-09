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

it('finds transitive ancestors across branches and deduplicates shared prerequisites', () => {
  expect(getAncestorIds(['local-storage', 'render-jank', 'list-ui'], nodes)).toEqual(
    new Set(['network-cache', 'coroutines-flow', 'kotlin-core', 'list-ui', 'lifecycle-state']),
  )
  expect(getAncestorIds(['kotlin-core', 'missing'], nodes)).toEqual(new Set())
})

it('finds immediate downstream nodes in catalog order', () => {
  expect(getDirectUnlockIds('coroutines-flow', nodes)).toEqual([
    'concurrency-model',
    'local-storage',
    'kmp-multiplatform',
  ])
  expect(getDirectUnlockIds('direction-owner', nodes)).toEqual([])
  expect(getDirectUnlockIds('missing', nodes)).toEqual([])
})

describe('navigation plans', () => {
  const destination = { kind: 'node', nodeId: 'local-storage' } as const

  it('highlights only the node and its prerequisites, with a hint for the first available skill', () => {
    expect(computeNavigationPlan(destination, nodes, stages, {})).toEqual({
      highlightedNodeIds: new Set([
        'kotlin-core',
        'coroutines-flow',
        'network-cache',
        'local-storage',
      ]),
      highlightedEdgeKeys: new Set([
        'kotlin-core->coroutines-flow',
        'network-cache->local-storage',
        'coroutines-flow->local-storage',
      ]),
      masteredCount: 0,
      remainingCount: 4,
      frontierNodeIds: ['kotlin-core', 'network-cache'],
      nextStepHint: '先看看「Kotlin 核心表达」',
    })
  })

  it('uses mastery to advance the frontier and counts only progress on the highlighted path', () => {
    const progress = {
      'kotlin-core': mastered,
      'coroutines-flow': learning,
      'network-cache': mastered,
      'runtime-memory': mastered,
    }
    expect(computeNavigationPlan(destination, nodes, stages, progress)).toMatchObject({
      masteredCount: 2,
      remainingCount: 2,
      frontierNodeIds: ['coroutines-flow'],
      nextStepHint: '先看看「协程与 Flow 异步流」',
    })
    expect(
      computeNavigationPlan(destination, nodes, stages, {
        ...progress,
        'coroutines-flow': mastered,
      }),
    ).toMatchObject({
      masteredCount: 3,
      remainingCount: 1,
      frontierNodeIds: ['local-storage'],
    })
    expect(
      computeNavigationPlan(destination, nodes, stages, {
        ...progress,
        'coroutines-flow': mastered,
        'local-storage': mastered,
      }),
    ).toMatchObject({
      masteredCount: 4,
      remainingCount: 0,
      frontierNodeIds: [],
      nextStepHint: '这条路上的节点都已掌握',
    })
  })

  it('keeps unfinished prerequisites in the path when the destination is already mastered', () => {
    expect(
      computeNavigationPlan(destination, nodes, stages, { 'local-storage': mastered }),
    ).toMatchObject({
      masteredCount: 1,
      remainingCount: 3,
      frontierNodeIds: ['kotlin-core', 'network-cache'],
    })
  })

  it('combines overlapping stage targets and their edges across branches', () => {
    expect(
      computeNavigationPlan({ kind: 'stage', stageId: 'stage-2' }, nodes, stages, {
        'kotlin-core': mastered,
        'network-cache': mastered,
        'lifecycle-state': mastered,
      }),
    ).toEqual({
      highlightedNodeIds: new Set([
        'kotlin-core',
        'coroutines-flow',
        'lifecycle-state',
        'list-ui',
        'network-cache',
        'local-storage',
        'app-architecture',
        'ai-workflow',
        'testing-delivery',
      ]),
      highlightedEdgeKeys: new Set([
        'kotlin-core->coroutines-flow',
        'lifecycle-state->list-ui',
        'kotlin-core->list-ui',
        'network-cache->local-storage',
        'coroutines-flow->local-storage',
        'ai-workflow->testing-delivery',
        'app-architecture->testing-delivery',
      ]),
      masteredCount: 3,
      remainingCount: 6,
      frontierNodeIds: ['coroutines-flow', 'list-ui', 'app-architecture', 'ai-workflow'],
      nextStepHint: '先看看「协程与 Flow 异步流」',
    })
  })

  const unavailable: Destination[] = [
    null,
    { kind: 'node', nodeId: 'missing' },
    { kind: 'stage', stageId: 'missing' },
  ]
  it.each(unavailable)('offers a destination prompt for %j', (target) => {
    expect(computeNavigationPlan(target, nodes, stages, { 'kotlin-core': mastered })).toEqual({
      highlightedNodeIds: new Set(),
      highlightedEdgeKeys: new Set(),
      masteredCount: 0,
      remainingCount: 0,
      frontierNodeIds: [],
      nextStepHint: '选一个阶段或技能，看看可以从哪里开始',
    })
  })

  it('reports unfinished work when a custom path has no reachable frontier', () => {
    const incompleteCatalog = nodes.filter((node) => node.id !== 'kotlin-core')
    expect(
      computeNavigationPlan(
        { kind: 'node', nodeId: 'coroutines-flow' },
        incompleteCatalog,
        stages,
        {},
      ),
    ).toMatchObject({
      highlightedNodeIds: new Set(['coroutines-flow']),
      highlightedEdgeKeys: new Set(),
      masteredCount: 0,
      remainingCount: 1,
      frontierNodeIds: [],
      nextStepHint: '可以回头看看这条路的前置技能',
    })
  })
})

describe('progress summary', () => {
  it('counts mastered and learning catalog nodes and selects the first unfinished stage', () => {
    expect(computeProgressSummary(nodes, stages, {})).toEqual({
      nodeCount: 20,
      masteredCount: 0,
      learningCount: 0,
      activeStage: stages[0],
    })
    expect(
      computeProgressSummary(nodes, stages, {
        'kotlin-core': mastered,
        'lifecycle-state': mastered,
        'network-cache': mastered,
        'app-architecture': mastered,
        'coroutines-flow': learning,
        'list-ui': { status: 'idle', note: '稍后练习' },
        'direction-owner': mastered,
        'removed-node': learning,
      }),
    ).toEqual({
      nodeCount: 20,
      masteredCount: 5,
      learningCount: 1,
      activeStage: stages[1],
    })
  })

  it('keeps the final stage active after completion and handles an empty catalog', () => {
    const progress = Object.fromEntries(nodes.map((node) => [node.id, mastered]))
    expect(computeProgressSummary(nodes, stages, progress)).toEqual({
      nodeCount: 20,
      masteredCount: 20,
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
