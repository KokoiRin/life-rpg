import { expect, it } from 'vitest'
import {
  buildAiCoachingBrief,
  computeGapPlan,
  computeSummary,
  emptySave,
  getAncestorIds,
  getDirectUnlockIds,
  nodes,
  targetProfiles,
  type Progress,
  type SkillLevel,
  type SkillNode,
  type TargetProfile,
} from '..'

function atLevel(level: SkillLevel) {
  return { level, note: '' }
}

it('finds transitive ancestors across branches and direct dependents in catalog order', () => {
  expect(getAncestorIds(['image-cache', 'recyclerview', 'unknown'], nodes)).toEqual(
    new Set(['network', 'view-draw', 'lifecycle']),
  )
  expect(getAncestorIds(['kotlin', 'coroutines'], nodes)).toEqual(new Set(['kotlin']))
  expect(getAncestorIds(['kotlin'], nodes)).toEqual(new Set())
  expect(getDirectUnlockIds('kotlin', nodes)).toEqual(['coroutines', 'concurrency', 'compose'])
  expect(getDirectUnlockIds('unknown', nodes)).toEqual([])
})

it('returns no plan for unset and unknown profiles', () => {
  expect(computeGapPlan(null, nodes, targetProfiles, {})).toBeNull()
  expect(computeGapPlan('missing', nodes, targetProfiles, {})).toBeNull()
})

it('gives a new save an actionable default plan and actual next-level guides', () => {
  const plan = computeGapPlan(emptySave().targetProfileId, nodes, targetProfiles, {})
  expect(plan).toMatchObject({ metCount: 0, totalRequired: 13, readinessPercent: 0 })
  expect(plan?.topBreakthroughs.map((item) => item.node.id)).toEqual([
    'kotlin',
    'lifecycle',
    'network',
  ])
  for (const item of plan?.topBreakthroughs ?? []) {
    expect(item).toMatchObject({
      currentLevel: 0,
      requiredLevel: 2,
      gap: 2,
      prereqsReady: true,
      reason: expect.stringContaining('Lv.1'),
    })
    expect(item.nextTransition).toBe(item.node.transitions[0])
  }
})

it('counts only met requirements, rounds readiness, and includes ancestor edges without counting them', () => {
  const progress = {
    kotlin: atLevel(3),
    'view-draw': atLevel(1),
    perfetto: atLevel(3),
    network: atLevel(3),
  }
  const plan = computeGapPlan('perf-specialist', nodes, targetProfiles, progress)
  expect(plan).toMatchObject({ metCount: 2, totalRequired: 14, readinessPercent: 14 })
  expect(plan?.requiredIds.has('network')).toBe(false)
  expect(plan?.requiredIds.has('lifecycle')).toBe(false)
  expect([...(plan?.highlightedEdgeKeys ?? [])]).toEqual(
    expect.arrayContaining([
      'lifecycle->view-draw',
      'network->image-cache',
      'debug-tools->perfetto',
      'render-pipe->jank-opt',
      'jank-opt->apm-system',
    ]),
  )
  expect(plan?.highlightedEdgeKeys.has('kotlin->coroutines')).toBe(false)
  expect(plan?.topBreakthroughs.some(({ node }) => node.id === 'network')).toBe(false)
})

function skill(id: string, tier: SkillNode['tier'], prerequisites: string[] = []): SkillNode {
  const template = nodes.find((node) => node.id === 'kotlin')
  if (!template) throw new Error('Missing fixture skill')
  return { ...template, id, tier, prerequisites, name: id }
}

function profile(requirements: TargetProfile['requirements']): TargetProfile {
  return { id: 'test', order: 1, title: '测试档案', subtitle: '', outcome: '练习', requirements }
}

it('ranks readiness before tier and tier before momentum, then prefers one step, larger gaps and catalog order', () => {
  const all = [
    skill('gate', 1),
    skill('blocked', 1, ['gate']),
    skill('second-in-spec', 2),
    skill('first-in-spec', 2),
    skill('big', 2),
    skill('two', 2),
    skill('one-step', 2),
    skill('high-tier', 3),
  ]
  const target = profile({
    'first-in-spec': 3,
    'second-in-spec': 3,
    'one-step': 3,
    blocked: 1,
    big: 3,
    two: 2,
    'high-tier': 1,
  })
  const progress = { 'one-step': atLevel(2) }
  const plan = computeGapPlan('test', all, [target], progress)
  expect(plan?.topBreakthroughs.map(({ node }) => node.id)).toEqual([
    'one-step',
    'second-in-spec',
    'first-in-spec',
  ])
  const next = plan?.topBreakthroughs[0]
  expect(next).toMatchObject({
    currentLevel: 2,
    requiredLevel: 3,
    gap: 1,
    reason: expect.stringContaining('即可达标'),
  })
  expect(next?.nextTransition).toBe(next?.node.transitions[2])

  const advanced = {
    ...progress,
    gate: atLevel(1),
    'one-step': atLevel(3),
    'first-in-spec': atLevel(3),
    'second-in-spec': atLevel(3),
  }
  const updated = computeGapPlan('test', all, [target], advanced)
  expect(updated?.topBreakthroughs.map(({ node }) => node.id)).toEqual(['blocked', 'big', 'two'])
})

it('checks only direct prerequisites at level 1 and attaches guidance for blocked items as fallback', () => {
  const all = [
    skill('grandparent', 1),
    skill('first', 2, ['grandparent']),
    skill('second', 1),
    skill('goal', 3, ['first', 'second']),
  ]
  const targets = [profile({ goal: 2 })]
  const progress: Progress = { first: atLevel(1), goal: atLevel(1) }
  const blocked = computeGapPlan('test', all, targets, progress)?.topBreakthroughs[0]
  expect(blocked).toMatchObject({
    prereqsReady: false,
    nextTransition: { toLevel: 2 },
    reason: expect.stringContaining('直接前置技能'),
  })
  expect(
    computeGapPlan('test', all, targets, { ...progress, second: atLevel(1) })?.topBreakthroughs[0]
      ?.prereqsReady,
  ).toBe(true)
})

it('returns full and empty readiness without inventing further recommendations', () => {
  const all = [skill('goal', 1)]
  expect(computeGapPlan('test', all, [profile({ goal: 2 })], { goal: atLevel(3) })).toMatchObject({
    readinessPercent: 100,
    metCount: 1,
    totalRequired: 1,
    topBreakthroughs: [],
  })
  expect(computeGapPlan('test', all, [profile({})], {})).toMatchObject({
    readinessPercent: 0,
    metCount: 0,
    totalRequired: 0,
    topBreakthroughs: [],
  })
})

it('summarizes level thresholds and independent note assets for catalog skills only', () => {
  expect(computeSummary(nodes, {})).toEqual({
    nodeCount: 35,
    touchedCount: 0,
    competentCount: 0,
    seniorCount: 0,
    assetCount: 0,
  })
  expect(
    computeSummary(nodes, {
      kotlin: { level: 3, note: ' ' },
      coroutines: { level: 2, note: '局部重试' },
      network: { level: 1, note: '' },
      gradle: { level: 0, note: '依赖选型' },
      missing: { level: 3, note: '不会被统计' },
    }),
  ).toEqual({ nodeCount: 35, touchedCount: 3, competentCount: 2, seniorCount: 1, assetCount: 2 })
})

it('builds a Chinese Markdown brief with strengths, ranked criteria, recent notes and an actionable prompt', () => {
  const save = {
    ...emptySave(),
    progress: {
      kotlin: { level: 2, note: '测过三个分支', updatedAt: '2026-01-01T00:00:00Z' },
      ndk: {
        level: 3,
        note: '符号已匹配\n下一次验证另一个 ABI',
        updatedAt: '2026-02-01T00:00:00Z',
      },
    },
  } satisfies ReturnType<typeof emptySave>
  const brief = buildAiCoachingBrief(save, nodes, targetProfiles)
  expect(brief).toContain('# 客户端能力差距简报')
  expect(brief).toContain('独立客户端研发（1 / 13 达标，8%）')
  expect(brief).toContain('Kotlin（Lv.2）、NDK 底层（Lv.3）')
  expect(brief).toContain('1. 生命周期：当前 Lv.0 → 目标 Lv.2')
  expect(brief).toContain('下一关（Lv.1）：能记录 Activity 和 Fragment')
  expect(brief.match(/^\d\. /gm)).toHaveLength(3)
  expect(brief.indexOf('符号已匹配')).toBeLessThan(brief.indexOf('测过三个分支'))
  expect(brief).toContain('  > 下一次验证另一个 ABI')
  expect(brief).toContain('结合我的实际工作，为下周安排')
})

it('handles briefs with no target, no strengths or notes, and fully met targets', () => {
  const blank = buildAiCoachingBrief(
    { ...emptySave(), targetProfileId: null },
    nodes,
    targetProfiles,
  )
  expect(blank).toContain('尚未选择目标档案')
  expect(blank).toContain('暂无 Lv.2 或 Lv.3')
  expect(blank).not.toContain('## 近期实践笔记')

  const complete = buildAiCoachingBrief(
    { ...emptySave(), targetProfileId: 'test', progress: { goal: atLevel(2) } },
    [skill('goal', 1)],
    [profile({ goal: 2 })],
  )
  expect(complete).toContain('1 / 1 达标，100%')
  expect(complete).toContain('目标要求已全部达标')
})
