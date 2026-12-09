import { useState } from 'react'
import { PlayerHud } from './features/hud/PlayerHud'
import { Navigation } from './features/hud/Navigation'
import { RecommendationPanel } from './features/recommender/RecommendationPanel'
import { SkillsPanel } from './features/skills/SkillsPanel'
import { QuestBoard } from './features/quests/QuestBoard'
import { HistoryPanel } from './features/history/HistoryPanel'
import { CheckIn } from './features/checkin/CheckIn'
import { SaveSettings } from './features/settings/SaveSettings'
import { Toast } from './components/Toast'
import { useRpgStore } from './store/useRpgStore'
export default function App() {
  const toast = useRpgStore((s) => s.toast)
  const dismiss = useRpgStore((s) => s.dismissToast)
  const [dialog, setDialog] = useState<'settings' | 'checkin' | null>(null)
  return (
    <>
      <Navigation onSettings={() => setDialog('settings')} />
      <main className="dashboard">
        <PlayerHud onCheckIn={() => setDialog('checkin')} />
        <RecommendationPanel />
        <div className="dashboard-grid">
          <SkillsPanel />
          <div className="right-column">
            <QuestBoard />
            <HistoryPanel />
          </div>
        </div>
      </main>
      {dialog === 'checkin' && <CheckIn onClose={() => setDialog(null)} />}
      {dialog === 'settings' && <SaveSettings onClose={() => setDialog(null)} />}
      <Toast toast={toast} dismiss={dismiss} />
    </>
  )
}
