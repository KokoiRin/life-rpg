import { create } from 'zustand'
import { createJSONStorage, persist, type PersistStorage } from 'zustand/middleware'
import {
  emptySave,
  exportSave,
  importSave,
  nodes,
  restoreSave,
  SCHEMA_VERSION,
  setNote,
  setStatus,
  storageKey,
  validDestination,
  type Destination,
  type NodeProgress,
  type NodeStatus,
  type SaveData,
} from '../domain'

interface SkillTreeStore {
  save: SaveData
  toast: { id: string; message: string } | null
  setNodeStatus: (id: string, status: NodeStatus) => void
  setNodeNote: (id: string, note: string) => void
  pinDestination: (destination: NonNullable<Destination>) => void
  clearDestination: () => void
  exportJson: () => string
  importJson: (json: string) => string | null
  reset: () => void
  dismissToast: () => void
}

type Persisted = Pick<SkillTreeStore, 'save'>

const statusLabels: Record<NodeStatus, string> = {
  idle: '未接触',
  learning: '在练',
  mastered: '已掌握',
}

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
          setNodeStatus(id, status) {
            updateNode(
              id,
              (current) => setStatus(current, status, now()),
              '已标记为' + statusLabels[status],
            )
          },
          setNodeNote(id, note) {
            updateNode(id, (current) => setNote(current, note, now()), '已保存笔记')
          },
          pinDestination(destination) {
            if (!destination || !validDestination(destination)) return
            set(({ save }) => ({
              save: { ...save, destination: { ...destination } },
              toast: notice('已设为目标'),
            }))
          },
          clearDestination() {
            set(({ save }) => ({
              save: { ...save, destination: null },
              toast: notice('已清除目标'),
            }))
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
        // Earlier catalogs used different node IDs, so an incompatible save starts fresh.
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
