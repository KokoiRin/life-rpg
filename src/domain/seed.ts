import { checkIn, toggleQuest } from './activity'
import {
  SCHEMA_VERSION,
  type AttributeStat,
  type LifeDomain,
  type QuestItem,
  type SaveData,
} from './types'

function attribute(
  id: string,
  name: string,
  domain: LifeDomain,
  totalXp: number,
  description: string,
  steps: [string, string][],
): AttributeStat {
  return {
    id,
    name,
    domain,
    totalXp,
    description,
    milestones: steps.map(([title, criteria], i) => ({
      id: id + '-' + (i + 1),
      title,
      criteria,
      targetLevel: i + 1,
      completed: false,
    })),
  }
}
export function createSeed(now: string): SaveData {
  const since = (hours: number) => new Date(Date.parse(now) - hours * 3600000).toISOString()
  const attributes = [
    attribute('core-skill', '专业硬实力', 'career', 174, '把专业知识用在真实问题上', [
      ['跑通一个练习', '独立完成一道练习，并记录解题思路。'],
      ['完成一个小作品', '让一个可以运行的作品解决自己的实际问题。'],
      ['拆解复杂问题', '把一个复杂问题拆成可独立验证的步骤。'],
      ['交付完整方案', '从需求到验收，独立交付一次完整方案。'],
      ['带人解决难题', '指导同伴解决一个新问题，并收集反馈。'],
    ]),
    attribute('leverage', '杠杆与表达', 'career', 130, '让工具和表达放大每次投入', [
      ['写清一个想法', '用三句话说清背景、观点和下一步。'],
      ['分享一次方法', '给同伴做一次五分钟的方法分享。'],
      ['沉淀可复用模板', '让一份模板帮助你完成三次重复工作。'],
      ['优化团队流程', '用工具减少团队的一项重复劳动。'],
      ['教会他人复用', '帮助两位同伴独立使用你的方法。'],
    ]),
    attribute('impact', '成果影响力', 'career', 60, '让投入留下看得见的成果', [
      ['记录一项成果', '为一项已完成的工作写下结果。'],
      ['整理案例', '用背景、行动和结果整理一篇案例。'],
      ['发布作品集', '公开或向同伴展示三个真实案例。'],
      ['验证实际价值', '获得一位使用者对成果的具体反馈。'],
      ['扩大使用范围', '让成果被第二个团队或项目采用。'],
    ]),
    attribute('recovery', '睡眠恢复力', 'vitality', 212, '建立适合自己的休息节律', [
      ['记录作息', '记下昨晚的入睡和起床时间。'],
      ['设计睡前仪式', '连续三晚执行同一项睡前放松活动。'],
      ['保持稳定作息', '一周内至少五天按计划休息。'],
      ['找到恢复窗口', '比较两周记录，找出最有效的休息方式。'],
      ['调整忙碌周节奏', '在忙碌的一周保留五次睡前恢复时间。'],
    ]),
    attribute('fitness', '体能耐力', 'vitality', 105, '积累稳定而可持续的运动量', [
      ['出门走一圈', '以舒服的速度散步十分钟。'],
      ['建立运动习惯', '一周内完成三次轻运动。'],
      ['延长持续时间', '完成一次三十分钟的舒适运动。'],
      ['找到合适强度', '记录一周运动感受并调整强度。'],
      ['保持长期节奏', '连续四周执行适合自己的运动计划。'],
    ]),
    attribute('focus', '专注续航', 'vitality', 154, '在专注与休息之间找到节奏', [
      ['关掉干扰', '静音通知，专心做一件事十分钟。'],
      ['完成专注时段', '完成一个二十五分钟专注时段。'],
      ['主动安排间歇', '一天中两次在专注后主动短休。'],
      ['保护深度工作', '连续一周保留固定的无干扰时段。'],
      ['复盘个人节律', '根据两周记录安排自己的高效时段。'],
    ]),
  ]
  const makeQuest = (
    id: string,
    title: string,
    attr: AttributeStat,
    kind: QuestItem['kind'],
    xpReward: number,
    energyCost: number,
  ): QuestItem => ({
    id,
    title,
    attributeId: attr.id,
    domain: attr.domain,
    kind,
    xpReward,
    energyCost,
    custom: false,
    completed: false,
    createdAt: since(48),
  })
  const quests = [
    makeQuest('practice', '完成一次 25 分钟的专项练习', attributes[0], 'main', 40, 12),
    makeQuest('notes', '把一个想法写成三句话', attributes[1], 'daily', 20, 5),
    makeQuest('walk', '出门散步，让大脑放个假', attributes[4], 'daily', 25, -15),
    makeQuest('portfolio', '整理一份项目成果记录', attributes[2], 'main', 45, 18),
    makeQuest('wind-down', '睡前留出十分钟放松', attributes[3], 'daily', 25, -20),
    makeQuest('silence', '开启一段无干扰专注时间', attributes[5], 'daily', 30, 8),
    makeQuest('stretch', '完成一组肩颈拉伸', attributes[4], 'daily', 15, -5),
  ]
  const base: SaveData = {
    schemaVersion: SCHEMA_VERSION,
    startingEnergy: 75,
    profile: { name: '林野', title: '山径探索者', energy: 75 },
    attributes,
    quests,
    activity: [],
  }
  return toggleQuest(
    checkIn(base, 'bright', '给今天留一点散步的时间。', 'checkin:arrival', since(19)),
    'stretch',
    since(18),
  )
}
