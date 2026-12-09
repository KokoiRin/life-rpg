import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AttributeStat, PlayerProfile, QuestItem } from '../types/rpg'

interface RpgState {
  profile: PlayerProfile
  attributes: AttributeStat[]
  quests: QuestItem[]
  toggleQuest: (questId: string) => void
  resetDemo: () => void
}

const initialProfile: PlayerProfile = {
  name: 'Player 01',
  title: '新手村探索者',
  energy: 75,
  maxEnergy: 100,
}

const initialAttributes: AttributeStat[] = [
  {
    id: 'core-skill',
    name: '专业技能',
    domain: 'career',
    level: 1,
    xp: 20,
    xpToNext: 100,
    description: '核心职业硬实力与问题解决能力',
  },
  {
    id: 'leverage',
    name: '杠杆能力',
    domain: 'career',
    level: 1,
    xp: 10,
    xpToNext: 100,
    description: '表达沟通、工具提效与结构化思考',
  },
  {
    id: 'recovery',
    name: '恢复力',
    domain: 'vitality',
    level: 1,
    xp: 35,
    xpToNext: 100,
    description: '睡眠节律与日常精力恢复质量',
  },
  {
    id: 'fitness',
    name: '体能值',
    domain: 'vitality',
    level: 1,
    xp: 15,
    xpToNext: 100,
    description: '心肺耐力、力量与身体状态',
  },
]

const initialQuests: QuestItem[] = [
  {
    id: 'q-1',
    title: '初始化你的第一个职业主线目标',
    domain: 'career',
    attributeId: 'core-skill',
    kind: 'main',
    xpReward: 40,
    completed: false,
  },
  {
    id: 'q-2',
    title: '今晚在目标时间前放下手机准备入睡',
    domain: 'vitality',
    attributeId: 'recovery',
    kind: 'daily',
    xpReward: 25,
    completed: false,
  },
]

export const useRpgStore = create<RpgState>()(
  persist(
    (set) => ({
      profile: initialProfile,
      attributes: initialAttributes,
      quests: initialQuests,

      toggleQuest: (questId) =>
        set((state) => {
          const target = state.quests.find((q) => q.id === questId)
          if (!target) return state

          const nextCompleted = !target.completed
          const delta = nextCompleted ? target.xpReward : -target.xpReward

          const attributes = state.attributes.map((attr) => {
            if (attr.id !== target.attributeId) return attr
            let xp = attr.xp + delta
            let level = attr.level
            while (xp >= attr.xpToNext) {
              xp -= attr.xpToNext
              level += 1
            }
            while (xp < 0 && level > 1) {
              level -= 1
              xp += attr.xpToNext
            }
            return { ...attr, level, xp: Math.max(0, xp) }
          })

          const quests = state.quests.map((q) =>
            q.id === questId ? { ...q, completed: nextCompleted } : q,
          )

          return { attributes, quests }
        }),

      resetDemo: () =>
        set({
          profile: initialProfile,
          attributes: initialAttributes,
          quests: initialQuests,
        }),
    }),
    {
      name: 'life-rpg-storage-v1',
    },
  ),
)
