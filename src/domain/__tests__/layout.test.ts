import { expect, it } from 'vitest'
import { computeTreeLayout, getChildrenIds, nodes, type SkillNode } from '..'

it('lays out 39 nodes within 1360 × 564 and assigns the 12 leaves slots in catalog order', () => {
  const { width, height, positions } = computeTreeLayout(nodes)
  expect({ width, height }).toEqual({ width: 1360, height: 564 })
  expect(Object.keys(positions)).toHaveLength(39)
  expect(positions['client-root']).toEqual({ x: 694, y: 44, depth: 0 })

  const leaves = nodes.filter(({ id }) => getChildrenIds(id, nodes).length === 0)
  expect(leaves.map(({ id }) => id)).toEqual([
    'kmp',
    'art-gc',
    'binder-ipc',
    'recyclerview',
    'jank-opt',
    'motion-ux',
    'background',
    'stability',
    'startup-opt',
    'unit-test',
    'build-speed',
    'tech-lead',
  ])
  for (const [i, { id }] of leaves.entries()) {
    expect(positions[id]).toEqual({ x: 64 + 112 * i, y: 508, depth: 4 })
  }
})

it('centers every parent over its first and last children and keeps nodes apart at each depth', () => {
  const { positions } = computeTreeLayout(nodes)
  const rowXs = new Map<number, Set<number>>()
  for (const { id } of nodes) {
    const { x, y, depth } = positions[id]
    const xs = rowXs.get(depth) ?? new Set<number>()
    expect(xs.has(x), id).toBe(false)
    xs.add(x)
    rowXs.set(depth, xs)
    expect(x).toBeGreaterThanOrEqual(64)
    expect(x).toBeLessThanOrEqual(1296)
    expect(y).toBe(44 + 116 * depth)

    const children = getChildrenIds(id, nodes)
    const first = children[0]
    const last = children.at(-1)
    if (first !== undefined && last !== undefined) {
      expect(x, id).toBe((positions[first].x + positions[last].x) / 2)
    }
  }
  expect([...rowXs.keys()]).toEqual([0, 1, 2, 3, 4])
  for (const xs of rowXs.values()) {
    const sorted = [...xs].sort((a, b) => a - b)
    for (let i = 1; i < sorted.length; i += 1) {
      expect(sorted[i] - sorted[i - 1]).toBeGreaterThanOrEqual(112)
    }
  }
})

it('returns exactly one edge per child, with its branch color key', () => {
  const { edges, positions } = computeTreeLayout(nodes)
  expect(edges).toHaveLength(38)
  expect(edges).toEqual(
    nodes.flatMap(({ id, parentId, branchId }) =>
      parentId === null ? [] : [{ from: parentId, to: id, branchId }],
    ),
  )
  for (const { from, to } of edges) {
    expect(positions[to].depth).toBe(positions[from].depth + 1)
  }
})

const root: SkillNode = {
  id: 'root',
  branchId: 'core',
  parentId: null,
  relatedIds: [],
  name: '起点',
  summary: '技能树起点。',
}

it('supports custom spacing, uneven depths and children that precede their parent', () => {
  const tree: readonly SkillNode[] = Object.freeze([
    { ...root, id: 'first', parentId: 'root' },
    { ...root, id: 'leaf', parentId: 'second' },
    { ...root, id: 'second', parentId: 'root' },
    root,
  ])
  const options = { leafGap: 20, levelGap: 30, padX: 10, padTop: 5, padBottom: 7 }
  const layout = computeTreeLayout(tree, options)
  expect(layout).toMatchObject({
    width: 40,
    height: 72,
    positions: {
      root: { x: 20, y: 5, depth: 0 },
      first: { x: 10, y: 35, depth: 1 },
      second: { x: 30, y: 35, depth: 1 },
      leaf: { x: 30, y: 65, depth: 2 },
    },
  })
  expect(computeTreeLayout(tree, options)).toEqual(layout)
  expect(computeTreeLayout(tree, { leafGap: 20 })).toMatchObject({ width: 148, height: 332 })
})

it('handles an empty tree and a root without children', () => {
  expect(computeTreeLayout([])).toEqual({ width: 0, height: 0, positions: {}, edges: [] })
  expect(computeTreeLayout([root])).toEqual({
    width: 128,
    height: 100,
    positions: { root: { x: 64, y: 44, depth: 0 } },
    edges: [],
  })
})
