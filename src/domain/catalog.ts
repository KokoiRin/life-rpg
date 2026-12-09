import type { Branch, BranchId, CareerStage, SkillNode, Tier } from './types'

export const tiers = [1, 2, 3, 4] as const
export const tierNames = { 1: '起步根基', 2: '独当一面', 3: '系统纵深', 4: '引领演进' }
export const tierDescriptions = {
  1: '日常开发里先站稳脚跟的核心能力',
  2: '能独立接住一个完整模块或复杂需求',
  3: '摸透底层机制，能解决棘手的跨模块难题',
  4: '跳出单点实现，推动体验、架构与方向升级',
}

export const branches: Branch[] = [
  { id: 'runtime', name: '语言与异步', color: '#109c7b' },
  { id: 'ui', name: 'UI 与交互', color: '#2b7de9' },
  { id: 'stability', name: '数据与稳定', color: '#e67332' },
  { id: 'arch', name: '架构与多端', color: '#df558c' },
  { id: 'leverage', name: '效率与杠杆', color: '#d4941a' },
]

function node(
  branchId: BranchId,
  tier: Tier,
  id: string,
  name: string,
  prerequisites: string[],
  summary: string,
): SkillNode {
  return { id, branchId, tier, name, prerequisites, summary }
}

export const nodes: SkillNode[] = [
  node(
    'runtime',
    1,
    'kotlin-core',
    'Kotlin 核心表达',
    [],
    '用空安全、密封类和高阶函数，把业务状态写得干净可靠。',
  ),
  node(
    'runtime',
    2,
    'coroutines-flow',
    '协程与 Flow 异步流',
    ['kotlin-core'],
    '优雅处理并发请求、取消、超时和状态流，不再被回调折磨。',
  ),
  node(
    'runtime',
    3,
    'concurrency-model',
    '线程与并发治理',
    ['coroutines-flow'],
    '理清多线程边界，能定位死锁、竞态和偶现并发问题。',
  ),
  node(
    'runtime',
    4,
    'runtime-memory',
    'JVM / ART 与内存底层',
    ['concurrency-model'],
    '从虚拟机、GC 与对象分配理解运行机制，解决深层性能与内存疑难。',
  ),
  node(
    'ui',
    1,
    'lifecycle-state',
    '生命周期与状态恢复',
    [],
    '面对旋转、退后台和进程回收，界面状态依然稳妥不丢。',
  ),
  node(
    'ui',
    2,
    'list-ui',
    '列表、Compose 与复杂交互',
    ['lifecycle-state', 'kotlin-core'],
    '顺手驾驭复杂列表、声明式 UI 和多态手势交互。',
  ),
  node(
    'ui',
    3,
    'render-jank',
    '渲染管线与流畅度',
    ['list-ui'],
    '看懂从布局绘制到合成的每一帧，把卡顿和掉帧真正抹平。',
  ),
  node(
    'ui',
    4,
    'design-motion',
    '细腻动效与体验打磨',
    ['render-jank'],
    '把转场动效、手势跟手感和端侧视觉质感做到让人眼前一亮。',
  ),
  node(
    'stability',
    1,
    'network-cache',
    '网络、缓存与弱网',
    [],
    '把请求链路、重试、缓存策略和离线降级打理得井井有条。',
  ),
  node(
    'stability',
    2,
    'local-storage',
    '本地存储与数据同步',
    ['network-cache', 'coroutines-flow'],
    '选对数据库、文件与本地状态方案，端侧数据一致不丢不乱。',
  ),
  node(
    'stability',
    3,
    'profiling-debug',
    '性能观测与真机排障',
    ['lifecycle-state', 'network-cache'],
    '借助 Perfetto、Profiler 和日志工具，把“感觉慢或怪”变成确凿定位。',
  ),
  node(
    'stability',
    4,
    'crash-stability',
    '线上稳定性与防劣化',
    ['profiling-debug', 'runtime-memory'],
    '从崩溃归因、OOM 治理到灰度监控，守住整条线上体验底线。',
  ),
  node(
    'arch',
    1,
    'app-architecture',
    '应用架构与状态管理',
    [],
    '划清页面、状态和数据的边界，改需求时不再牵一发动全身。',
  ),
  node(
    'arch',
    2,
    'modular-build',
    '模块化与构建提速',
    ['app-architecture'],
    '理顺模块依赖与 Gradle 构建，让大工程开发和编译都轻快顺手。',
  ),
  node(
    'arch',
    3,
    'kmp-multiplatform',
    'KMP 与多端共享',
    ['coroutines-flow', 'modular-build'],
    '让核心逻辑在 Android / iOS / 鸿蒙之间优雅复用，少造重复轮子。',
  ),
  node(
    'arch',
    4,
    'arch-evolution',
    '架构演进与技术选型',
    ['kmp-multiplatform', 'modular-build'],
    '面对老代码与业务变化，做出清醒取舍并平稳推动系统升级。',
  ),
  node(
    'leverage',
    1,
    'ai-workflow',
    'AI 可控协作研发',
    [],
    '善用 AI 放大编码与调研效率，同时守住人工判断与质量底线。',
  ),
  node(
    'leverage',
    2,
    'testing-delivery',
    '分层测试与稳定交付',
    ['ai-workflow', 'app-architecture'],
    '用恰到好处的单测、验收和灰度节奏，让每次上线心里有底。',
  ),
  node(
    'leverage',
    3,
    'tech-expression',
    '问题拆解与技术表达',
    ['testing-delivery'],
    '把复杂方案讲得简单透彻，文档、评审和跨端沟通都顺畅有力。',
  ),
  node(
    'leverage',
    4,
    'direction-owner',
    '方向判断与技术引领',
    ['tech-expression', 'arch-evolution'],
    '跳出纯实现视角，结合产品和真实反馈判断什么值得做并推动落地。',
  ),
]

export const stages: CareerStage[] = [
  {
    id: 'stage-1',
    order: 1,
    title: '站稳脚跟',
    subtitle: '把常用开发基本功走顺',
    targetNodeIds: ['kotlin-core', 'lifecycle-state', 'network-cache', 'app-architecture'],
    vision: '日常客户端需求可以顺手独立接住，代码边界清晰、状态稳当，不再总担心线上出低级纰漏。',
  },
  {
    id: 'stage-2',
    order: 2,
    title: '独当一面',
    subtitle: '完整负责复杂模块与交付',
    targetNodeIds: ['coroutines-flow', 'list-ui', 'local-storage', 'testing-delivery'],
    vision: '面对包含复杂交互、异步状态和本地缓存的完整业务模块，能从设计到上线一个人稳稳闭环。',
  },
  {
    id: 'stage-3',
    order: 3,
    title: '驾驭复杂',
    subtitle: '透视底层机制与真机排障',
    targetNodeIds: ['concurrency-model', 'render-jank', 'profiling-debug', 'modular-build'],
    vision: '遇到卡顿、并发 Bug、构建慢等难啃的骨头时不再发怵，有方法、有工具把根因拎出来解决掉。',
  },
  {
    id: 'stage-4',
    order: 4,
    title: '架构破局',
    subtitle: '推动多端共享与系统演进',
    targetNodeIds: ['kmp-multiplatform', 'arch-evolution', 'crash-stability', 'tech-expression'],
    vision:
      '不仅把眼前功能做完，还能替团队理顺架构包袱、推动跨端复用，把方案讲清楚让别人愿意一起干。',
  },
  {
    id: 'stage-5',
    order: 5,
    title: '引领方向',
    subtitle: '兼顾体验、深度与产品结果',
    targetNodeIds: ['runtime-memory', 'design-motion', 'direction-owner'],
    vision:
      '既有拿得出手的技术纵深和体验审美，也能跳出纯代码视角判断什么值得做，真正拥有职业选择权。',
  },
]
