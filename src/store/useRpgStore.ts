import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import * as domain from '../domain'
import type { PresetId, QuestDraft, SaveData } from '../domain'

interface RpgState {
  save: SaveData
  toast: { id: string; message: string } | null
  updateProfile(name: string, title: string): boolean
  checkIn(preset: PresetId, note: string): void
  toggleQuest(id: string): void
  toggleMilestone(id: string): void
  createQuest(draft: QuestDraft): boolean
  deleteQuest(id: string): void
  exportJson(): string
  importJson(json: string): string | null
  resetDemo(): void
  dismissToast(): void
}
export function createRpgStore(
  storage = createJSONStorage<{ save: SaveData }>(() => localStorage),
  now = () => new Date().toISOString(),
  id = (): string => crypto.getRandomValues(new Uint32Array(4)).join('-'),
) {
  return create<RpgState>()(
    persist(
      (set, get) => {
        function commit(next: SaveData, message: string) {
          if (next === get().save) return
          set({ save: next, toast: { id: id(), message } })
        }
        function reward(next: SaveData, completed: boolean) {
          const latest = next.activity[0]
          const action = latest?.type === 'level-up' ? next.activity[1] : latest
          const message = latest?.type === 'level-up' ? latest.title + '！' : '已记录'
          commit(
            next,
            completed ? '已撤销，成长记录已同步' : message + '　+' + (action?.xpDelta ?? 0) + ' XP',
          )
        }
        return {
          save: domain.createSeed(now()),
          toast: null,
          updateProfile(name, title) {
            if (!domain.shortText(name, 24) || !domain.shortText(title, 40)) return false
            const state = get().save
            commit(
              { ...state, profile: { ...state.profile, name: name.trim(), title: title.trim() } },
              '角色资料已更新',
            )
            return true
          },
          checkIn(preset, note) {
            commit(
              domain.checkIn(get().save, preset, note, 'checkin:' + id(), now()),
              '已记录今日状态',
            )
          },
          toggleQuest(key) {
            const save = get().save
            reward(
              domain.toggleQuest(save, key, now()),
              save.quests.some((q) => q.id === key && q.completed),
            )
          },
          toggleMilestone(key) {
            const save = get().save
            reward(
              domain.toggleMilestone(save, key, now()),
              save.attributes.some((a) => a.milestones.some((m) => m.id === key && m.completed)),
            )
          },
          createQuest(draft) {
            const save = get().save
            const next = domain.createQuest(save, draft, 'custom:' + id(), now())
            commit(next, '新任务已加入任务板')
            return next !== save
          },
          deleteQuest(key) {
            commit(domain.deleteQuest(get().save, key), '自定义任务已删除')
          },
          exportJson() {
            return domain.exportSave(get().save)
          },
          importJson(json) {
            const result = domain.importSave(json)
            if (!result.ok) return result.error
            commit(result.data, '存档已导入')
            return null
          },
          resetDemo() {
            commit(domain.createSeed(now()), '已恢复示例存档')
          },
          dismissToast() {
            set({ toast: null })
          },
        }
      },
      {
        name: 'life-rpg-storage-v1',
        version: domain.SCHEMA_VERSION,
        storage,
        partialize: ({ save }) => ({ save }),
        migrate: (raw, version) => ({
          save:
            (version === 0 ? domain.migrateLegacy(raw, now()) : undefined) ??
            domain.createSeed(now()),
        }),
        merge: (raw, current) => {
          const result = domain.validateSave(domain.record(raw) ? raw.save : undefined)
          return result.ok ? { ...current, save: result.data } : current
        },
      },
    ),
  )
}
export const useRpgStore = createRpgStore()
