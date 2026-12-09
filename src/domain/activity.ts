import { clampEnergy, presets, type PresetId } from './energy'
import { MILESTONE_XP, progression } from './progression'
import type { ActivityEvent, QuestDraft, SaveData } from './types'

export type ActionEvent = Exclude<ActivityEvent, { type: 'level-up' }>
export function actionsOf(state: SaveData): ActionEvent[] {
  return state.activity.filter((event): event is ActionEvent => event.type !== 'level-up')
}

// Replay in insertion order so undo also respects later absolute check-ins and energy caps.
export function replay(state: SaveData, actions: ActionEvent[]): SaveData {
  const xp = new Map(state.attributes.map((a) => [a.id, a.totalXp]))
  for (const event of actionsOf(state)) {
    if (event.type !== 'checkin')
      xp.set(event.attributeId, (xp.get(event.attributeId) ?? 0) - event.xpDelta)
  }
  const costs = new Map(state.quests.map((q) => [q.id, q.energyCost]))
  const names = new Map(state.attributes.map((a) => [a.id, a.name]))
  const activity: ActivityEvent[] = []
  let energy = state.startingEnergy
  for (const event of [...actions].reverse()) {
    const next =
      event.type === 'checkin'
        ? event.energy
        : clampEnergy(energy - (event.type === 'quest' ? (costs.get(event.sourceId) ?? 0) : 0))
    activity.push({ ...event, energyDelta: next - energy })
    energy = next
    if (event.type === 'checkin') continue
    const before = xp.get(event.attributeId) ?? 0
    const after = before + event.xpDelta
    xp.set(event.attributeId, after)
    const level = progression(after).level
    if (level > progression(before).level)
      activity.push({
        id: 'level:' + event.id,
        type: 'level-up',
        at: event.at,
        sourceId: event.id,
        attributeId: event.attributeId,
        level,
        title: names.get(event.attributeId) + ' 升至 Lv.' + level,
        xpDelta: 0,
        energyDelta: 0,
      })
  }
  return {
    ...state,
    profile: { ...state.profile, energy },
    activity: activity.reverse(),
    attributes: state.attributes.map((a) => ({ ...a, totalXp: xp.get(a.id) ?? a.totalXp })),
  }
}

function toggleReward(state: SaveData, event: ActionEvent, completed: boolean): SaveData {
  const actions = actionsOf(state)
  return replay(state, completed ? actions.filter((e) => e.id !== event.id) : [event, ...actions])
}

export function toggleQuest(state: SaveData, id: string, at: string): SaveData {
  const quest = state.quests.find((q) => q.id === id)
  if (!quest) return state
  const next = toggleReward(
    state,
    {
      id: 'quest:' + id,
      type: 'quest',
      at,
      title: quest.title,
      sourceId: id,
      attributeId: quest.attributeId,
      xpDelta: quest.xpReward,
      energyDelta: 0,
    },
    quest.completed,
  )
  return {
    ...next,
    quests: state.quests.map((q) => {
      if (q.id !== id) return q
      const changed = { ...q, completed: !q.completed }
      if (changed.completed) changed.completedAt = at
      else delete changed.completedAt
      return changed
    }),
  }
}

export function toggleMilestone(state: SaveData, id: string, at: string): SaveData {
  const attr = state.attributes.find((a) => a.milestones.some((m) => m.id === id))
  const milestone = attr?.milestones.find((m) => m.id === id)
  if (!attr || !milestone) return state
  const next = toggleReward(
    state,
    {
      id: 'milestone:' + id,
      type: 'milestone',
      at,
      title: milestone.title,
      sourceId: id,
      attributeId: attr.id,
      xpDelta: MILESTONE_XP,
      energyDelta: 0,
    },
    milestone.completed,
  )
  return {
    ...next,
    attributes: next.attributes.map((a) =>
      a.id !== attr.id
        ? a
        : {
            ...a,
            milestones: a.milestones.map((m) =>
              m.id === id ? { ...m, completed: !m.completed } : m,
            ),
          },
    ),
  }
}

export function checkIn(
  state: SaveData,
  presetId: PresetId,
  note: string,
  id: string,
  at: string,
): SaveData {
  const preset = presets.find((p) => p.id === presetId)
  if (!preset || !id.startsWith('checkin:') || state.activity.some((e) => e.id === id)) return state
  return replay(state, [
    {
      id,
      at,
      type: 'checkin',
      title: preset.title,
      energy: preset.energy,
      note: note.trim().slice(0, 160),
      xpDelta: 0,
      energyDelta: 0,
    },
    ...actionsOf(state),
  ])
}

export function validDraft(draft: QuestDraft): boolean {
  return (
    draft.title.trim().length > 0 &&
    draft.title.length <= 64 &&
    (draft.kind === 'main' || draft.kind === 'daily') &&
    Number.isInteger(draft.xpReward) &&
    draft.xpReward >= 1 &&
    draft.xpReward <= 200 &&
    Number.isInteger(draft.energyCost) &&
    Math.abs(draft.energyCost) <= 100
  )
}
export function createQuest(state: SaveData, draft: QuestDraft, id: string, at: string): SaveData {
  const attr = state.attributes.find((a) => a.id === draft.attributeId)
  if (!attr || !validDraft(draft) || state.quests.some((q) => q.id === id)) return state
  return {
    ...state,
    quests: [
      {
        ...draft,
        title: draft.title.trim(),
        id,
        createdAt: at,
        domain: attr.domain,
        custom: true,
        completed: false,
      },
      ...state.quests,
    ],
  }
}
export function deleteQuest(state: SaveData, id: string): SaveData {
  const quest = state.quests.find((q) => q.id === id)
  if (!quest?.custom) return state
  const next = quest.completed ? toggleQuest(state, id, quest.createdAt) : state
  return { ...next, quests: next.quests.filter((q) => q.id !== id) }
}
