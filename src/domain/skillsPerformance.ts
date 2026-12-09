import type { SkillNode } from './types'

export const performanceSkills: SkillNode[] = [
  {
    id: 'perfetto',
    branchId: 'perf',
    tier: 2,
    name: 'Perfetto',
    prerequisites: ['debug-tools'],
    summary: '采集系统和应用轨迹，用线程状态、切片与时间关系验证性能假设。',
    whyItMatters:
      '只知道页面慢很难分派工作，轨迹能指出时间花在 CPU、调度等待、I/O 还是跨进程调用上。',
    transitions: [
      {
        toLevel: 1,
        criteria: '能录下指定交互的轨迹，找到应用进程与主线程，并区分线程正在执行和等待调度。',
        commonTrap: '用一个很长的切片时长直接当作 CPU 时间，忽略其中大段睡眠。',
        practiceSlice:
          '用 60 分钟给列表首刷加自定义 trace 区间，录一次交互，标注切片时长、CPU 运行段与等待段。',
      },
      {
        toLevel: 2,
        criteria:
          '能把一次慢交互与锁、Binder 或 I/O 中的具体等待匹配，保存其他人可用来核对的时间点。',
        commonTrap: '看到两个切片重叠就断言因果，没有沿唤醒关系或事务链找对端。',
        practiceSlice:
          '用 90 分钟给样例加一次受控 Binder 延迟，抓起止时刻与对端处理区间，移除延迟后录对照。',
      },
      {
        toLevel: 3,
        criteria:
          '能用 Trace Processor SQL 批量提取相同事件的分位数据，解释缺失采样、异常样本和采集开销。',
        commonTrap: '对两份轨迹的绝对时间戳直接做比较，没按关键事件对齐。',
        practiceSlice:
          '用 2 小时采集数次同一点击路径，写 SQL 按 trace 标记取耗时与等待比例，保存查询和有无改动的分布对照。',
      },
    ],
  },
  {
    id: 'startup-opt',
    branchId: 'perf',
    tier: 3,
    name: '启动优化',
    prerequisites: ['perfetto', 'lifecycle'],
    summary: '定义首屏可见与可用的时点，拆解并缩短启动关键路径。',
    whyItMatters: '首帧提前而核心内容仍长时间不可操作时，用户没有真正更快进入任务。',
    transitions: [
      {
        toLevel: 1,
        criteria: '能区分冷、温、热启动，并在同一设备上分别记录初次展示与首屏可交互时间。',
        commonTrap: '把启动图出现当成业务页就绪，数据加载慢的问题从指标里消失。',
        practiceSlice:
          '用 60 分钟为样例页标记 reportFullyDrawn，跑几轮冷启动，列出首帧和关键内容可用的时间差。',
      },
      {
        toLevel: 2,
        criteria: '能用 trace 找到首屏之前的串行阻塞，移动非必需初始化后验证首个相关功能依然可用。',
        commonTrap: '把所有初始化推迟到首帧后，首屏数据读错状态或首个点击卡住。',
        practiceSlice:
          '用 90 分钟把一个非首屏依赖从 Application 初始化移到首次使用，复测冷启动并定时检查该功能第一次打开。',
      },
      {
        toLevel: 3,
        criteria:
          '能在发布配置下制定启动预算，按设备和入口观察分布，区分关键路径回归和编译状态变化。',
        commonTrap: '只对比一次本地最优值，就把生产渠道尾部变慢归结为统计抖动。',
        practiceSlice:
          '用 2 小时对主图标与深链入口各跑多轮基线，生成表格标记中位耗时、最慢样本和可复现的退化区间。',
      },
    ],
  },
  {
    id: 'jank-opt',
    branchId: 'perf',
    tier: 3,
    name: '卡顿治理',
    prerequisites: ['perfetto', 'render-pipe'],
    summary: '围绕具体交互量化慢帧，定位瓶颈并验证优化后的流畅度。',
    whyItMatters:
      '平均帧率看起来正常时，少数尖峰仍可能破坏滚动和点击反馈，固定场景对比才能检验改动。',
    transitions: [
      {
        toLevel: 1,
        criteria: '能重放一段相同滚动，在 FrameTimeline 找出错过截止时间的帧，并记录场景和帧间隔。',
        commonTrap: '只报平均 FPS，把偶发冻结和长尾帧耗时藏在均值里。',
        practiceSlice: '用 60 分钟给固定列表录三轮等距离滚动，标出慢帧数和最慢帧的时间窗。',
      },
      {
        toLevel: 2,
        criteria: '能把一类慢帧归因到具体绑定、布局或资源读取，并用单项修改和相同输入复核。',
        commonTrap: '同时调缓存、动效和数据量，结果变快却无法说明成功原因。',
        practiceSlice:
          '用 90 分钟拿几条同类慢帧找出同步资源解析，移出热路径后保持数据与滚动动作相同再跑三轮。',
      },
      {
        toLevel: 3,
        criteria:
          '能以交互和设备档位定义防劣化指标，把实验室慢帧与线上版本分群对齐，给出明确的回退条件。',
        commonTrap: '将所有页面合并成一个卡顿率，流量占比变化可以掩盖关键交互退化。',
        practiceSlice:
          '用 2 小时把列表首滑与持续滑动拆成两个可采样场景，制作一次人工退化的分群对照并写下告警规则。',
      },
    ],
  },
  {
    id: 'size-power',
    branchId: 'perf',
    tier: 3,
    name: '包体与功耗',
    prerequisites: ['perfetto', 'gradle'],
    summary: '按设备交付产物和后台活动证据，降低安装负担与持续耗电。',
    whyItMatters:
      '包大小影响下载和安装，后台频繁唤醒影响续航，二者都要用真实交付路径上的测量来归因。',
    transitions: [
      {
        toLevel: 1,
        criteria: '能区分 AAB 体积与设备实际下载大小，并定位资源、DEX 或原生库中最大的变化源。',
        commonTrap: '拿完整 AAB 的大小直接当作一个设备收到的下载量。',
        practiceSlice:
          '用 60 分钟比较两份包含不同图片资源的构建，用 APK Analyzer 和 bundletool 标记单一设备的大小变化。',
      },
      {
        toLevel: 2,
        criteria:
          '能用定时任务、唤醒锁或网络活动记录解释一次后台耗电，并验证批处理后仍符合业务时限。',
        commonTrap: '只看电量百分比，没控制观察时长和设备背景任务，就给代码改动归功。',
        practiceSlice:
          '用 90 分钟让样例后台任务分别逐条和批量上传，在同一时间窗对比唤醒次数、执行时长与送达延迟。',
      },
      {
        toLevel: 3,
        criteria: '能把下载预算和后台任务预算落实到可归责的模块，并阻止一次超预算变更进入发布。',
        commonTrap: '只给总包体或总耗电设限，超线后没人知道应调整哪个依赖或任务。',
        practiceSlice:
          '用 2 小时建立一份按 ABI 的包体基线和关键后台任务频次基线，引入一个可控回归，验证报告能指向责任模块。',
      },
    ],
  },
  {
    id: 'apm-system',
    branchId: 'perf',
    tier: 4,
    name: 'APM 体系',
    prerequisites: ['startup-opt', 'jank-opt', 'stability'],
    summary: '建立统一的客户端性能与稳定性指标、采样、告警和跟进机制。',
    whyItMatters: '有可比较的口径、版本分群和责任人，团队才能在用户集中反馈前发现并处理真实退化。',
    transitions: [
      {
        toLevel: 1,
        criteria: '能为一种指标说明起止事件、样本分母和版本或设备维度，并用原始事件手算结果。',
        commonTrap: '指标都叫「启动耗时」，端上从点击算起，报表却从进程创建算起。',
        practiceSlice:
          '用 60 分钟为一组脱敏启动样例编写口径卡，手算带缺失结束事件的一批样本并给出缺失率。',
      },
      {
        toLevel: 2,
        criteria: '能给灰度指标设计最小样本量和对照组，按责任线发送可用于定位的告警。',
        commonTrap: '小流量分组一次异常就报警，值班人员频繁收到无法复现的误报。',
        practiceSlice:
          '用 90 分钟重放模拟灰度数据，设置样本门槛与连续窗口，对真实回归生成含版本、分群和负责模块的告警样例。',
      },
      {
        toLevel: 3,
        criteria:
          '能演练采样口径升级与事故响应，维持版本间比较、控制采集成本，并从告警追到关闭证据。',
        commonTrap: '上线新采样后直接沿用老阈值，样本构成变了还把差异当成真实退化。',
        practiceSlice:
          '用 2 小时设计新旧口径双跑，用重放数据检查偏差与漏报，补一份从告警到恢复观测的演练记录。',
      },
    ],
  },
]
