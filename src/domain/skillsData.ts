import type { SkillNode } from './types'

export const dataSkills: SkillNode[] = [
  {
    id: 'network',
    branchId: 'data',
    tier: 1,
    name: '网络请求',
    prerequisites: [],
    summary: '封装可取消的 HTTP 调用，识别传输失败、协议状态和业务错误。',
    whyItMatters:
      '网络异常时，分类准确才能给用户正确的重试或登录提示，并避免重复提交有副作用的请求。',
    transitions: [
      {
        toLevel: 1,
        criteria:
          '能发出一条请求并区分非 2xx 响应、连接错误和响应解析错误，分别给出可观察的失败结果。',
        commonTrap: '把所有异常转成「网络不可用」，导致后端字段变更被误报成弱网问题。',
        practiceSlice:
          '用 60 分钟给详情请求接 MockWebServer，注入 404、断连和坏 JSON，逐个断言错误分类。',
      },
      {
        toLevel: 2,
        criteria: '能明确哪些请求可重试，验证超时、退出取消和退避期间不会重复执行有副作用的操作。',
        commonTrap: '全局拦截器遇到 I/O 异常就重发订单，没考虑服务器可能已收到第一次提交。',
        practiceSlice:
          '用 90 分钟给 GET 加两次上限的退避，模拟 POST 响应丢失，断言读取可重试、写入按幂等策略核对结果。',
      },
      {
        toLevel: 3,
        criteria:
          '能处理多个并发请求同时收到 401 的场景，确保凭据只刷新一次、轮换有界且日志不泄露令牌。',
        commonTrap: '每个请求各自刷新，先返回的新令牌又被后返回的旧会话结果覆盖。',
        practiceSlice:
          '用 2 小时让假服务器并发返回三次 401，做一次共享刷新并验证刷新失败或退出登录后不会无限重放。',
      },
    ],
  },
  {
    id: 'local-db',
    branchId: 'data',
    tier: 1,
    name: '本地存储',
    prerequisites: [],
    summary: '按数据的生命周期选择本地存储方式，用事务和迁移维护离线数据。',
    whyItMatters: '草稿丢失、更新中断和升级后打不开页面，都需要靠可验证的写入与迁移边界控制。',
    transitions: [
      {
        toLevel: 1,
        criteria: '能把简单偏好和结构化列表分别落到适合的存储中，并验证应用重启后读回正确结果。',
        commonTrap: '把整个列表塞进一个偏好 JSON，新增按状态查询时只能反序列化整份数据。',
        practiceSlice:
          '用 60 分钟把排序方式存入 DataStore、待办存入 Room，重启后验证排序值和按完成状态查询的结果。',
      },
      {
        toLevel: 2,
        criteria: '能写出保留旧数据的 Room 迁移，并验证父子记录的局部写入失败时能一起回滚。',
        commonTrap: '开发时用破坏性重建跑过升级，误把干净安装当成迁移成功。',
        practiceSlice:
          '用 90 分钟从旧版数据库夹具升级到带索引的新表，再向事务中注入一次写入失败，检查存量与回滚结果。',
      },
      {
        toLevel: 3,
        criteria:
          '能为离线编辑制定可重试的同步协议，说明乱序回包、删除和重复同步如何保护用户修改。',
        commonTrap: '拿服务端最后一份列表全量覆盖本地表，把尚未上传的草稿一并删掉。',
        practiceSlice:
          '用 2 小时给待办样例加待同步队列和删除标记，以假服务器重放同一响应并交换到达顺序，核对最终数据。',
      },
    ],
  },
  {
    id: 'image-cache',
    branchId: 'data',
    tier: 2,
    name: '图片与缓存',
    prerequisites: ['network', 'view-draw'],
    summary: '按实际展示尺寸加载图片，管理请求取消、缓存身份和过期策略。',
    whyItMatters:
      '缩略图解码尺寸决定内存压力，缓存身份又关系到账户切换或图片更新时会不会展示错图。',
    transitions: [
      {
        toLevel: 1,
        criteria:
          '能给图片请求设置展示尺寸、占位和错误图，并确认被回收的列表项不会收到旧请求结果。',
        commonTrap: '靠 ImageView 的缩放属性缩小画面，仍在内存里解码原尺寸照片。',
        practiceSlice:
          '用 60 分钟加载一组大图到缩略图列表，用请求监听记录目标尺寸，快速滚动时核对绑定的 URL 和显示结果。',
      },
      {
        toLevel: 2,
        criteria:
          '能设计覆盖图片版本与变换参数的缓存身份，并解释重进页面时是内存命中、磁盘命中还是重新验证。',
        commonTrap: '盲目删掉 URL 查询参数提高命中率，连裁剪参数和图片版本也被折叠。',
        practiceSlice:
          '用 90 分钟构造同一地址的新旧头像与两种裁剪，记录加载来源，验证更新后能取新图且同版本重载能复用缓存。',
      },
      {
        toLevel: 3,
        criteria: '能按设备内存和页面行为设定解码、预取预算，验证命中收益、慢帧和堆峰值的取舍。',
        commonTrap: '只看预取命中率，把用户快速划过的整屏原图都塞进内存。',
        practiceSlice:
          '用 2 小时在低内存配置跑同一段往返滚动，对比按屏幕尺寸解码和原尺寸预取的堆峰值、请求数及首图时间。',
      },
    ],
  },
  {
    id: 'debug-tools',
    branchId: 'data',
    tier: 2,
    name: '调试排障',
    prerequisites: ['network', 'lifecycle'],
    summary: '用受控复现、断点、日志和请求记录缩小故障范围。',
    whyItMatters: '好复现能让另一位工程师看到同一故障路径，减少多人排查各自猜测的时间。',
    transitions: [
      {
        toLevel: 1,
        criteria: '能写出可重复的触发步骤，用过滤后的日志和断点指出第一次出现错误值的位置。',
        commonTrap: '保存整份 logcat 截图就报问题，缺少设备状态和触发时刻，别人对不到相关日志。',
        practiceSlice:
          '用 60 分钟复现一个空列表错误，添加页面和请求关联标记，整理三步复现及一段脱敏日志。',
      },
      {
        toLevel: 2,
        criteria: '能建立两个互斥的故障假设，改变一个条件后用请求记录和线程证据排除其中一个。',
        commonTrap: '一边清缓存一边切网络还重启进程，故障消失也无法解释哪个条件起了作用。',
        practiceSlice:
          '用 90 分钟复现返回页面后数据不刷新的问题，只改变网络响应延时，沿请求与页面时序判断漏发请求还是响应被丢弃。',
      },
      {
        toLevel: 3,
        criteria:
          '能为低复现率故障补低噪声的关联日志或最小采样，拿到足够区分根因的证据并交接给维护方。',
        commonTrap: '打开全量高频日志，改变了竞争时序，还把用户输入留到日志里。',
        practiceSlice:
          '用 2 小时给一个偶发的页面重入故障加不含用户数据的事件序号与采样，注入一次乱序，写一份按序号还原的排障记录。',
      },
    ],
  },
  {
    id: 'memory-opt',
    branchId: 'data',
    tier: 3,
    name: '内存治理',
    prerequisites: ['image-cache', 'art-gc'],
    summary: '用保留链、堆体积和进程开销定位泄漏、分配突增与 OOM 的来源。',
    whyItMatters:
      '持续保留宿主页面、图片解码峰值和原生内存增长的修复点不同，辨清来源能避免频繁强制回收。',
    transitions: [
      {
        toLevel: 1,
        criteria: '能从泄漏报告读出 GC Root 到销毁页面的保留链，指出哪个持有者的寿命超出了预期。',
        commonTrap: '看到 Activity 出现在堆里就判泄漏，没确认它是否已经销毁、仍被什么持有。',
        practiceSlice:
          '用 60 分钟在假单例中保留一个已关闭页面的回调，抓报告，取消注册后重复进入退出并验证保留链消失。',
      },
      {
        toLevel: 2,
        criteria: '能重放高压场景，结合堆快照与进程内存数据区分 Java 保留、图片峰值和原生增长。',
        commonTrap: '只看 Java 堆大小，原生分配上涨时仍误判为「这段没有内存成本」。',
        practiceSlice:
          '用 90 分钟连续打开大图并退出，记录 heap dump 与 dumpsys meminfo，调整解码尺寸后比较峰值和回落值。',
      },
      {
        toLevel: 3,
        criteria:
          '能按机型内存档位验证峰值预算，找出引入回归的版本或操作，并给出可重复的防回归用例。',
        commonTrap: '只在高内存设备验证单次进入，跳过连续往返和缓存已热时的情况。',
        practiceSlice:
          '用 2 小时写一个详情往返二十次的脚本，在低内存配置下保存峰值或回落曲线，写明阈值和误报重试条件。',
      },
    ],
  },
  {
    id: 'stability',
    branchId: 'data',
    tier: 3,
    name: '崩溃稳定性',
    prerequisites: ['memory-opt', 'debug-tools'],
    summary: '聚类分析崩溃与 ANR，并用发布分群和回归证据确认止损结果。',
    whyItMatters: '线上稳定性需要判断用户受影响的范围、优先止损位置，以及修复后指标是否真的下降。',
    transitions: [
      {
        toLevel: 1,
        criteria: '能用对应构建的映射表还原混淆栈，区分 Java 崩溃和 ANR，并解释首个相关业务帧。',
        commonTrap: '把 ANR 栈里主线程处于等待当作根因，未看它在等哪个线程。',
        practiceSlice:
          '用 60 分钟对混淆样例包触发一次崩溃和一次卡住，用对应映射还原栈并分别记录触发步骤。',
      },
      {
        toLevel: 2,
        criteria:
          '能按版本和设备分群，结合受影响用户数与暴露分母决定是否暂停灰度，并为修复补复现验证。',
        commonTrap: '用崩溃绝对次数比较大小流量版本，发布覆盖率一变就误判走势。',
        practiceSlice:
          '用 90 分钟拿一份模拟灰度数据按版本计算受影响用户率，选一个高影响栈写停发阈值与修复回归步骤。',
      },
      {
        toLevel: 3,
        criteria:
          '能把故障聚类、止损决策、恢复指标和防复发检查串成一次闭环，并解释何时可以恢复发布。',
        commonTrap: '修复合入后就结束跟踪，没有检查旧受影响分群是否真的恢复。',
        practiceSlice:
          '用 2 小时桌面演练一次新版 ANR 上升，标明暂停条件、可用回退、恢复观测窗口和一个发布前守护用例。',
      },
    ],
  },
]
