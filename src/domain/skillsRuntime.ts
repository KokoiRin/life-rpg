import type { SkillNode } from './types'

export const runtimeSkills: SkillNode[] = [
  {
    id: 'kotlin',
    branchId: 'runtime',
    tier: 1,
    name: 'Kotlin',
    prerequisites: [],
    summary: '用空安全、密封类型和集合操作，把业务数据的边界和分支写清楚。',
    whyItMatters:
      '服务端加字段、Java 接口漏标空值或业务状态增加时，清楚的类型能把线上异常提前暴露在编译和测试阶段。',
    transitions: [
      {
        toLevel: 1,
        criteria:
          '能把含空字段的接口对象转换成页面数据，并说清哪些字段缺失时可以展示默认值、哪些必须拒绝。',
        commonTrap: '一路使用 !! 或 orEmpty，让缺失的订单标识混进正常结果。',
        practiceSlice:
          '用 60 分钟写一个订单 DTO 转换器，给缺失 ID、空备注和完整数据各写一个样例断言。',
      },
      {
        toLevel: 2,
        criteria: '能用密封类型表达加载结果，新增一种状态时让编译器指出所有需要处理的分支。',
        commonTrap: '用若干可空字段和布尔值拼状态，最后靠 else 吞掉不合法的组合。',
        practiceSlice:
          '用 90 分钟改造现有结果类型，新增「需要重新登录」状态，用穷尽 when 和三条测试验证调用方。',
      },
      {
        toLevel: 3,
        criteria:
          '能在 Kotlin 与 Java 混用的模块中定位平台类型导致的崩溃，并设计便于调用方渐进升级的类型边界。',
        commonTrap: '只改 Kotlin 调用点的安全调用，继续让平台类型穿过模块接口。',
        practiceSlice:
          '用 2 小时为一个未标注空性的 Java 接口补适配层，保留旧调用入口，用 Java 与 Kotlin 各验证有值和空值。',
      },
    ],
  },
  {
    id: 'coroutines',
    branchId: 'runtime',
    tier: 2,
    name: '协程与 Flow',
    prerequisites: ['kotlin'],
    summary: '用结构化并发管理任务存活范围，用 Flow 把异步变化交给合适的订阅者。',
    whyItMatters:
      '搜索串结果、取消后仍弹错和页面重建触发重复请求，往往能从协程范围和流的共享方式找到原因。',
    transitions: [
      {
        toLevel: 1,
        criteria:
          '能指出请求在哪个作用域启动，实测取消作用域后挂起任务退出，并让取消异常继续向上传播。',
        commonTrap:
          '用 runCatching 把 CancellationException 包装成业务失败，导致退出页面时弹错误提示。',
        practiceSlice:
          '用 60 分钟写一个挂起请求的假实现，分别测试成功和中途取消，断言取消分支不会发出失败事件。',
      },
      {
        toLevel: 2,
        criteria:
          '能做出仅展示最新关键词结果的搜索页，并说明停止收集与上游共享停止的时间为何可能不同。',
        commonTrap: '每次输入都 launch 请求，最后按返回顺序覆盖列表。',
        practiceSlice:
          '用 90 分钟搭一个 debounce 与 flatMapLatest 搜索流，让第一个假请求比第二个慢，用虚拟时间证明旧结果不会出现。',
      },
      {
        toLevel: 3,
        criteria:
          '能根据失败隔离、订阅共享与重启语义设计多数据源聚合，验证单路失败、无人订阅、重新订阅时的上游行为。',
        commonTrap: '为保住订阅直接在末尾 catch 并塞空值，流完成后再也收不到数据。',
        practiceSlice:
          '用 2 小时做两路聚合夹具，在一路注入瞬时错误，验证局部重试次数、零订阅后停止和重订阅时的请求次数。',
      },
    ],
  },
  {
    id: 'concurrency',
    branchId: 'runtime',
    tier: 2,
    name: '并发与线程',
    prerequisites: ['kotlin'],
    summary: '为共享状态定义线程归属和同步边界，避免竞争、阻塞与任务积压。',
    whyItMatters:
      '库存计数偶尔偏差、账号切换后读到旧数据、主线程等待后台锁，都需要用具体交错时序来定位。',
    transitions: [
      {
        toLevel: 1,
        criteria: '能用控制时序的测试复现读改写丢失更新，并区分可见性问题与操作原子性问题。',
        commonTrap: '给计数器加 volatile 后就认为自增是原子的。',
        practiceSlice:
          '用 60 分钟让两个线程在屏障前读到同一个计数，再同时写回。改用原子更新并验证没有丢计数。',
      },
      {
        toLevel: 2,
        criteria: '能为复合状态选择单写者或锁，并验证两个字段在并发读写时始终满足业务约束。',
        commonTrap: '把状态拆成两个 Atomic 字段，读方仍可能拿到一新一旧。',
        practiceSlice:
          '用 90 分钟构造账号与凭据同时切换的夹具，改成提交一份不可变快照，并用交错测试验证配对关系。',
      },
      {
        toLevel: 3,
        criteria:
          '能把主线程等待定位到具体锁持有者，划出可缩短的临界区，并测量并发改造对延迟与正确性的影响。',
        commonTrap: '线程池一加大就看平均延迟，以为消除了锁竞争，实际把排队推到下游。',
        practiceSlice:
          '用 2 小时在样例缓存的锁内注入慢操作，抓等待栈，移出独立 I/O 后对比 P95 与并发读写断言。',
      },
    ],
  },
  {
    id: 'art-gc',
    branchId: 'runtime',
    tier: 3,
    name: 'ART / GC',
    prerequisites: ['concurrency'],
    summary: '结合 ART 的执行轨迹、对象分配与垃圾回收，解释运行时开销从哪里来。',
    whyItMatters: '把频繁分配误当泄漏，或把首次执行开销误归给业务逻辑，会在错误的地方花时间。',
    transitions: [
      {
        toLevel: 1,
        criteria: '能在固定交互中指出分配尖峰与 GC 后堆基线，并据此区分短命对象洪峰和持续保留。',
        commonTrap: '看到内存曲线上升就判定泄漏，没看回收后的基线。',
        practiceSlice:
          '用 60 分钟在示例页分别制造短命数组和被列表保留的数组，录一次分配与堆曲线，对照两个阶段的基线。',
      },
      {
        toLevel: 2,
        criteria: '能从回收事件与线程调度轨迹找出真正的暂停区间，解释一次慢帧是否与分配压力有关。',
        commonTrap: '把 GC 线程活动时长全算作应用停顿，忽略回收器并行工作的部分。',
        practiceSlice:
          '用 90 分钟给滚动样例制造临时对象，记录慢帧与 GC 暂停，减少热路径分配后在同一设备重测。',
      },
      {
        toLevel: 3,
        criteria:
          '能在相同发布包、设备和启动路径下控制编译状态，用重复测量区分编译预热、类初始化和对象分配的贡献。',
        commonTrap: '拿已经跑热的调试包和首次启动的发布包比较，然后把差异归给 ART 的编译策略。',
        practiceSlice:
          '用 2 小时给一条热点路径加 trace 区间，借 Macrobenchmark 比较两种编译条件，各跑数轮并写清可解释的差异。',
      },
    ],
  },
  {
    id: 'ndk',
    branchId: 'runtime',
    tier: 3,
    name: 'NDK 底层',
    prerequisites: ['art-gc'],
    summary: '维护 JNI 调用与原生资源边界，并用符号化栈定位 Native 层故障。',
    whyItMatters: '图像处理、音视频和原生 SDK 出错时，能复现和符号化故障才有可修复的调用点。',
    transitions: [
      {
        toLevel: 1,
        criteria:
          '能接通一个 Kotlin 到 C++ 的函数，在运行设备上验证参数与返回值，并定位声明和本地符号不匹配。',
        commonTrap: '把能在模拟器加载视作所有 ABI 的库都已打包。',
        practiceSlice:
          '用 60 分钟写一个字节校验和 JNI 示例，核对 APK 的 ABI 目录，再故意改错签名记录加载失败的错误信息。',
      },
      {
        toLevel: 2,
        criteria: '能明确 JNI 引用和原生缓冲区的所有权，保证正常返回、异常和取消路径都释放资源。',
        commonTrap: '把 JNI 局部引用保存到异步线程，第一次成功后就认为生命周期没问题。',
        practiceSlice:
          '用 90 分钟给小型 Native 缓冲区加 RAII 释放，在批量调用中注入中途失败，用计数证明分配和释放能配平。',
      },
      {
        toLevel: 3,
        criteria: '能用与故障构建匹配的符号定位原生崩溃行，构造复现并验证修复覆盖受影响的 ABI。',
        commonTrap: '用同版本号的另一次构建做符号化，因地址看起来合理就信了栈顶。',
        practiceSlice:
          '用 2 小时让样例 JNI 在非法索引下崩溃，按 build ID 匹配符号并加边界校验；在两种可用 ABI 上跑同一输入。',
      },
    ],
  },
]
