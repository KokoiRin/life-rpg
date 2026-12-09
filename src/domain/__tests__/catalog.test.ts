import { describe, expect, it } from 'vitest'
import { branches, nodes, stages, tierNames, tiers, validateCatalog } from '..'

describe('v0.4 career catalog', () => {
  it('has five branches with exactly one node in each tier and the specified prerequisites', () => {
    expect(branches).toEqual([
      { id: 'runtime', name: '语言与异步', color: '#109c7b' },
      { id: 'ui', name: 'UI 与交互', color: '#2b7de9' },
      { id: 'stability', name: '数据与稳定', color: '#e67332' },
      { id: 'arch', name: '架构与多端', color: '#df558c' },
      { id: 'leverage', name: '效率与杠杆', color: '#d4941a' },
    ])
    expect(nodes).toHaveLength(20)
    expect(tiers).toEqual([1, 2, 3, 4])
    expect(Object.values(tierNames)).toEqual(['起步根基', '独当一面', '系统纵深', '引领演进'])
    for (const { id } of branches) {
      expect(nodes.filter((node) => node.branchId === id).map((node) => node.tier)).toEqual(tiers)
    }
    expect(Object.fromEntries(nodes.map((node) => [node.id, node.prerequisites]))).toEqual({
      'kotlin-core': [],
      'coroutines-flow': ['kotlin-core'],
      'concurrency-model': ['coroutines-flow'],
      'runtime-memory': ['concurrency-model'],
      'lifecycle-state': [],
      'list-ui': ['lifecycle-state', 'kotlin-core'],
      'render-jank': ['list-ui'],
      'design-motion': ['render-jank'],
      'network-cache': [],
      'local-storage': ['network-cache', 'coroutines-flow'],
      'profiling-debug': ['lifecycle-state', 'network-cache'],
      'crash-stability': ['profiling-debug', 'runtime-memory'],
      'app-architecture': [],
      'modular-build': ['app-architecture'],
      'kmp-multiplatform': ['coroutines-flow', 'modular-build'],
      'arch-evolution': ['kmp-multiplatform', 'modular-build'],
      'ai-workflow': [],
      'testing-delivery': ['ai-workflow', 'app-architecture'],
      'tech-expression': ['testing-delivery'],
      'direction-owner': ['tech-expression', 'arch-evolution'],
    })
    for (const { name, summary } of nodes) {
      expect(name.trim()).toBeTruthy()
      expect(summary.trim()).toBeTruthy()
    }
  })

  it('defines five ordered stages with the specified targets and readable copy', () => {
    expect(
      stages.map(({ id, order, title, targetNodeIds }) => [id, order, title, targetNodeIds]),
    ).toEqual([
      [
        'stage-1',
        1,
        '站稳脚跟',
        ['kotlin-core', 'lifecycle-state', 'network-cache', 'app-architecture'],
      ],
      [
        'stage-2',
        2,
        '独当一面',
        ['coroutines-flow', 'list-ui', 'local-storage', 'testing-delivery'],
      ],
      [
        'stage-3',
        3,
        '驾驭复杂',
        ['concurrency-model', 'render-jank', 'profiling-debug', 'modular-build'],
      ],
      [
        'stage-4',
        4,
        '架构破局',
        ['kmp-multiplatform', 'arch-evolution', 'crash-stability', 'tech-expression'],
      ],
      ['stage-5', 5, '引领方向', ['runtime-memory', 'design-motion', 'direction-owner']],
    ])
    for (const { subtitle, vision } of stages) {
      expect(subtitle.trim()).toBeTruthy()
      expect(vision.trim()).toBeTruthy()
    }
  })

  it('has global ID uniqueness, valid references, and no DAG cycles', () => {
    const ids = [...branches, ...nodes, ...stages].map(({ id }) => id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(validateCatalog(branches, nodes, stages)).toEqual([])
  })

  it('reports duplicate IDs, including IDs reused across collections', () => {
    const duplicates = validateCatalog(
      [...branches, ...branches.slice(0, 1)],
      [...nodes, ...nodes.slice(0, 1)],
      [
        ...stages,
        ...stages.slice(0, 1),
        ...stages.slice(0, 1).map((stage) => ({ ...stage, id: 'ui' })),
      ],
    )
    expect(duplicates).toEqual([
      'Duplicate ID: runtime',
      'Duplicate ID: kotlin-core',
      'Duplicate ID: stage-1',
      'Duplicate ID: ui',
    ])
  })

  it('reports missing branches, prerequisites, and stage targets', () => {
    const errors = validateCatalog(
      branches.filter(({ id }) => id !== 'ui'),
      nodes.slice(1),
      stages,
    )
    expect(errors).toEqual(
      expect.arrayContaining([
        'Unknown branch: ui',
        'Unknown prerequisite: kotlin-core',
        'Unknown target: kotlin-core',
      ]),
    )
  })

  it.each(['kotlin-core', 'concurrency-model'])(
    'detects a loop through %s without stage targets',
    (prerequisite) => {
      const cyclicNodes = nodes.map((node) =>
        node.id === 'kotlin-core' ? { ...node, prerequisites: [prerequisite] } : node,
      )
      expect(validateCatalog(branches, cyclicNodes, [])).toContain('Cycle at kotlin-core')
    },
  )
})
