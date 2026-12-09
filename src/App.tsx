import { Activity, Briefcase, CheckCircle2, Circle, RotateCcw, Sparkles } from 'lucide-react'
import { useRpgStore } from './store/useRpgStore'

export default function App() {
  const { profile, attributes, quests, toggleQuest, resetDemo } = useRpgStore()

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-4xl px-6 py-10">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              Life RPG · v0.1 环境就绪
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-white">
              {profile.name}{' '}
              <span className="text-base font-normal text-slate-400">/ {profile.title}</span>
            </h1>
          </div>

          <button
            type="button"
            onClick={resetDemo}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-300 transition hover:border-slate-700 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            重置示例数据
          </button>
        </header>

        <section className="mt-8 grid gap-4 sm:grid-cols-2">
          {attributes.map((attr) => {
            const pct = Math.min(100, Math.round((attr.xp / attr.xpToNext) * 100))
            const isCareer = attr.domain === 'career'
            return (
              <div
                key={attr.id}
                className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {isCareer ? (
                      <Briefcase className="h-4 w-4 text-sky-400" />
                    ) : (
                      <Activity className="h-4 w-4 text-emerald-400" />
                    )}
                    <h2 className="font-semibold text-white">{attr.name}</h2>
                  </div>
                  <span className="rounded-md bg-slate-800 px-2 py-0.5 text-xs font-semibold text-slate-200">
                    Lv.{attr.level}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-slate-400">{attr.description}</p>
                <div className="mt-4">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>XP</span>
                    <span>
                      {attr.xp} / {attr.xpToNext}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isCareer ? 'bg-sky-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            )
          })}
        </section>

        <section className="mt-8 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
            示例任务（点击测试数据持久化）
          </h2>
          <div className="mt-4 space-y-2.5">
            {quests.map((quest) => (
              <button
                key={quest.id}
                type="button"
                onClick={() => toggleQuest(quest.id)}
                className="flex w-full items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-left transition hover:border-slate-700"
              >
                <div className="flex items-center gap-3">
                  {quest.completed ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  ) : (
                    <Circle className="h-5 w-5 text-slate-500" />
                  )}
                  <span
                    className={`text-sm ${
                      quest.completed ? 'text-slate-500 line-through' : 'text-slate-100'
                    }`}
                  >
                    {quest.title}
                  </span>
                </div>
                <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-xs font-medium text-indigo-300">
                  +{quest.xpReward} XP
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
