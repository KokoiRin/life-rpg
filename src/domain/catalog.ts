import { architectureSkills } from './skillsArchitecture'
import { architectureEvolutionSkills } from './skillsArchitectureEvolution'
import { dataSkills } from './skillsData'
import { leverageSkills } from './skillsLeverage'
import { performanceSkills } from './skillsPerformance'
import { runtimeSkills } from './skillsRuntime'
import { uiSkills } from './skillsUi'
import type { Branch, SkillNode, TargetProfile } from './types'

export const tiers = [1, 2, 3, 4] as const
export const tierNames = { 1: '独立根基', 2: '模块纵深', 3: '系统攻坚', 4: '团队引领' }
export const tierDescriptions = {
  1: '日常开发先站稳脚跟的核心基本功',
  2: '能独立接住完整业务模块与工程质量',
  3: '透视底层与性能，能解决跨模块棘手难题',
  4: '定义架构、体系与技术方向，扩大影响半径',
}

export const branches: Branch[] = [
  { id: 'runtime', name: '语言与运行时', color: '#0d9488' },
  { id: 'ui', name: '界面与交互', color: '#2563eb' },
  { id: 'data', name: '数据与排障', color: '#ea580c' },
  { id: 'perf', name: '性能专项', color: '#d97706' },
  { id: 'arch', name: '架构与工程', color: '#7c3aed' },
  { id: 'leverage', name: 'AI 与杠杆', color: '#db2777' },
]

export const nodes: SkillNode[] = [
  ...runtimeSkills,
  ...uiSkills,
  ...dataSkills,
  ...performanceSkills,
  ...architectureSkills,
  ...architectureEvolutionSkills,
  ...leverageSkills,
]

export const targetProfiles: TargetProfile[] = [
  {
    id: 'solid-ic',
    order: 1,
    title: '独立客户端研发',
    subtitle: '能稳稳接住业务模块并独立交付',
    outcome:
      '能够独立承担常规到中等复杂度的客户端业务需求，代码边界清晰、状态稳定、能自测排障，具备一线团队正式研发胜任力。',
    requirements: {
      kotlin: 2,
      coroutines: 2,
      lifecycle: 2,
      'view-draw': 1,
      recyclerview: 2,
      compose: 1,
      network: 2,
      'local-db': 2,
      'debug-tools': 2,
      'app-arch': 2,
      'mvvm-mvi': 2,
      'unit-test': 1,
      'ai-collab': 2,
    },
  },
  {
    id: 'perf-specialist',
    order: 2,
    title: '性能与体验专家',
    subtitle: '卡顿、启动、内存与崩溃的终结者',
    outcome:
      '团队遇到难啃的掉帧、慢启动、OOM 或线上稳定性下滑时第一个找你；你能用数据定位根因，并建立长期防劣化机制。',
    requirements: {
      kotlin: 2,
      concurrency: 2,
      'art-gc': 2,
      'view-draw': 2,
      recyclerview: 2,
      'render-pipe': 2,
      'image-cache': 2,
      'debug-tools': 2,
      'memory-opt': 2,
      stability: 2,
      perfetto: 3,
      'startup-opt': 2,
      'jank-opt': 3,
      'apm-system': 2,
    },
  },
  {
    id: 'arch-multiplatform',
    order: 3,
    title: '架构与多端主力',
    subtitle: '驾驭大工程、构建与跨端演进',
    outcome:
      '不仅能写好单模块，还能拆清大型 App 的模块依赖、压低编译耗时，并推动 KMP / 多端共享与自动化流水线落地。',
    requirements: {
      kotlin: 2,
      coroutines: 2,
      'app-arch': 3,
      gradle: 2,
      'mvvm-mvi': 2,
      'unit-test': 2,
      modular: 3,
      'build-speed': 2,
      kmp: 2,
      'ci-cd': 2,
      'arch-evo': 2,
      'tech-design': 2,
    },
  },
  {
    id: 'tech-owner',
    order: 4,
    title: '技术方向 Owner',
    subtitle: '定方案、带节奏、对产品结果负责',
    outcome:
      '跳出纯需求实现视角，能把复杂业务与技术债整理成清晰演进方案，用 AI 与工程杠杆放大团队产出，并对长期业务结果负责。',
    requirements: {
      'app-arch': 3,
      modular: 2,
      'arch-evo': 2,
      stability: 2,
      'ai-collab': 3,
      'tech-design': 3,
      'on-device-ai': 2,
      'cross-team': 3,
      'tech-owner': 2,
    },
  },
]
