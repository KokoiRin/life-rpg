import { useMemo, useState } from 'react'
import {
  buildAiCoachingBrief,
  computeGapPlan,
  computeSummary,
  nodes,
  targetProfiles,
} from './domain'
import { useSkillTreeStore } from './store/useSkillTreeStore'
import { Header } from './features/header/Header'
import { Chapters } from './features/chapters/Chapters'
import { SkillTree } from './features/tree/SkillTree'
import { NodeDetailDrawer } from './features/detail/NodeDetailDrawer'
import { SaveSettings } from './features/settings/SaveSettings'
import { Toast } from './components/Toast'

export default function App() {
  const save = useSkillTreeStore((s) => s.save)
  const toast = useSkillTreeStore((s) => s.toast)
  const dismiss = useSkillTreeStore((s) => s.dismissToast)

  const gapPlan = useMemo(
    () => computeGapPlan(save.targetProfileId, nodes, targetProfiles, save.progress),
    [save.targetProfileId, save.progress],
  )
  const summary = useMemo(() => computeSummary(nodes, save.progress), [save.progress])

  const [selected, setSelected] = useState<string | null>(null)
  const [settings, setSettings] = useState(false)
  const [copyToast, setCopyToast] = useState<{ id: string; message: string } | null>(null)
  const node = nodes.find((n) => n.id === selected)

  async function handleCopyBrief() {
    const brief = buildAiCoachingBrief(save, nodes, targetProfiles)
    try {
      await navigator.clipboard.writeText(brief)
      setCopyToast({ id: String(Date.now()), message: '已复制 AI 差距简报，可直接粘贴给 AI 教练' })
    } catch {
      setCopyToast({ id: String(Date.now()), message: '复制失败，请检查浏览器剪贴板权限' })
    }
  }

  const activeToast = copyToast ?? toast
  const handleDismissToast = () => {
    if (copyToast) setCopyToast(null)
    else dismiss()
  }

  return (
    <>
      <Header
        summary={summary}
        onCopyBrief={handleCopyBrief}
        onSettings={() => setSettings(true)}
      />
      <main>
        <Chapters save={save} gapPlan={gapPlan} onOpen={setSelected} />
        <SkillTree save={save} gapPlan={gapPlan} onOpen={setSelected} />
      </main>
      {node && (
        <NodeDetailDrawer
          key={node.id}
          node={node}
          gapPlan={gapPlan}
          onOpen={setSelected}
          onClose={() => setSelected(null)}
        />
      )}
      {settings && <SaveSettings onClose={() => setSettings(false)} />}
      {!settings && !node && <Toast toast={activeToast} dismiss={handleDismissToast} />}
    </>
  )
}
