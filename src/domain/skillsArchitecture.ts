import type { SkillNode } from './types'

export const architectureSkills: SkillNode[] = [
  {
    id: 'app-arch',
    branchId: 'arch',
    tier: 1,
    name: '应用架构',
    prerequisites: [],
    summary: '明确界面、业务规则和数据读写的所有权，让变更落在合适的边界上。',
    whyItMatters: '加一种数据源、换业务入口或补回归时，清楚的依赖方向能防止改动蔓延到整条调用链。',
    transitions: [
      {
        toLevel: 1,
        criteria: '能沿一个页面请求说明数据从何处来、规则在哪执行，以及界面如何得到可渲染状态。',
        commonTrap: '按层建了三个包，业务判断仍写在点击事件和网络回调里。',
        practiceSlice:
          '用 60 分钟为现有页面画出请求到渲染的链路，将一条纯业务过滤规则移到可单测的位置并锁定结果。',
      },
      {
        toLevel: 2,
        criteria:
          '能为有远程与本地数据的模块选择单一事实来源，定义刷新、离线和失败时谁可以写状态。',
        commonTrap: '让各界面自己决定信接口还是信数据库，同一条记录在不同入口出现不同状态。',
        practiceSlice:
          '用 90 分钟改造一个详情样例，让界面订阅本地数据，刷新只更新本地源，测试离线重开和远程错误。',
      },
      {
        toLevel: 3,
        criteria:
          '能比较两种模块边界在当前需求下的演进成本，以真实变更验证依赖方向，并给出兼容退出条件。',
        commonTrap: '把每个类都抽出接口来追求形式上的分层，关键数据仍可被多方随意写。',
        practiceSlice:
          '用 2 小时从一个跨入口的状态冲突出发，画出现状与候选边界，在两个调用方用同一写入口验证并发更新。',
      },
    ],
  },
  {
    id: 'gradle',
    branchId: 'arch',
    tier: 1,
    name: 'Gradle',
    prerequisites: [],
    summary: '读懂构建配置、变体和依赖图，让本地与 CI 产物可预期。',
    whyItMatters: '构建异常通常由变体、配置阶段或传递依赖造成，需要能指出实际被解析和执行的内容。',
    transitions: [
      {
        toLevel: 1,
        criteria: '能从 Wrapper 构建指定变体，查到该变体选择的源集和实际解析的依赖版本。',
        commonTrap: '只看声明版本就判断运行时用了哪个库，没看传递依赖冲突的选择结果。',
        practiceSlice:
          '用 60 分钟构建 debug 变体，用 dependencyInsight 查一个被升级的依赖，记录版本及引入路径。',
      },
      {
        toLevel: 2,
        criteria:
          '能为两个模块提取约定插件，保留各自的变体差异，并让任务在未被选中时不提前执行工作。',
        commonTrap: '用根项目的 afterEvaluate 广播配置，顺序一变就触发难以复现的构建错误。',
        practiceSlice:
          '用 90 分钟抽取重复的 Android 设置，用 tasks 与一次实际产物检查验证只配置公共规则、各模块选项仍生效。',
      },
      {
        toLevel: 3,
        criteria:
          '能解释增量任务的输入、输出与缓存命中条件，定位插件导致的不可缓存或配置缓存失效。',
        commonTrap: '把生成文件标为输出，却漏报环境或模板输入，缓存重放出过期产物。',
        practiceSlice:
          '用 2 小时挑一个输入不完整的生成任务，补齐输入输出声明，验证无修改复用、改模板重新执行。',
      },
    ],
  },
  {
    id: 'mvvm-mvi',
    branchId: 'arch',
    tier: 2,
    name: 'MVVM / MVI',
    prerequisites: ['app-arch', 'coroutines'],
    summary: '把 UI 状态、用户意图和一次性效果安排到可追踪的数据流中。',
    whyItMatters: '重复提交、刷新覆盖编辑和旋转后重复提示，通常能通过显式状态与事件语义提前检验。',
    transitions: [
      {
        toLevel: 1,
        criteria: '能让页面由显式状态渲染，用户操作只经由约定入口进入 ViewModel。',
        commonTrap: '把加载状态维护在按钮内部，再让 ViewModel 单独保留一份进度。',
        practiceSlice:
          '用 60 分钟将详情页改成加载、内容、失败三种渲染状态，录下请求失败和重试的状态序列。',
      },
      {
        toLevel: 2,
        criteria:
          '能验证双击提交和页面重新订阅时的状态序列，明确哪类事件可以重放、哪类效果只能处理一次。',
        commonTrap: '把 Toast 保存在可重放的状态中，旋转或返回页面后总会重新弹出。',
        practiceSlice:
          '用 90 分钟给保存页加入两次快速提交与订阅重建测试，断言只发送一次写请求且成功提示不重放。',
      },
      {
        toLevel: 3,
        criteria:
          '能对复杂页面划分相互独立的状态与并发操作，明确冲突优先级，并用事件序列测试验证。',
        commonTrap: '所有意图都通过同一个取消最新操作符，刷新列表时顺手取消了进行中的保存。',
        practiceSlice:
          '用 2 小时搭一个支持刷新与内联编辑的 reducer，用受控假源覆盖保存和刷新乱序返回，证明本地编辑不会被覆盖。',
      },
    ],
  },
  {
    id: 'unit-test',
    branchId: 'arch',
    tier: 2,
    name: '单元测试',
    prerequisites: ['mvvm-mvi'],
    summary: '用可控依赖和清晰断言，为业务边界、异常分支和异步顺序建立快速回归。',
    whyItMatters:
      '能稳定复现旧缺陷的测试比覆盖率数字更能保护重构，也能让评审判断需求是否真正落地。',
    transitions: [
      {
        toLevel: 1,
        criteria: '能为一个纯函数分别断言常规输入、边界值和无效输入产生的业务结果。',
        commonTrap: '只断言调用没报错，函数返回错误结果时照样通过。',
        practiceSlice:
          '用 60 分钟给分页参数转换写空列表、末页和越界用例，再故意把边界条件改错，确认测试会失败。',
      },
      {
        toLevel: 2,
        criteria: '能用 fake 与虚拟时间检验重试、取消和状态顺序，测试不依赖真实 I/O 或休眠。',
        commonTrap: '为了等异步任务执行，在测试里塞 Thread.sleep，机器一慢就偶发失败。',
        practiceSlice:
          '用 90 分钟把一个失败后重试的 ViewModel 测试切到 runTest，推进虚拟时间并断言状态序列及请求次数。',
      },
      {
        toLevel: 3,
        criteria:
          '能识别过度依赖实现的测试，为高风险组合加入契约用例，并证明更换实现后测试仍能抓住旧缺陷。',
        commonTrap: '把每个中间方法的调用次数写死，重构导致大批失败，行为回归反而无人关注。',
        practiceSlice:
          '用 2 小时把一组交互 mock 改成同一套存储契约，分别跑内存 fake 和测试实现，再重放曾经遗漏的失败写入。',
      },
    ],
  },
  {
    id: 'modular',
    branchId: 'arch',
    tier: 2,
    name: '模块化',
    prerequisites: ['app-arch', 'gradle'],
    summary: '以业务所有权和公开契约组织模块，限制依赖扩散并减少跨边界改动。',
    whyItMatters: '模块多并不等于能独立交付，依赖清晰才能缩小测试、评审与编译的影响范围。',
    transitions: [
      {
        toLevel: 1,
        criteria: '能从构建依赖图识别模块的直接依赖与传递依赖，说明谁可以使用其公开类型。',
        commonTrap: '随手把所有依赖声明成 api，调用方无意中开始依赖内部实现库。',
        practiceSlice:
          '用 60 分钟抽取一个日期格式模块，把内部库声明为 implementation，确认消费方只能依赖承诺的接口。',
      },
      {
        toLevel: 2,
        criteria:
          '能拆出一个 feature 的入口和实现，避免反向依赖，并让调用方在独立构建中通过契约接入。',
        commonTrap: '抽完特性又让它直接访问宿主全局状态，编译模块变多但耦合原封不动。',
        practiceSlice:
          '用 90 分钟从设置入口抽一块独立功能，用参数与结果接口接回宿主，核对依赖图并跑独立模块测试。',
      },
      {
        toLevel: 3,
        criteria:
          '能制定团队可执行的依赖规则和迁移步骤，用自动检查拦住新增逆向依赖并为旧调用保留替换路径。',
        commonTrap: '拆分时为所有跨模块访问开白名单，迁移结束后依赖方向依旧无法约束。',
        practiceSlice:
          '用 2 小时选择一对互相牵制的模块，抽出一条契约并为依赖检查写正反各一条样例，记录旧路径的删除条件。',
      },
    ],
  },
]
