import { afterEach, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.resetModules()
})

it('awards quest XP once and restores the original stats when undone', async () => {
  vi.stubGlobal('localStorage', { getItem: () => null, setItem: vi.fn() })
  const { useRpgStore } = await import('./useRpgStore')
  const initial = useRpgStore.getState()
  const quest = initial.quests[0]
  const attribute = initial.attributes.find((stat) => stat.id === quest.attributeId)
  if (!attribute) throw new Error('Expected the demo quest to have a matching attribute')

  initial.toggleQuest(quest.id)
  const completed = useRpgStore.getState()
  expect(completed.quests.find((item) => item.id === quest.id)?.completed).toBe(true)
  expect(completed.attributes.find((stat) => stat.id === attribute.id)?.xp).toBe(
    attribute.xp + quest.xpReward,
  )

  completed.toggleQuest(quest.id)
  expect(useRpgStore.getState().attributes).toEqual(initial.attributes)
  expect(useRpgStore.getState().quests).toEqual(initial.quests)
})
