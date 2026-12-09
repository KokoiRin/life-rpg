import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Flame,
  Gauge,
  Layers3,
  Sparkles,
  Target,
  X,
} from 'lucide-react'
import { targetProfiles, tierNames, type GapPlan, type SaveData } from '../../domain'
import { useSkillTreeStore } from '../../store/useSkillTreeStore'
import { ProgressBar } from '../../components/ProgressBar'
import { Terrain } from './Terrain'

const icons = [Compass, Gauge, Layers3, Target]

export function Chapters({
  save,
  gapPlan,
  onOpen,
}: {
  save: SaveData
  gapPlan: GapPlan | null
  onOpen: (id: string) => void
}) {
  const selectProfile = useSkillTreeStore((s) => s.selectTargetProfile)
  const activeProfile = targetProfiles.find((p) => p.id === save.targetProfileId) ?? null

  return (
    <section className="vision" aria-labelledby="vision-heading">
      <div className="vision-head">
        <Terrain />
        <div className="vision-heading">
          <span className="eyebrow">
            <Sparkles size={12} /> 目标形态 · 差距导航
          </span>
          <h1 id="vision-heading">先选定你想成为的样子，再看眼前最值钱的突破口</h1>
          <p>
            点选下方任意职业形态，系统会对照你当前的 Lv.0～Lv.3 水位，自动筛出最该优先补齐的 3
            个关键缺口——其余暂时不急的先放一边。
          </p>
        </div>
      </div>

      <div className="profile-grid">
        {targetProfiles.map((profile, i) => {
          const Icon = icons[i]
          const selected = activeProfile?.id === profile.id
          const reqs = Object.entries(profile.requirements)
          const met = reqs.filter(([id, req]) => (save.progress[id]?.level ?? 0) >= req).length
          const pct = reqs.length ? Math.round((met / reqs.length) * 100) : 0
          return (
            <button
              key={profile.id}
              type="button"
              aria-pressed={selected}
              className={'profile-card ' + (selected ? 'selected' : '')}
              onClick={() => selectProfile(selected ? null : profile.id)}
            >
              <div className="profile-top">
                <span className="profile-icon">
                  <Icon size={17} />
                </span>
                <span className="profile-order">形态 0{profile.order}</span>
                <span className="profile-ratio">
                  {met}/{reqs.length} 达标
                </span>
              </div>
              <strong>{profile.title}</strong>
              <small>{profile.subtitle}</small>
              <ProgressBar value={pct} label={profile.title + ' 达标进度'} />
            </button>
          )
        })}
      </div>

      {activeProfile && gapPlan && (
        <div className="gap-panel">
          <div className="gap-summary">
            <div>
              <div className="gap-kicker">
                <Target size={13} />
                当前目标：{activeProfile.title}
                <span className="gap-pct">
                  已达标 {gapPlan.metCount} / {gapPlan.totalRequired}（{gapPlan.readinessPercent}%）
                </span>
              </div>
              <p className="gap-outcome">{activeProfile.outcome}</p>
            </div>
            <button className="text-button" onClick={() => selectProfile(null)}>
              <X size={13} />
              取消目标聚焦
            </button>
          </div>

          {gapPlan.topBreakthroughs.length > 0 ? (
            <div className="breakthrough-section">
              <div className="breakthrough-title">
                <Flame size={14} />
                <span>眼下最值钱的 {gapPlan.topBreakthroughs.length} 个突破口</span>
                <small>点击卡片查看避坑要点与 1～2 小时最小实战切片</small>
              </div>
              <div className="breakthrough-grid">
                {gapPlan.topBreakthroughs.map((item, idx) => (
                  <button
                    key={item.node.id}
                    type="button"
                    className="breakthrough-card"
                    onClick={() => onOpen(item.node.id)}
                  >
                    <div className="bt-head">
                      <span className="bt-rank">#{idx + 1}</span>
                      <strong>{item.node.name}</strong>
                      <span className="bt-tier">
                        T{item.node.tier} · {tierNames[item.node.tier]}
                      </span>
                      <span className="bt-gap">
                        Lv.{item.currentLevel} → Lv.{item.requiredLevel}
                      </span>
                    </div>
                    <p className="bt-reason">{item.reason}</p>
                    <p className="bt-slice">
                      <b>最小实战：</b>
                      {item.nextTransition.practiceSlice}
                    </p>
                    <span className="bt-cta">
                      查看 Lv.{item.currentLevel}→Lv.{item.nextTransition.toLevel} 跨级攻略
                      <ArrowRight size={13} />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="gap-complete">
              <CheckCircle2 size={18} />
              <span>
                你已达到「{activeProfile.title}
                」的全部核心水位要求！可以切换到下一个更高形态继续进阶。
              </span>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
