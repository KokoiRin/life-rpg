import { describe, expect, it } from 'vitest'
import { branches, chapters, nodes, validateCatalog } from '..'
describe('career catalog', () => {
  it('binds exactly 38 skills to six branches and six complete chapters', () => {
    expect(branches.map((b) => b.id)).toEqual(['runtime', 'system', 'perf', 'build', 'arch', 'ai'])
    expect(nodes).toHaveLength(38)
    expect(validateCatalog(branches, nodes, chapters)).toEqual([])
    for (const branch of branches)
      expect(new Set(nodes.filter((n) => n.branchId === branch.id).map((n) => n.tier))).toEqual(
        new Set([1, 2, 3, 4]),
      )
    expect(chapters.map((c) => c.order)).toEqual([1, 2, 3, 4, 5, 6])
    for (const c of chapters) {
      expect(c.targetNodeIds.length).toBeGreaterThan(0)
      for (const v of [
        c.title,
        c.subtitle,
        c.horizon,
        c.identityShift,
        c.bossChallenge,
        c.proofSummary,
      ])
        expect(v.trim()).toBeTruthy()
    }
    for (const n of nodes) {
      expect(n.summary.trim()).toBeTruthy()
      expect(n.proofHint.trim()).toBeTruthy()
      expect(new Set(n.prerequisites).size).toBe(n.prerequisites.length)
    }
  })
  it('provides a specific five-step guide and three distinct official references for each entry', () => {
    const entries = nodes.filter((n) => n.entryGuide)
    expect(entries.map((n) => n.id)).toEqual([
      'kt-core',
      'jvm-mem',
      'components',
      'profiling',
      'gradle',
      'arch-pattern',
      'ai-dev',
    ])
    for (const n of nodes) expect(!!n.entryGuide).toBe(n.tier === 1)
    for (const { entryGuide: g, prerequisites } of entries) {
      expect(prerequisites).toEqual([])
      expect(new Set(g?.steps).size).toBe(5)
      expect(g?.steps.every((s) => s.trim().length > 8)).toBe(true)
      expect(g?.proofCriteria).toBeTruthy()
      expect(new Set(g?.resources.map((r) => r.url)).size).toBe(3)
      for (const r of g?.resources ?? []) {
        expect(r.title).toBeTruthy()
        expect(r.url).toMatch(
          /^https:\/\/(kotlinlang\.org|developer\.android\.com|source\.android\.com|perfetto\.dev|docs\.gradle\.org|docs\.github\.com|google\.github\.io)\//,
        )
      }
    }
  })
  it('detects duplicate IDs in every collection and rejects broken bindings', () => {
    for (const errors of [
      validateCatalog([...branches, branches[0]], nodes, chapters),
      validateCatalog(branches, [...nodes, nodes[0]], chapters),
      validateCatalog(branches, nodes, [...chapters, chapters[0]]),
    ])
      expect(errors.join()).toContain('Duplicate')
    expect(validateCatalog(branches.slice(1), nodes, chapters).join()).toContain('Unknown branch')
    const errors = validateCatalog(branches, nodes.slice(1), chapters).join()
    expect(errors).toContain('Unknown prerequisite')
    expect(errors).toContain('Unknown target')
  })
  it('rejects self-loops and multi-node cycles even outside chapter targets', () => {
    for (const p of ['kt-core', 'ndk-native'])
      expect(
        validateCatalog(
          branches,
          [{ ...nodes[0], prerequisites: [p] }, ...nodes.slice(1)],
          [],
        ).join(),
      ).toContain('Cycle')
  })
})
