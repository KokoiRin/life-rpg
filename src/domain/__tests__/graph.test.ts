import { describe, expect, it } from 'vitest'
import {
  branches,
  computeNavigationPlan,
  computeProgressSummary,
  getAncestorIds,
  getChildrenIds,
  nodes,
  stages,
  validateCatalog,
  type Destination,
  type NodeProgress,
  type SkillNode,
} from '..'

const mastered: NodeProgress = { status: 'mastered', note: '' }
const learning: NodeProgress = { status: 'learning', note: '' }

function withNode(id: string, changes: Partial<SkillNode>): SkillNode[] {
  return nodes.map((node) => (node.id === id ? { ...node, ...changes } : node))
}

describe('catalog validation', () => {
  it('rejects repeated branch, node and stage IDs', () => {
    expect(
      validateCatalog(
        [...branches, ...branches.filter(({ id }) => id === 'core')],
        [...nodes, ...nodes.filter(({ id }) => id === 'kotlin')],
        [...stages, ...stages.filter(({ id }) => id === 'stage-5')],
      ),
    ).toEqual(
      expect.arrayContaining([
        'Duplicate ID: core',
        'Duplicate ID: kotlin',
        'Duplicate ID: stage-5',
      ]),
    )
  })

  it('rejects ID collisions across record types', () => {
    const collisions = withNode('tech-lead', { id: 'core' }).map((node) =>
      node.id === 'kmp' ? { ...node, id: 'stage-1' } : node,
    )
    expect(validateCatalog(branches, collisions, stages)).toEqual(
      expect.arrayContaining(['Duplicate ID: core', 'Duplicate ID: stage-1']),
    )
  })

  it('requires exactly one root', () => {
    expect(validateCatalog(branches, [], [])).toContain('Expected exactly one root, found 0')
    expect(validateCatalog(branches, withNode('kotlin', { parentId: null }), stages)).toContain(
      'Expected exactly one root, found 2',
    )
  })

  it('rejects unknown parent, branch, related node and stage target references', () => {
    const incomplete = withNode('kotlin', { parentId: 'missing', relatedIds: ['missing'] })
    const missingBranch = branches.filter(({ id }) => id !== 'lang')
    const invalidStages = stages.map((stage) => ({ ...stage, targetNodeIds: ['missing'] }))
    expect(validateCatalog(missingBranch, incomplete, invalidStages)).toEqual(
      expect.arrayContaining([
        'Unknown branch for kotlin: lang',
        'Unknown parent for kotlin: missing',
        'Unknown related node for kotlin: missing',
        'Unknown target for stage-1: missing',
        'Node is disconnected from the root: kotlin',
        'Node is disconnected from the root: flow',
      ]),
    )
  })

  it('rejects self-related links and allows reciprocal links between distinct nodes', () => {
    expect(validateCatalog(branches, nodes, stages)).toEqual([])
    const invalid = withNode('flow', { relatedIds: ['flow'] })
    expect(validateCatalog(branches, invalid, stages)).toEqual(['Self-related node: flow'])
  })

  it.each(['kotlin', 'coroutines'])('detects a disconnected cycle via %s', (parentId) => {
    const cycle = withNode('kotlin', { parentId })
    expect(validateCatalog(branches, cycle, stages)).toEqual(
      expect.arrayContaining([
        expect.stringMatching(/^Cycle at /),
        'Node is disconnected from the root: kotlin',
        'Node is disconnected from the root: kmp',
      ]),
    )
  })
})

it('follows parent chains, deduplicates shared ancestors and excludes unrelated links', () => {
  expect(getAncestorIds(['kmp', 'binder-ipc', 'art-gc', 'kmp'], nodes)).toEqual(
    new Set(['flow', 'coroutines', 'kotlin', 'client-root', 'handler', 'java-core', 'concurrency']),
  )
  expect(getAncestorIds(['client-root', 'missing'], nodes)).toEqual(new Set())
  expect(getAncestorIds(['flow', 'coroutines'], nodes)).toEqual(
    new Set(['coroutines', 'kotlin', 'client-root']),
  )
})

it('finds only direct children in catalog order', () => {
  expect(getChildrenIds('client-root', nodes)).toEqual([
    'kotlin',
    'lifecycle',
    'network',
    'app-arch',
  ])
  expect(getChildrenIds('network', nodes)).toEqual(['local-db', 'image-cache', 'debug-tools'])
  expect(getChildrenIds('tech-lead', nodes)).toEqual([])
  expect(getChildrenIds('missing', nodes)).toEqual([])
})

describe('navigation plans', () => {
  const destination = { kind: 'node', nodeId: 'startup-opt' } as const
  const path = ['client-root', 'network', 'debug-tools', 'perfetto', 'startup-opt']

  it('highlights the path to a node with only parent-child edges', () => {
    expect(computeNavigationPlan(destination, nodes, stages, {})).toEqual({
      highlightedNodeIds: new Set(path),
      highlightedEdgeKeys: new Set([
        'client-root->network',
        'network->debug-tools',
        'debug-tools->perfetto',
        'perfetto->startup-opt',
      ]),
      masteredCount: 0,
      remainingCount: 5,
      frontierNodeIds: ['client-root'],
      nextStepHint: '先看看「客户端」',
    })
  })

  it('moves the frontier after mastery and counts only progress along the path', () => {
    const progress = {
      'client-root': mastered,
      network: mastered,
      'debug-tools': learning,
      stability: mastered,
    }
    expect(computeNavigationPlan(destination, nodes, stages, progress)).toMatchObject({
      masteredCount: 2,
      remainingCount: 3,
      frontierNodeIds: ['debug-tools'],
      nextStepHint: '先看看「调试排障」',
    })

    const completed = Object.fromEntries(path.map((id) => [id, mastered]))
    expect(computeNavigationPlan(destination, nodes, stages, completed)).toMatchObject({
      masteredCount: 5,
      remainingCount: 0,
      frontierNodeIds: [],
      nextStepHint: '这条路上的节点都已掌握',
    })
  })

  it('deduplicates a stage target that also serves as another target’s parent', () => {
    expect(
      computeNavigationPlan({ kind: 'stage', stageId: 'stage-1' }, nodes, stages, {
        'client-root': mastered,
        network: mastered,
      }),
    ).toEqual({
      highlightedNodeIds: new Set(['client-root', 'kotlin', 'lifecycle', 'network', 'debug-tools']),
      highlightedEdgeKeys: new Set([
        'client-root->kotlin',
        'client-root->lifecycle',
        'client-root->network',
        'network->debug-tools',
      ]),
      masteredCount: 2,
      remainingCount: 3,
      frontierNodeIds: ['kotlin', 'lifecycle', 'debug-tools'],
      nextStepHint: '先看看「Kotlin」',
    })
  })

  it('combines multi-branch targets without drawing related links between highlighted nodes', () => {
    const plan = computeNavigationPlan({ kind: 'stage', stageId: 'stage-2' }, nodes, stages, {
      'client-root': mastered,
      kotlin: mastered,
      lifecycle: mastered,
    })
    expect(plan).toMatchObject({
      masteredCount: 3,
      remainingCount: 13,
      frontierNodeIds: ['coroutines', 'view-draw', 'compose', 'network', 'app-arch'],
      nextStepHint: '先看看「协程」',
    })
    expect(plan.highlightedNodeIds).toContain('flow')
    expect(plan.highlightedNodeIds).toContain('mvvm-mvi')
    expect(plan.highlightedEdgeKeys).toContain('app-arch->mvvm-mvi')
    expect(plan.highlightedEdgeKeys).not.toContain('flow->mvvm-mvi')
    expect(plan.highlightedEdgeKeys).not.toContain('mvvm-mvi->flow')
    expect(plan.highlightedEdgeKeys.size).toBe(15)
  })

  it('keeps unfinished ancestors in the path even when the destination is mastered', () => {
    expect(
      computeNavigationPlan({ kind: 'node', nodeId: 'flow' }, nodes, stages, { flow: mastered }),
    ).toMatchObject({
      highlightedNodeIds: new Set(['client-root', 'kotlin', 'coroutines', 'flow']),
      masteredCount: 1,
      remainingCount: 3,
      frontierNodeIds: ['client-root'],
    })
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

  it('reports unfinished work when the path has a missing parent', () => {
    const incomplete = nodes.filter((node) => node.id !== 'kotlin')
    expect(
      computeNavigationPlan({ kind: 'node', nodeId: 'coroutines' }, incomplete, stages, {}),
    ).toEqual({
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
        network: mastered,
        'debug-tools': mastered,
        'tech-lead': mastered,
        coroutines: learning,
        gradle: { status: 'idle', note: '稍后练习' },
        'removed-node': learning,
      }),
    ).toEqual({
      nodeCount: 39,
      masteredCount: 5,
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
