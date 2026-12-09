export const presets = [
  { id: 'bright', title: '精力充沛', energy: 85 },
  { id: 'steady', title: '状态一般', energy: 60 },
  { id: 'tired', title: '有点疲惫', energy: 30 },
] as const
export type PresetId = (typeof presets)[number]['id']
export function clampEnergy(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.min(100, Math.round(value))) : 0
}
export function energyStatus(energy: number) {
  if (energy >= 75)
    return { id: 'flow', label: '状态在线', description: '适合推进高难度职业主线' } as const
  if (energy >= 45)
    return { id: 'steady', label: '平稳续航', description: '适合常规任务与轻量主线' } as const
  return { id: 'low', label: '低电量预警', description: '先恢复精力，给自己一点缓冲' } as const
}
