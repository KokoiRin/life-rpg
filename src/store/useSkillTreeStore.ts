import { create } from 'zustand'
import { createJSONStorage, persist, type PersistStorage } from 'zustand/middleware'
import {
  emptySave,
  exportSave,
  importSave,
  newProgress,
  nodes,
  recordProof,
  restoreSave,
  storageKey,
  toggleStep,
  undoUnlock,
  validDestination,
  type Destination,
  type NodeProgress,
  type SaveData,
} from '../domain'
interface SkillTreeStore {
  save: SaveData
  toast: { id: string; message: string } | null
  pinDestination: (target: NonNullable<Destination>) => void
  clearDestination: () => void
  toggleStep: (id: string, index: number) => void
  saveEvidence: (id: string, evidence: string) => string | null
  unlockNode: (id: string, evidence: string) => string | null
  undoNode: (id: string) => void
  exportJson: () => string
  importJson: (json: string) => string | null
  reset: () => void
  dismissToast: () => void
}
type Persisted = { save: SaveData }
export function createSkillTreeStore(
  storage: PersistStorage<Persisted> | undefined = createJSONStorage(() => localStorage),
  now = () => new Date().toISOString(),
) {
  let noticeId = 0
  const notice = (message: string) => ({ id: String(++noticeId), message })
  return create<SkillTreeStore>()(
    persist(
      (set, get) => {
        function put(id: string, progress: NodeProgress, message: string) {
          set((s) => ({
            save: { ...s.save, progress: { ...s.save.progress, [id]: progress } },
            toast: notice(message),
          }))
        }
        return {
          save: emptySave(),
          toast: null,
          pinDestination(target) {
            if (validDestination(target))
              set((s) => ({
                save: { ...s.save, destination: target },
                toast: notice('已设为北极星目标'),
              }))
          },
          clearDestination() {
            set((s) => ({
              save: { ...s.save, destination: null },
              toast: notice('已清除目标聚焦'),
            }))
          },
          toggleStep(id, index) {
            const n = nodes.find((n) => n.id === id)
            if (!n) return
            const current = get().save.progress[id] ?? newProgress(n)
            const next = toggleStep(n, current, index, now())
            if (next !== current)
              put(
                id,
                next,
                next.steps?.[index]
                  ? '已完成 P' + index
                  : current.unlocked
                    ? '已取消步骤并撤销点亮'
                    : '已取消 P' + index,
              )
          },
          saveEvidence(id, evidence) {
            const n = nodes.find((n) => n.id === id)
            if (!n) return '节点不存在。'
            const current = get().save.progress[id] ?? newProgress(n)
            if (current.unlocked) return get().unlockNode(id, evidence)
            put(id, { ...current, evidence: evidence.trim(), updatedAt: now() }, '已保存证据草稿')
            return null
          },
          unlockNode(id, evidence) {
            const n = nodes.find((n) => n.id === id)
            if (!n) return '节点不存在。'
            const current = get().save.progress[id] ?? newProgress(n)
            const next = recordProof(n, current, evidence, now())
            if (typeof next === 'string') return next
            put(id, next, current.unlocked ? '已更新证据' : '已用证据点亮「' + n.name + '」')
            return null
          },
          undoNode(id) {
            const p = get().save.progress[id]
            if (p?.unlocked) put(id, undoUnlock(p, now()), '已撤销点亮，保留步骤与证据')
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
        version: 3,
        storage,
        partialize: ({ save }) => ({ save }),
        migrate: () => ({ save: emptySave() }),
        merge: (stored, current) => ({
          ...current,
          save: restoreSave(
            stored && typeof stored === 'object' && 'save' in stored ? stored.save : undefined,
          ),
        }),
      },
    ),
  )
}
export const useSkillTreeStore = createSkillTreeStore()
