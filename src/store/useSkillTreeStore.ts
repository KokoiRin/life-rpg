import { create } from 'zustand'
import { createJSONStorage, persist, type PersistStorage } from 'zustand/middleware'
import {
  emptySave,
  exportSave,
  importSave,
  isSkillLevel,
  nodes,
  restoreSave,
  SCHEMA_VERSION,
  setLevel,
  setNote,
  storageKey,
  validTargetProfileId,
  type NodeProgress,
  type SaveData,
  type SkillLevel,
} from '../domain'

interface SkillTreeStore {
  save: SaveData
  toast: { id: string; message: string } | null
  selectTargetProfile: (id: string | null) => void
  setNodeLevel: (id: string, level: SkillLevel) => void
  setNodeNote: (id: string, note: string) => void
  exportJson: () => string
  importJson: (json: string) => string | null
  reset: () => void
  dismissToast: () => void
}

type Persisted = Pick<SkillTreeStore, 'save'>

export function createSkillTreeStore(
  storage: PersistStorage<Persisted> | undefined = createJSONStorage(() => localStorage),
  now = () => new Date().toISOString(),
) {
  let noticeId = 0
  const notice = (message: string) => ({ id: String(++noticeId), message })

  return create<SkillTreeStore>()(
    persist(
      (set, get) => {
        function updateNode(
          id: string,
          update: (current: NodeProgress | undefined) => NodeProgress,
          message: string,
        ) {
          if (!nodes.some((node) => node.id === id)) return
          set(({ save }) => ({
            save: { ...save, progress: { ...save.progress, [id]: update(save.progress[id]) } },
            toast: notice(message),
          }))
        }

        return {
          save: emptySave(),
          toast: null,
          selectTargetProfile(id) {
            if (!validTargetProfileId(id)) return
            set(({ save }) => ({
              save: { ...save, targetProfileId: id },
              toast: notice(id === null ? '已清除目标' : '已更新目标'),
            }))
          },
          setNodeLevel(id, level) {
            if (!isSkillLevel(level)) return
            updateNode(id, (current) => setLevel(current, level, now()), '已更新为 Lv.' + level)
          },
          setNodeNote(id, note) {
            updateNode(id, (current) => setNote(current, note, now()), '已保存笔记')
          },
          exportJson() {
            const json = exportSave(get().save)
            set({ toast: notice('已导出 JSON 存档') })
            return json
          },
          importJson(json) {
            const result = importSave(json)
            if (!result.ok) return result.error
            set({ save: result.save, toast: notice('已导入存档') })
            return null
          },
          reset() {
            set({ save: emptySave(), toast: notice('进度已重置') })
          },
          dismissToast() {
            set({ toast: null })
          },
        }
      },
      {
        name: storageKey,
        version: SCHEMA_VERSION,
        storage,
        partialize: ({ save }) => ({ save }),
        migrate: () => ({ save: emptySave() }),
        merge: (stored, current) => {
          const save =
            stored && typeof stored === 'object' && 'save' in stored ? stored.save : undefined
          return { ...current, save: restoreSave(save) }
        },
      },
    ),
  )
}

export const useSkillTreeStore = createSkillTreeStore()
