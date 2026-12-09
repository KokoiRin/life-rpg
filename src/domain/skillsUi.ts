import type { SkillNode } from './types'

export const uiSkills: SkillNode[] = [
  {
    id: 'lifecycle',
    branchId: 'ui',
    tier: 1,
    name: '生命周期',
    prerequisites: [],
    summary: '安排页面可见性、视图重建和进程恢复时的订阅与状态保存。',
    whyItMatters:
      '用户旋转屏幕、临时切后台或系统杀进程后回来时，表单和列表应恢复在原来的业务位置。',
    transitions: [
      {
        toLevel: 1,
        criteria:
          '能记录 Activity 和 Fragment 视图的创建销毁顺序，并在视图销毁后停止向旧控件写数据。',
        commonTrap: '把 Fragment 本体的生命周期当成视图生命周期，重进页面后仍操作旧 binding。',
        practiceSlice:
          '用 60 分钟给一个 Fragment 接上计时流，记录返回栈进出前后订阅日志，用 viewLifecycleOwner 验证只更新当前视图。',
      },
      {
        toLevel: 2,
        criteria: '能让表单草稿在配置变更与进程被杀后恢复，并区分临时状态、保存状态和持久数据。',
        commonTrap: '只按旋转键测试 ViewModel，误以为它能跨进程存活。',
        practiceSlice:
          '用 90 分钟让详情页用 SavedStateHandle 恢复筛选和输入，应用退后台后用 adb 杀进程，从最近任务返回核对两项状态。',
      },
      {
        toLevel: 3,
        criteria:
          '能设计多个返回栈共享数据时的订阅边界，并覆盖深链重进、后台恢复和一次性导航重复等异常时序。',
        commonTrap: '给导航动作加重放以防丢事件，返回时却再次打开已经处理过的详情页。',
        practiceSlice:
          '用 2 小时做双 Tab 与深链的最小复现，列出三条进入和返回序列，用导航日志验证每条只跳转一次。',
      },
    ],
  },
  {
    id: 'view-draw',
    branchId: 'ui',
    tier: 1,
    name: 'View 绘制',
    prerequisites: ['lifecycle'],
    summary: '用测量、布局和绘制实现尺寸计算正确、刷新范围可控的 Android View。',
    whyItMatters:
      '自定义控件截字或频繁触发重排时，知道哪一环算错能避免靠固定尺寸和全页刷新掩盖问题。',
    transitions: [
      {
        toLevel: 1,
        criteria:
          '能实现一个支持 padding 和 wrap_content 的 View，并解释 EXACTLY、AT_MOST 分别怎样限制尺寸。',
        commonTrap: '只在固定宽高下调坐标，父容器约束收紧时控件仍回报超出可用空间的尺寸。',
        practiceSlice:
          '用 60 分钟画一个文本徽标，在固定宽度、wrap_content 和窄容器各截一次图，核对文字基线和留白。',
      },
      {
        toLevel: 2,
        criteria: '能区分只需重绘的属性和会改变测量尺寸的属性，证明高频更新没有反复触发布局。',
        commonTrap: '每次动画进度变化都 requestLayout，让整条布局链参与一次无关更新。',
        practiceSlice:
          '用 90 分钟改造带标题的进度条，为 onMeasure 与 onDraw 加计数，分别改变颜色与标题，核对两种更新路径。',
      },
      {
        toLevel: 3,
        criteria:
          '能在复杂页面中定位重复测量的来源，改掉布局反馈后验证 RTL、字体放大及触控区域仍然正确。',
        commonTrap: '靠写死子控件高度减少测量次数，字体放大后布局测试才发现内容被截断。',
        practiceSlice:
          '用 2 小时对一个嵌套商品卡片采集测量次数，调整一处尺寸依赖，再对照 RTL 与放大字体的截图和触控边界。',
      },
    ],
  },
  {
    id: 'recyclerview',
    branchId: 'ui',
    tier: 2,
    name: '列表复用',
    prerequisites: ['view-draw'],
    summary: '让列表项在快速滚动、数据更新和回收再绑定时展示正确且开销稳定。',
    whyItMatters: '错图、错选、点击错项和整屏闪动通常藏在复用或差分身份里，普通静态截图看不出来。',
    transitions: [
      {
        toLevel: 1,
        criteria: '能绑定两种列表项，快速滚动后图片、选中状态和点击目标仍与当前项 ID 对应。',
        commonTrap: '只在选中时设置背景，没给未选中项复位，被复用后就继承上一项的状态。',
        practiceSlice:
          '用 60 分钟做一百条交替选中项，缩小缓存并快速滚动，给复用前后的背景和点击 ID 加断言。',
      },
      {
        toLevel: 2,
        criteria:
          '能为插入、移动与局部字段更新定义正确的 DiffUtil 身份和内容规则，并保留正确的滚动位置。',
        commonTrap: '把位置当 ID，从头插一条就让后面所有项都被判为同一位置的内容变化。',
        practiceSlice:
          '用 90 分钟在样例列表头部插入一项并修改中部点赞数，用 payload 只更新计数，记录实际触发的绑定次数。',
      },
      {
        toLevel: 3,
        criteria:
          '能基于滚动 trace 分辨布局、绑定、图片解码与预取的成本，验证调参在不同设备档位的收益。',
        commonTrap: '为了消掉几次重绑无限拉大缓存，低内存设备挤出更多 GC。',
        practiceSlice:
          '用 2 小时录制一段混合卡片滚动，挑一项绑定工作移出主线程，复测慢帧数以及内存占用。',
      },
    ],
  },
  {
    id: 'compose',
    branchId: 'ui',
    tier: 2,
    name: 'Compose',
    prerequisites: ['kotlin', 'lifecycle'],
    summary: '通过状态提升、稳定标识和副作用管理构建可预测的声明式界面。',
    whyItMatters:
      '表单重置、重组时重复发请求和列表项状态串位，需要理解状态归谁、何时读以及副作用何时重启。',
    transitions: [
      {
        toLevel: 1,
        criteria:
          '能写出由 state 参数渲染、由事件回调更新的组件，并说清输入状态该留在组件还是交给上层。',
        commonTrap: '直接在 Composable 函数体里写网络请求，误把调用次数当作进入页面次数。',
        practiceSlice:
          '用 60 分钟把一个过滤栏改成无状态组件，为两个不同初始状态做预览，再用 UI 测试验证事件回传。',
      },
      {
        toLevel: 2,
        criteria:
          '能给 LazyColumn 的项提供稳定 key，并用合适的 Effect key 验证数据变更、重排和离开页面的行为。',
        commonTrap: '用列表下标当 key，排序后输入进度和展开状态跳到了另一条数据。',
        practiceSlice:
          '用 90 分钟写一个可排序列表，每项保留编辑状态并加载详情。断言移动项不丢输入，切换 ID 时旧任务会取消。',
      },
      {
        toLevel: 3,
        criteria:
          '能用重组计数或 trace 找到高频状态读取的位置，调整读取阶段后对照帧耗时和交互结果。',
        commonTrap: '看到重组就四处加 remember，状态读的位置没变，还多了缓存失效问题。',
        practiceSlice:
          '用 2 小时录制滚动联动标题样例，把只影响位置的状态读取移到布局阶段，比较重组范围和滑动表现。',
      },
    ],
  },
  {
    id: 'render-pipe',
    branchId: 'ui',
    tier: 3,
    name: '渲染管线',
    prerequisites: ['view-draw', 'recyclerview'],
    summary: '沿应用主线程、RenderThread、GPU 和系统合成追踪一帧的交付过程。',
    whyItMatters:
      '同样是滑动不跟手，UI 线程阻塞与 GPU 饱和的修法不同，排查必须先找出慢帧跨过了哪道时限。',
    transitions: [
      {
        toLevel: 1,
        criteria:
          '能在一帧的 trace 上指出 Choreographer、RenderThread 与呈现位置，说明当前刷新率对应的帧间隔。',
        commonTrap: '在高刷屏上也拿 16.7 ms 当每一帧的固定预算。',
        practiceSlice:
          '用 60 分钟抓取一个简单滚动页面的 FrameTimeline，标出正常帧与慢帧的预期和实际时间。',
      },
      {
        toLevel: 2,
        criteria: '能区分主线程录制慢与渲染提交慢，并用合成或过度绘制证据验证自己的判断。',
        commonTrap: '看到应用主线程不忙就认定渲染没问题，漏看 RenderThread 和 GPU。',
        practiceSlice:
          '用 90 分钟在样例中依次加入主线程等待和半透明叠层，抓两份 trace 比较瓶颈位置和过度绘制表现。',
      },
      {
        toLevel: 3,
        criteria:
          '能分析应用与合成进程的关联帧，区分生产晚、队列阻塞和合成超时，并用单变量改动验证归因。',
        commonTrap: '把同一时间窗内任意 GPU 段都归给选中的卡顿帧，忽略实际帧关联。',
        practiceSlice:
          '用 2 小时在可重复动效上把应用帧关联到系统合成帧，去掉一层昂贵离屏效果后复测，保存两组关联帧和结论。',
      },
    ],
  },
]
