import { useMemo, useState } from 'react'
import { chapters, computeNavigationPlan, computeProgressSummary, nodes } from './domain'
import { useSkillTreeStore } from './store/useSkillTreeStore'
import { Header } from './features/header/Header'
import { Chapters } from './features/chapters/Chapters'
import { SkillTree } from './features/tree/SkillTree'
import { NodeDetailDrawer } from './features/detail/NodeDetailDrawer'
import { SaveSettings } from './features/settings/SaveSettings'
import { Toast } from './components/Toast'
export default function App() {
  const save = useSkillTreeStore((s) => s.save),
    toast = useSkillTreeStore((s) => s.toast),
    dismiss = useSkillTreeStore((s) => s.dismissToast)
  const plan = useMemo(
    () => computeNavigationPlan(save.destination, nodes, chapters, save.progress),
    [save],
  )
  const summary = useMemo(
    () => computeProgressSummary(nodes, chapters, save.progress),
    [save.progress],
  )
  const [selected, setSelected] = useState<string | null>(null),
    [settings, setSettings] = useState(false)
  const node = nodes.find((n) => n.id === selected)
  return (
    <>
      <Header summary={summary} onSettings={() => setSettings(true)} />
      <main>
        <Chapters
          save={save}
          plan={plan}
          activeChapter={summary.activeChapter}
          onOpen={setSelected}
        />
        <SkillTree save={save} plan={plan} onOpen={setSelected} />
      </main>
      {node && (
        <NodeDetailDrawer
          key={node.id}
          node={node}
          onOpen={setSelected}
          onClose={() => setSelected(null)}
        />
      )}
      {settings && <SaveSettings onClose={() => setSettings(false)} />}
      {!settings && !node && <Toast toast={toast} dismiss={dismiss} />}
    </>
  )
}
