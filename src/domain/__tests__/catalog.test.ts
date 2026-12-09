import { describe, expect, it } from 'vitest'
import { getAncestorIds, groups, nodes, stages, validateCatalog, zones, type ZoneId } from '..'

describe('v0.5 career catalog', () => {
  it('has the three specified zones, nine groups, and 16 / 5 / 18 nodes', () => {
    expect(zones).toEqual([
      { id: 'foundation', name: '开发地基' },
      { id: 'delivery', name: '工程闭环' },
      { id: 'specialization', name: '深水专精' },
    ])
    expect(groups.map(({ id, zone, name, color }) => [id, zone, name, color])).toEqual([
      ['lang-async', 'foundation', '语言与异步', '#109c7b'],
      ['ui-system', 'foundation', '界面与交互', '#2b7de9'],
      ['data-device', 'foundation', '数据与端侧', '#e67332'],
      ['dev-tooling', 'foundation', '研发工具', '#7e5bef'],
      ['engineering', 'delivery', '工程闭环', '#0f9d76'],
      ['spec-perf', 'specialization', '性能与稳定', '#e67332'],
      ['spec-system', 'specialization', '系统与底层', '#2b7de9'],
      ['spec-arch', 'specialization', '架构与多端', '#df558c'],
      ['spec-leverage', 'specialization', '杠杆与引领', '#d4941a'],
    ])
    expect(groups.every(({ tagline }) => tagline.trim().length > 0)).toBe(true)
    expect(nodes).toHaveLength(39)
    expect(zones.map(({ id }) => nodes.filter((node) => node.zone === id).length)).toEqual([
      16, 5, 18,
    ])
  })

  it('keeps the specified names and prerequisite links within each group', () => {
    const contents = groups.map(({ id }) =>
      nodes
        .filter((node) => node.groupId === id)
        .map(({ id, name, prerequisites }) => [id, name, prerequisites]),
    )

    expect(contents).toEqual([
      [
        ['kotlin', 'Kotlin', []],
        ['java-concurrency', 'Java 并发', []],
        ['coroutines', '协程', ['kotlin']],
        ['flow', 'Flow', ['coroutines']],
      ],
      [
        ['lifecycle', '生命周期', []],
        ['navigation', '导航与栈', ['lifecycle']],
        ['view-draw', 'View 绘制', ['lifecycle']],
        ['recyclerview', '列表复用', ['view-draw']],
        ['compose', 'Compose', ['kotlin', 'lifecycle']],
      ],
      [
        ['okhttp', '网络请求', ['coroutines']],
        ['local-db', '本地存储', ['coroutines']],
        ['image-cache', '图片加载', ['okhttp', 'view-draw']],
        ['work-manager', '后台任务', ['lifecycle', 'local-db']],
      ],
      [
        ['debug-tools', '调试排障', []],
        ['gradle-basics', 'Gradle', []],
        ['ai-collab', 'AI 协作', []],
      ],
      [
        ['mvvm-mvi', 'MVVM / MVI', ['flow', 'lifecycle', 'compose']],
        ['di', '依赖注入', ['mvvm-mvi']],
        ['unit-testing', '单元测试', ['mvvm-mvi', 'ai-collab']],
        ['release-ops', '灰度与监控', ['debug-tools', 'gradle-basics', 'okhttp']],
        ['independent-delivery', '独立交付', ['mvvm-mvi', 'di', 'unit-testing', 'release-ops']],
      ],
      [
        ['perfetto', 'Perfetto', ['independent-delivery']],
        ['startup-opt', '启动优化', ['perfetto']],
        ['jank-opt', '卡顿治理', ['perfetto', 'recyclerview']],
        ['memory-opt', '内存治理', ['perfetto', 'image-cache']],
        ['stability-system', '稳定性体系', ['startup-opt', 'jank-opt', 'memory-opt']],
      ],
      [
        ['handler-looper', 'Handler', ['independent-delivery', 'java-concurrency']],
        ['art-gc', 'ART / GC', ['handler-looper']],
        ['binder-ipc', 'Binder IPC', ['handler-looper']],
        ['ndk-native', 'NDK 底层', ['art-gc', 'binder-ipc']],
      ],
      [
        ['modularization', '模块化', ['independent-delivery', 'gradle-basics']],
        ['build-speed', '构建提速', ['modularization']],
        ['kmp-multi', 'KMP 跨端', ['modularization', 'flow']],
        ['ci-cd', 'CI / CD', ['modularization', 'unit-testing']],
        ['arch-evolution', '架构演进', ['build-speed', 'kmp-multi', 'ci-cd']],
      ],
      [
        ['tech-design', '技术方案', ['independent-delivery']],
        ['on-device-ai', '端侧 AI', ['independent-delivery', 'ai-collab']],
        ['cross-team', '跨端推动', ['tech-design']],
        ['tech-owner', '技术引领', ['cross-team', 'on-device-ai']],
      ],
    ])
    expect(nodes.every(({ summary }) => summary.endsWith('。'))).toBe(true)
  })

  it('has one delivery keystone and four capstones across the specialization groups', () => {
    expect(nodes.filter(({ kind }) => kind === 'skill')).toHaveLength(34)
    expect(nodes.filter(({ kind }) => kind === 'keystone')).toMatchObject([
      { id: 'independent-delivery', groupId: 'engineering', zone: 'delivery' },
    ])
    expect(nodes.filter(({ kind }) => kind === 'capstone')).toMatchObject([
      { id: 'stability-system', groupId: 'spec-perf', zone: 'specialization' },
      { id: 'ndk-native', groupId: 'spec-system', zone: 'specialization' },
      { id: 'arch-evolution', groupId: 'spec-arch', zone: 'specialization' },
      { id: 'tech-owner', groupId: 'spec-leverage', zone: 'specialization' },
    ])
    for (const { id } of nodes.filter(({ zone }) => zone === 'specialization')) {
      expect(getAncestorIds([id], nodes)).toContain('independent-delivery')
    }
  })

  it('defines the five ordered stages and their target nodes', () => {
    expect(
      stages.map(({ id, order, title, subtitle, targetNodeIds }) => [
        id,
        order,
        title,
        subtitle,
        targetNodeIds,
      ]),
    ).toEqual([
      [
        'stage-1',
        1,
        '入门上手',
        '跑通页面与数据链路',
        ['kotlin', 'lifecycle', 'recyclerview', 'okhttp', 'debug-tools'],
      ],
      ['stage-2', 2, '独立交付', '完整负责复杂业务模块', ['independent-delivery']],
      ['stage-3', 3, '性能攻坚', '让应用又快又稳不掉链子', ['stability-system']],
      ['stage-4', 4, '架构多端', '驾驭大工程与跨端演进', ['arch-evolution']],
      ['stage-5', 5, '深度引领', '底层纵深或方向 Owner', ['ndk-native', 'tech-owner']],
    ])
    expect(stages.every(({ vision }) => vision.endsWith('。'))).toBe(true)
  })
})

describe('catalog validation', () => {
  it('accepts the shipped catalog with valid links and zero DAG cycles', () => {
    expect(validateCatalog(groups, nodes, stages)).toEqual([])
  })

  it('reports duplicate IDs within and across collections', () => {
    expect(
      validateCatalog(
        [...groups, ...groups.slice(0, 1)],
        [...nodes, ...nodes.slice(0, 1)],
        [
          ...stages,
          ...stages.slice(0, 1),
          ...stages.slice(0, 1).map((stage) => ({ ...stage, id: 'lang-async' })),
        ],
      ),
    ).toEqual([
      'Duplicate ID: lang-async',
      'Duplicate ID: kotlin',
      'Duplicate ID: stage-1',
      'Duplicate ID: lang-async',
    ])
  })

  it('reports missing groups, prerequisites, and stage targets', () => {
    expect(
      validateCatalog(
        groups.filter(({ id }) => id !== 'engineering'),
        nodes.filter(({ id }) => id !== 'kotlin'),
        stages,
      ),
    ).toEqual(
      expect.arrayContaining([
        'Unknown group: engineering',
        'Unknown prerequisite: kotlin',
        'Unknown target: kotlin',
      ]),
    )
  })

  it('rejects unrecognized zones and nodes in a different zone than their group', () => {
    const unknownZone = 'unknown' as ZoneId
    expect(
      validateCatalog(
        groups.map((group) => (group.id === 'spec-arch' ? { ...group, zone: unknownZone } : group)),
        nodes.map((node) => {
          if (node.id === 'flow') return { ...node, zone: unknownZone }
          if (node.id === 'kotlin') return { ...node, zone: 'delivery' }
          return node
        }),
        stages,
      ),
    ).toEqual(
      expect.arrayContaining([
        'Unknown zone for group spec-arch: unknown',
        'Unknown zone for node flow: unknown',
        'Group zone mismatch for node kotlin: delivery vs foundation',
      ]),
    )
  })

  it.each(['kotlin', 'independent-delivery'])(
    'detects cycles from kotlin through %s even without stage targets',
    (prerequisite) => {
      const cyclicNodes = nodes.map((node) =>
        node.id === 'kotlin' ? { ...node, prerequisites: [prerequisite] } : node,
      )
      expect(validateCatalog(groups, cyclicNodes, [])).toContain('Cycle at kotlin')
    },
  )
})
