import { expect, it } from 'vitest'
import {
  branches,
  nodes,
  targetProfiles,
  tierDescriptions,
  tierNames,
  tiers,
  validateCatalog,
  type SkillNode,
  type TargetProfile,
} from '..'

it('matches the six branches and four tiers in the specification', () => {
  expect(branches.map(({ id, name, color }) => [id, name, color])).toEqual([
    ['runtime', '语言与运行时', '#0d9488'],
    ['ui', '界面与交互', '#2563eb'],
    ['data', '数据与排障', '#ea580c'],
    ['perf', '性能专项', '#d97706'],
    ['arch', '架构与工程', '#7c3aed'],
    ['leverage', 'AI 与杠杆', '#db2777'],
  ])
  expect(tiers).toEqual([1, 2, 3, 4])
  expect(tiers.map((tier) => tierNames[tier])).toEqual([
    '独立根基',
    '模块纵深',
    '系统攻坚',
    '团队引领',
  ])
  expect(tiers.every((tier) => tierDescriptions[tier].trim())).toBe(true)
})

it('preserves every named node, branch, tier, and direct prerequisite in catalog order', () => {
  expect(
    nodes.map(({ id, branchId, tier, name, prerequisites }) => [
      id,
      branchId,
      tier,
      name,
      ...prerequisites,
    ]),
  ).toEqual([
    ['kotlin', 'runtime', 1, 'Kotlin'],
    ['coroutines', 'runtime', 2, '协程与 Flow', 'kotlin'],
    ['concurrency', 'runtime', 2, '并发与线程', 'kotlin'],
    ['art-gc', 'runtime', 3, 'ART / GC', 'concurrency'],
    ['ndk', 'runtime', 3, 'NDK 底层', 'art-gc'],
    ['lifecycle', 'ui', 1, '生命周期'],
    ['view-draw', 'ui', 1, 'View 绘制', 'lifecycle'],
    ['recyclerview', 'ui', 2, '列表复用', 'view-draw'],
    ['compose', 'ui', 2, 'Compose', 'kotlin', 'lifecycle'],
    ['render-pipe', 'ui', 3, '渲染管线', 'view-draw', 'recyclerview'],
    ['network', 'data', 1, '网络请求'],
    ['local-db', 'data', 1, '本地存储'],
    ['image-cache', 'data', 2, '图片与缓存', 'network', 'view-draw'],
    ['debug-tools', 'data', 2, '调试排障', 'network', 'lifecycle'],
    ['memory-opt', 'data', 3, '内存治理', 'image-cache', 'art-gc'],
    ['stability', 'data', 3, '崩溃稳定性', 'memory-opt', 'debug-tools'],
    ['perfetto', 'perf', 2, 'Perfetto', 'debug-tools'],
    ['startup-opt', 'perf', 3, '启动优化', 'perfetto', 'lifecycle'],
    ['jank-opt', 'perf', 3, '卡顿治理', 'perfetto', 'render-pipe'],
    ['size-power', 'perf', 3, '包体与功耗', 'perfetto', 'gradle'],
    ['apm-system', 'perf', 4, 'APM 体系', 'startup-opt', 'jank-opt', 'stability'],
    ['app-arch', 'arch', 1, '应用架构'],
    ['gradle', 'arch', 1, 'Gradle'],
    ['mvvm-mvi', 'arch', 2, 'MVVM / MVI', 'app-arch', 'coroutines'],
    ['unit-test', 'arch', 2, '单元测试', 'mvvm-mvi'],
    ['modular', 'arch', 2, '模块化', 'app-arch', 'gradle'],
    ['build-speed', 'arch', 3, '构建提速', 'modular'],
    ['kmp', 'arch', 3, 'KMP 跨端', 'coroutines', 'modular'],
    ['ci-cd', 'arch', 3, 'CI / CD', 'modular', 'unit-test'],
    ['arch-evo', 'arch', 4, '架构演进', 'modular', 'kmp', 'build-speed'],
    ['ai-collab', 'leverage', 1, 'AI 协作'],
    ['tech-design', 'leverage', 2, '技术方案', 'mvvm-mvi'],
    ['on-device-ai', 'leverage', 3, '端侧 AI', 'ai-collab', 'perfetto'],
    ['cross-team', 'leverage', 3, '跨端推动', 'tech-design'],
    ['tech-owner', 'leverage', 4, '技术引领', 'cross-team', 'arch-evo'],
  ])
  expect(nodes).toHaveLength(35)
  expect(tiers.map((tier) => nodes.filter((node) => node.tier === tier).length)).toEqual([
    8, 11, 13, 3,
  ])
})

it('preserves the four target profiles and every explicit required level', () => {
  expect(
    targetProfiles.map(({ id, order, title, subtitle, requirements }) => [
      id,
      order,
      title,
      subtitle,
      requirements,
    ]),
  ).toEqual([
    [
      'solid-ic',
      1,
      '独立客户端研发',
      '能稳稳接住业务模块并独立交付',
      {
        kotlin: 2,
        coroutines: 2,
        lifecycle: 2,
        'view-draw': 1,
        recyclerview: 2,
        compose: 1,
        network: 2,
        'local-db': 2,
        'debug-tools': 2,
        'app-arch': 2,
        'mvvm-mvi': 2,
        'unit-test': 1,
        'ai-collab': 2,
      },
    ],
    [
      'perf-specialist',
      2,
      '性能与体验专家',
      '卡顿、启动、内存与崩溃的终结者',
      {
        kotlin: 2,
        concurrency: 2,
        'art-gc': 2,
        'view-draw': 2,
        recyclerview: 2,
        'render-pipe': 2,
        'image-cache': 2,
        'debug-tools': 2,
        'memory-opt': 2,
        stability: 2,
        perfetto: 3,
        'startup-opt': 2,
        'jank-opt': 3,
        'apm-system': 2,
      },
    ],
    [
      'arch-multiplatform',
      3,
      '架构与多端主力',
      '驾驭大工程、构建与跨端演进',
      {
        kotlin: 2,
        coroutines: 2,
        'app-arch': 3,
        gradle: 2,
        'mvvm-mvi': 2,
        'unit-test': 2,
        modular: 3,
        'build-speed': 2,
        kmp: 2,
        'ci-cd': 2,
        'arch-evo': 2,
        'tech-design': 2,
      },
    ],
    [
      'tech-owner',
      4,
      '技术方向 Owner',
      '定方案、带节奏、对产品结果负责',
      {
        'app-arch': 3,
        modular: 2,
        'arch-evo': 2,
        stability: 2,
        'ai-collab': 3,
        'tech-design': 3,
        'on-device-ai': 2,
        'cross-team': 3,
        'tech-owner': 2,
      },
    ],
  ])
  expect(targetProfiles.every(({ outcome }) => outcome.trim())).toBe(true)
  expect(validateCatalog(branches, nodes, targetProfiles)).toEqual([])
})

it('provides distinct Simplified Chinese guidance for all 105 transitions', () => {
  const copy = new Set<string>()
  for (const { id, summary, whyItMatters, transitions } of nodes) {
    expect(
      transitions.map(({ toLevel }) => toLevel),
      id,
    ).toEqual([1, 2, 3])
    const fields = [
      summary,
      whyItMatters,
      ...transitions.flatMap(({ criteria, commonTrap, practiceSlice }) => [
        criteria,
        commonTrap,
        practiceSlice,
      ]),
    ]
    for (const field of fields) {
      expect(field, id).toMatch(/\p{Script=Han}/u)
      expect(field.trim().length, id).toBeGreaterThan(10)
      expect(copy.has(field), id).toBe(false)
      copy.add(field)
    }
    for (const { practiceSlice } of transitions) {
      expect(practiceSlice, id).toMatch(/60 分钟|90 分钟|2 小时/)
    }
  }
})

const fixture = {
  id: 'first',
  branchId: 'runtime',
  tier: 1,
  name: '示例',
  prerequisites: [],
  summary: '',
  whyItMatters: '',
  transitions: [
    { toLevel: 1, criteria: '', commonTrap: '', practiceSlice: '' },
    { toLevel: 2, criteria: '', commonTrap: '', practiceSlice: '' },
    { toLevel: 3, criteria: '', commonTrap: '', practiceSlice: '' },
  ],
} satisfies SkillNode

it('reports duplicates, invalid bindings, bad requirement levels and malformed transitions', () => {
  const invalidTransitions: SkillNode = structuredClone(fixture)
  invalidTransitions.transitions.pop()
  const invalidProfile: TargetProfile = {
    id: 'target',
    order: 1,
    title: '',
    subtitle: '',
    outcome: '',
    requirements: { missing: 2 },
  }
  Reflect.set(invalidProfile.requirements, 'first', 0)
  expect(
    validateCatalog(
      [
        { id: 'ui', name: '', color: '' },
        { id: 'ui', name: '', color: '' },
      ],
      [
        { ...fixture, prerequisites: ['missing', 'missing'] },
        invalidTransitions,
        {
          ...fixture,
          id: 'out-of-order',
          transitions: [fixture.transitions[1], fixture.transitions[0], fixture.transitions[2]],
        },
      ],
      [invalidProfile, invalidProfile],
    ),
  ).toEqual(
    expect.arrayContaining([
      'Duplicate ID: ui',
      'Duplicate ID: first',
      'Duplicate ID: target',
      'Unknown branch for first: runtime',
      'Unknown prerequisite for first: missing',
      'Duplicate prerequisite for first: missing',
      'Expected transitions to Lv.1, Lv.2, Lv.3 in order for first',
      'Expected transitions to Lv.1, Lv.2, Lv.3 in order for out-of-order',
      'Unknown requirement for target: missing',
      'Invalid required level for target: first',
    ]),
  )
})

it('detects self cycles and cycles disconnected from a valid root', () => {
  expect(
    validateCatalog(
      branches,
      [
        fixture,
        { ...fixture, id: 'self', prerequisites: ['self'] },
        { ...fixture, id: 'other', prerequisites: ['third'] },
        { ...fixture, id: 'third', prerequisites: ['other'] },
      ],
      [],
    ),
  ).toEqual(['Cycle at self', 'Cycle at other'])
})
