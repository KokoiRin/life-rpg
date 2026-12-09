import { expect, it } from 'vitest'
import { branches, nodes, stages, validateCatalog } from '..'

it('defines the five specified branches in trunk order', () => {
  expect(branches).toEqual([
    { id: 'core', name: '核心起点', color: '#0f9d76' },
    { id: 'lang', name: '语言与底层', color: '#109c7b' },
    { id: 'ui', name: '界面与体验', color: '#2b7de9' },
    { id: 'data', name: '数据与性能', color: '#e67332' },
    { id: 'arch', name: '架构与工程', color: '#7e5bef' },
  ])
})

it('preserves the 39 specified nodes, titles, parent links and related links in catalog order', () => {
  expect(
    branches.map(({ id: branchId }) =>
      nodes
        .filter((node) => node.branchId === branchId)
        .map(({ id, parentId, relatedIds, name }) => [id, parentId, relatedIds, name]),
    ),
  ).toEqual([
    [['client-root', null, [], '客户端']],
    [
      ['kotlin', 'client-root', [], 'Kotlin'],
      ['coroutines', 'kotlin', [], '协程'],
      ['flow', 'coroutines', ['mvvm-mvi'], 'Flow'],
      ['kmp', 'flow', ['modular'], 'KMP 跨端'],
      ['concurrency', 'coroutines', ['java-core'], '多线程'],
      ['art-gc', 'concurrency', ['memory-opt'], 'ART / GC'],
      ['java-core', 'kotlin', ['concurrency'], 'Java 基础'],
      ['handler', 'java-core', ['lifecycle'], 'Handler'],
      ['binder-ipc', 'handler', ['background'], 'Binder IPC'],
    ],
    [
      ['lifecycle', 'client-root', ['handler'], '生命周期'],
      ['view-draw', 'lifecycle', [], 'View 绘制'],
      ['touch-event', 'view-draw', [], '事件分发'],
      ['recyclerview', 'touch-event', ['image-cache'], '列表复用'],
      ['render-pipe', 'view-draw', ['perfetto'], '渲染管线'],
      ['jank-opt', 'render-pipe', ['recyclerview'], '卡顿治理'],
      ['compose', 'lifecycle', ['kotlin', 'mvvm-mvi'], 'Compose'],
      ['nav-state', 'compose', ['lifecycle'], '导航与状态'],
      ['motion-ux', 'nav-state', ['jank-opt'], '动效体验'],
    ],
    [
      ['network', 'client-root', ['coroutines'], '网络请求'],
      ['local-db', 'network', ['coroutines'], '本地存储'],
      ['offline-cache', 'local-db', ['network'], '缓存弱网'],
      ['background', 'offline-cache', ['binder-ipc'], '后台任务'],
      ['image-cache', 'network', ['recyclerview'], '图片加载'],
      ['memory-opt', 'image-cache', ['art-gc'], '内存治理'],
      ['stability', 'memory-opt', ['startup-opt', 'jank-opt'], '稳定性'],
      ['debug-tools', 'network', [], '调试排障'],
      ['perfetto', 'debug-tools', ['render-pipe'], 'Perfetto'],
      ['startup-opt', 'perfetto', ['stability'], '启动优化'],
    ],
    [
      ['app-arch', 'client-root', ['lifecycle'], '应用架构'],
      ['mvvm-mvi', 'app-arch', ['flow', 'compose'], 'MVVM / MVI'],
      ['di', 'mvvm-mvi', [], '依赖注入'],
      ['unit-test', 'di', ['ai-collab'], '单元测试'],
      ['gradle', 'app-arch', [], 'Gradle'],
      ['modular', 'gradle', ['kmp'], '模块化'],
      ['build-speed', 'modular', [], '构建提速'],
      ['ai-collab', 'app-arch', ['unit-test'], 'AI 协作'],
      ['ci-cd', 'ai-collab', ['unit-test', 'build-speed'], 'CI / CD'],
      ['tech-lead', 'ci-cd', ['modular', 'stability'], '技术引领'],
    ],
  ])
  expect(nodes).toHaveLength(39)
  for (const { summary } of nodes) expect(summary).toMatch(/^[^。！？]+。$/u)
  expect(validateCatalog(branches, nodes, stages)).toEqual([])
})

it('defines all five career stages with their visions and exact targets', () => {
  expect(stages).toEqual([
    {
      id: 'stage-1',
      order: 1,
      title: '入门上手',
      subtitle: '站稳日常开发基本功',
      vision: '能顺手写清常见页面、接口请求和本地逻辑，遇到报错会用工具自己定位。',
      targetNodeIds: ['kotlin', 'lifecycle', 'network', 'debug-tools'],
    },
    {
      id: 'stage-2',
      order: 2,
      title: '独立交付',
      subtitle: '完整负责业务模块上线',
      vision: '面对包含复杂列表、异步状态、缓存和单测的完整业务需求，能一个人稳稳交付闭环。',
      targetNodeIds: ['flow', 'recyclerview', 'compose', 'offline-cache', 'unit-test'],
    },
    {
      id: 'stage-3',
      order: 3,
      title: '性能攻坚',
      subtitle: '让应用流畅又稳定',
      vision: '遇到启动慢、列表卡顿、内存 OOM 和线上崩溃时，能用数据和 Trace 定位根因并根治。',
      targetNodeIds: ['jank-opt', 'stability', 'startup-opt'],
    },
    {
      id: 'stage-4',
      order: 4,
      title: '架构工程',
      subtitle: '驾驭大工程与多端演进',
      vision: '能拆清模块化边界、压低构建耗时，并推动 KMP 跨端与自动化交付落地。',
      targetNodeIds: ['kmp', 'build-speed', 'ci-cd'],
    },
    {
      id: 'stage-5',
      order: 5,
      title: '深度引领',
      subtitle: '底层纵深与方向引领',
      vision: '既有拿得出手的底层或体验深度，也能站在全局推动技术方案和产品结果落地。',
      targetNodeIds: ['art-gc', 'binder-ipc', 'motion-ux', 'tech-lead'],
    },
  ])
})
