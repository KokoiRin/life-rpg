import type { EntryGuide } from './types'
const resource = (title: string, url: string) => ({ title, url })
export const entryGuides: Record<string, EntryGuide> = {
  'kt-core': {
    steps: [
      '挑一个含可空字段的解析函数，列出它应接受的输入和可能的结果。',
      '用密封类型画出成功、缺失与格式错误三种分支，说明各自的返回值。',
      '照文档用安全调用和集合操作把可空输入转换为结果列表。',
      '加入空列表、重复项和错误类型，先预测结果，再用测试核对。',
      '闭卷实现一个带错误报告的解析器，交付源码和覆盖边界的测试。',
    ],
    proofCriteria: '给出解析器及测试，说明类型系统替你消除了哪一种运行时错误。',
    resources: [
      resource('空安全', 'https://kotlinlang.org/docs/null-safety.html'),
      resource('密封类与接口', 'https://kotlinlang.org/docs/sealed-classes.html'),
      resource('集合操作', 'https://kotlinlang.org/docs/collection-operations.html'),
    ],
  },
  'jvm-mem': {
    steps: [
      '选一个页面反复打开的场景，区分预期缓存与应释放的对象。',
      '画出从 GC Root 到页面对象的引用链，标明所有者的生命周期。',
      '采集页面关闭后的堆转储，沿引用路径找到仍然存活的对象。',
      '分别移除与保留监听器，对比相同操作次数后的存活实例数。',
      '独立修复一个可复现的引用泄漏，提交复现步骤和修复前后快照。',
    ],
    proofCriteria: '保留堆快照、引用链和同条件复测记录，解释为何对象现在可回收。',
    resources: [
      resource('内存管理概览', 'https://developer.android.com/topic/performance/memory-overview'),
      resource('采集堆转储', 'https://developer.android.com/studio/profile/capture-heap-dump'),
      resource('ART 垃圾回收诊断', 'https://source.android.com/docs/core/runtime/gc-debug'),
    ],
  },
  components: {
    steps: [
      '给表单页面列出旋转、返回和进程回收后应保留的内容。',
      '画出 Activity 状态迁移图，标出界面状态和持久数据各自的归属。',
      '为页面添加生命周期日志，按官方示例保存并恢复输入。',
      '分别旋转屏幕和在后台终止进程，对比回调顺序及恢复结果。',
      '闭卷交付可恢复表单，用复现录像和日志验证重建后输入一致。',
    ],
    proofCriteria: '提供状态恢复用例、回调轨迹和可运行页面，能解释返回与系统重建的差异。',
    resources: [
      resource(
        'Activity 生命周期',
        'https://developer.android.com/guide/components/activities/activity-lifecycle',
      ),
      resource(
        '保存界面状态',
        'https://developer.android.com/topic/libraries/architecture/saving-states',
      ),
      resource(
        '任务与返回栈',
        'https://developer.android.com/guide/components/activities/tasks-and-back-stack',
      ),
    ],
  },
  profiling: {
    steps: [
      '选一次滑动，写下要测量的时间范围、设备条件和待验证的问题。',
      '画出主线程、渲染线程与帧时间线，标出排队和执行的区别。',
      '按采集指南录制系统 trace，在 Perfetto 中定位一次完整交互。',
      '在调试样例里引入固定耗时，再采同样的 trace，比较两个时间片。',
      '独立诊断一次慢帧，提交带标记的 trace 和可重复的复测步骤。',
    ],
    proofCriteria: '从具体帧追溯到线程活动，给出时间范围、测量条件与复测结果。',
    resources: [
      resource('录制 Android Trace', 'https://perfetto.dev/docs/quickstart/android-tracing'),
      resource('使用 Perfetto UI', 'https://perfetto.dev/docs/visualization/perfetto-ui'),
      resource('系统跟踪概览', 'https://developer.android.com/topic/performance/tracing'),
    ],
  },
  gradle: {
    steps: [
      '选一个常用构建任务，区分配置阶段耗时与任务执行耗时。',
      '画出该任务的输入、输出与依赖，预测再次运行时可跳过的部分。',
      '按文档声明任务输入输出，运行两次并记录任务状态。',
      '分别修改输入、删除输出并启用构建缓存，解释三次执行差异。',
      '独立改进一个增量构建任务，提交脚本及相同条件的前后耗时。',
    ],
    proofCriteria: '提供可运行脚本、任务状态与对照结果，指出哪一项输入决定缓存失效。',
    resources: [
      resource('构建生命周期', 'https://docs.gradle.org/current/userguide/build_lifecycle.html'),
      resource('构建缓存', 'https://docs.gradle.org/current/userguide/build_cache.html'),
      resource('分析构建性能', 'https://docs.gradle.org/current/userguide/performance.html'),
    ],
  },
  'arch-pattern': {
    steps: [
      '选取一个异步列表，列出加载、空数据、成功与错误的用户行为。',
      '画出事件到状态再到界面的单向数据流，明确每个状态的所有者。',
      '按 UI 层指南实现状态持有者，在页面渲染四种结果。',
      '让第二次请求先完成，再旋转屏幕，记录并修复过期结果覆盖问题。',
      '独立交付支持重试的列表，用状态序列测试证明各分支可预测。',
    ],
    proofCriteria: '附上状态转移图、可运行页面和重试测试，说明谁能修改状态。',
    resources: [
      resource('应用架构指南', 'https://developer.android.com/topic/architecture'),
      resource('UI 层设计', 'https://developer.android.com/topic/architecture/ui-layer'),
      resource(
        '生成界面状态',
        'https://developer.android.com/topic/architecture/ui-layer/state-production',
      ),
    ],
  },
  'ai-dev': {
    steps: [
      '选一个可验证的小型重构，写清允许改动的范围及验收条件。',
      '列出模型可见的上下文、需人工确认的假设和可执行的检查。',
      '用公开示例请求一次补丁，逐行审查并运行契约测试。',
      '删去一个关键约束重新生成，设计反例测试揭示两个补丁的差异。',
      '独立交付经过复核的补丁，附提示、验证记录和被拒绝的建议。',
    ],
    proofCriteria: '展示一条从需求、候选补丁到测试结论的记录，解释一次人工取舍。',
    resources: [
      resource('辅助编程使用边界', 'https://docs.github.com/en/copilot/responsible-use'),
      resource(
        '代码审查要点',
        'https://google.github.io/eng-practices/review/reviewer/looking-for.html',
      ),
      resource('Android 测试基础', 'https://developer.android.com/training/testing/fundamentals'),
    ],
  },
}
