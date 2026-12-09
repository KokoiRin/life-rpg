import type { SkillNode } from './types'

export const architectureEvolutionSkills: SkillNode[] = [
  {
    id: 'build-speed',
    branchId: 'arch',
    tier: 3,
    name: '构建提速',
    prerequisites: ['modular'],
    summary: '用代表性构建场景定位配置、编译或缓存瓶颈，再测量优化收益。',
    whyItMatters:
      '工程师通常等的是改一行代码后的构建，修掉频繁失效的一步比只压缩 clean build 更能省日常时间。',
    transitions: [
      {
        toLevel: 1,
        criteria: '能分别测无改动、实现改动和全量构建，并从报告找出耗时最长的阶段或任务。',
        commonTrap: '只跑一次 clean build，拿依赖下载和热 JVM 的差异当成构建优化。',
        practiceSlice:
          '用 60 分钟测同一变体的无改动与单文件改动构建各三次，记录阶段耗时和执行任务列表。',
      },
      {
        toLevel: 2,
        criteria: '能从输入与任务图定位意外失效，修复一个触发源并确认正确的改动仍会重建产物。',
        commonTrap: '为追求命中率随意忽略输入，构建变快的同时把应更新的产物漏掉。',
        practiceSlice:
          '用 90 分钟查一个总在运行的生成或编译任务，固定不稳定输入，核对无关改动复用与相关改动重建。',
      },
      {
        toLevel: 3,
        criteria:
          '能为本地编辑与 CI 分别建立基线，量化关键路径及缓存收益，并识别哪些波动来自环境。',
        commonTrap: '用 CI 的总耗时衡量编译速度，排队和依赖下载的波动淹没编译改进。',
        practiceSlice:
          '用 2 小时给两个典型改动制作可复跑的构建场景，对比缓存冷热，记录编译关键路径和一次故意退化的结果。',
      },
    ],
  },
  {
    id: 'kmp',
    branchId: 'arch',
    tier: 3,
    name: 'KMP 跨端',
    prerequisites: ['coroutines', 'modular'],
    summary: '在 Kotlin Multiplatform 中共享有价值的业务逻辑，并为平台差异保留清晰接口。',
    whyItMatters: '共享模块只有在各端能验证、调试和独立发版时才会减少重复工作。',
    transitions: [
      {
        toLevel: 1,
        criteria: '能把一段纯业务规则放进 commonMain，并在项目配置的目标上执行相同的 commonTest。',
        commonTrap: '用只在 JVM 存在的日期或文件 API 写共享规则，Android 能编过就认为已跨端。',
        practiceSlice:
          '用 60 分钟在现成 KMP 工程迁移一条优惠规则，在 Android/JVM 和另一已配置目标执行相同边界用例。',
      },
      {
        toLevel: 2,
        criteria: '能把平台存储或时钟接到共享规则上，说明平台异常与协程取消如何传到调用者。',
        commonTrap: '遇到一个平台差异就抽一套 expect/actual 服务，抽到两端实现都只有空壳。',
        practiceSlice:
          '用 90 分钟给共享缓存策略接两个平台时钟，给共享测试注入假时钟，验证过期边界和取消行为。',
      },
      {
        toLevel: 3,
        criteria:
          '能为共享 API 的变更与回退定兼容策略，实际核对 Swift 和 Kotlin 宿主收到的错误、空值和取消语义。',
        commonTrap: '只看 Kotlin 端用起来顺手，没验证导出到 Swift 的错误处理和可空类型。',
        practiceSlice:
          '用 2 小时在现成双端样例给一个共享接口加兼容入口，记录 Swift 与 Kotlin 对同一种失败的处理及回退步骤。',
      },
    ],
  },
  {
    id: 'ci-cd',
    branchId: 'arch',
    tier: 3,
    name: 'CI / CD',
    prerequisites: ['modular', 'unit-test'],
    summary: '把检查、构建和发布接成可追溯、可安全重跑的自动流程。',
    whyItMatters:
      '出问题时能知道哪个提交生成了哪份产物，也能在发布步骤失败后安全继续，减少人工补救。',
    transitions: [
      {
        toLevel: 1,
        criteria: '能让一次提交自动运行测试与构建，并从失败日志定位第一个有意义的错误。',
        commonTrap: '脚本加了忽略失败参数，流水线绿了但测试报告早已红了。',
        practiceSlice:
          '用 60 分钟给样例配置测试与构建两步，故意改坏一条断言，检查失败状态和报告能被直接找到。',
      },
      {
        toLevel: 2,
        criteria:
          '能从提交和构建编号追到唯一产物，确保测试后提升同一份产物并限制发布凭据可用范围。',
        commonTrap: '测试后在发布阶段重新构建，同版本包内容改变却没有证据对照。',
        practiceSlice:
          '用 90 分钟在沙盒流水线加入带提交 SHA 与校验和的产物，模拟提升到测试渠道并核对前后哈希。',
      },
      {
        toLevel: 3,
        criteria: '能演练发布中断后的有界重试与回退，证明重复触发不会覆盖产物或把版本推进两次。',
        commonTrap: '失败就从头跑整条发布链，上传和渠道切换等有副作用的步骤没有幂等设计。',
        practiceSlice:
          '用 2 小时在模拟发布中让上传成功后切换渠道失败，再用同一版本重跑，核对只提升一次并保留上一版入口。',
      },
    ],
  },
  {
    id: 'arch-evo',
    branchId: 'arch',
    tier: 4,
    name: '架构演进',
    prerequisites: ['modular', 'kmp', 'build-speed'],
    summary: '以可验证的小步替换推动架构变化，同时维持业务交付和退出路径。',
    whyItMatters: '跨版本迁移常会同时保有新旧系统，阶段验收和删除条件可以阻止长期双重维护。',
    transitions: [
      {
        toLevel: 1,
        criteria: '能为一处真实架构痛点画出调用边界，提出首个可交付切片，并说清如何验收。',
        commonTrap: '先写理想目标图，没有选出能减少第一处实际痛点的迁移入口。',
        practiceSlice:
          '用 60 分钟为一个高频改动模块记录三条调用路径，挑一条拟定兼容改造前后的验收样例。',
      },
      {
        toLevel: 2,
        criteria: '能按调用方分批切换，说明双路径期间状态由谁写，以及何时能回退和拆除旧入口。',
        commonTrap: '新旧实现都接收写入，效果偶尔一致就以为能稳定双跑。',
        practiceSlice:
          '用 90 分钟给示例的两条读取路径加可切换适配器，对比影子读取结果，并写下回退与删除旧入口的条件。',
      },
      {
        toLevel: 3,
        criteria:
          '能用真实交付和质量指标复核多个阶段的取舍，识别应停止的迁移工作并安排剩余依赖的接手。',
        commonTrap: '用迁移模块百分比证明收益，最频繁变更的一条路径一直没有迁。',
        practiceSlice:
          '用 2 小时为一个跨端替换案例列三阶段记录，标注构建耗时、故障差异和责任方，模拟一次低收益暂停决策。',
      },
    ],
  },
]
