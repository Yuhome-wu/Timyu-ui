/**
 * 参考案例的文字数据（纯数据，不含封面导入，可被 node 测试直接引用）。
 *
 * 封面由 template.fixtures.js 绑定；aliases / tags 只服务命令面板检索：
 * 每件作品的搜索目标就是它的 id，单件复盘地址为 `#templates/<id>`。
 *
 * @typedef {Object} CaseReview
 * @property {string} challenge 难点：这次最难判断的问题
 * @property {string} decision 选择：实际采用的做法
 * @property {string} limit 边界：这套做法的适用限制
 *
 * @typedef {Object} CaseAsset
 * @property {string} name 资产名称
 * @property {'复用' | '实验' | '仅限案例'} verdict 可复用程度
 * @property {string} reason 一句判断依据
 *
 * @typedef {Object} CaseRelatedComponent
 * @property {string} label 链接文案
 * @property {string} section 目标板块 id（对应 DOC_SECTIONS）
 * @property {string} target 目标示例卡 docId（对应 DOC_SEARCH_TARGETS）
 *
 * @typedef {Object} CaseShowcaseData
 * @property {string} id 作品 id，同时是 `#templates/<id>` 的路由目标
 * @property {string} date 日期（YYYY.M.D）
 * @property {string} title 标题
 * @property {'参考复现' | '交互实验'} kind 作品类型
 * @property {string} intro 一句介绍
 * @property {string} source 来源
 * @property {string} license 许可
 * @property {CaseReview} review 复盘三问
 * @property {CaseAsset[]} assets 资产筛选结论
 * @property {CaseRelatedComponent[]} relatedComponents 可为空：没有真实关联就留空
 * @property {string[]} aliases 作品专属搜索别名（命令面板用）
 * @property {string[]} tags 低优先级搜索标签（命令面板用）
 * @property {string} [previewUrl] 独立案例地址（有则可直接打开）
 * @property {'crystal'} [experiment] 需要专属舞台的实验标识
 */

/** @type {CaseShowcaseData[]} 首项固定为首页精选案例。 */
export const CASE_SHOWCASE_DATA = [
  {
    id: '2026.12.7',
    date: '2026.12.7',
    title: '数据仪表盘',
    kind: '参考复现',
    intro:
      '把营收、客户和订单放在同一张工作台。上方展示关键指标，下方并排呈现趋势图、客户分布和业务明细。',
    source: '按提供的中文仪表盘截图复现，保留 2026.12.7 验收版本。',
    license: '参考图的再分发授权未注明，仅作复现记录。',
    review: {
      challenge: '在同一屏里，怎样让人先看清指标，再核对变化和订单？',
      decision: '把筛选和指标放在顶部，趋势与分布并排，明细留在下方。',
      limit: '图表坐标跟随原图。数据或容器会变化时，改用自适应图表。',
    },
    assets: [
      { name: '可搜索选择框', verdict: '复用', reason: '键盘可筛选，其他筛选入口直接沿用。' },
      { name: '手绘图表坐标', verdict: '仅限案例', reason: '坐标按固定画布手绘，容器一变就会错位。' },
    ],
    relatedComponents: [
      { label: 'MagicCard', section: 'motion', target: 'MagicCard' },
      { label: 'BorderBeam', section: 'motion', target: 'MagicCard' },
      { label: 'SearchableSelect', section: 'patterns', target: 'SearchableSelect' },
      { label: 'CommandCombobox', section: 'patterns', target: 'CommandCombobox' },
      { label: 'CursorFeedbackToast', section: 'patterns', target: 'NotificationPopover' },
    ],
    aliases: ['Dashboard', 'dashboard', '仪表盘'],
    tags: [
      'Light Canonical',
      'MagicCard',
      'BorderBeam',
      'SearchableSelect',
      'CommandCombobox',
      'CursorFeedbackToast',
    ],
    previewUrl: './cases/2026.12.7/index.html',
  },
  {
    id: '2026.12.8',
    date: '2026.12.8',
    title: '等离子晶球',
    kind: '交互实验',
    experiment: 'crystal',
    intro: '移动指针，看电弧与粒子如何围绕球面偏转。',
    source: '来自 2026.12.8 的 CrystalizedBall 实验，使用原生 WebGL 绘制。',
    license: '保留为独立实验，未附单独的开源许可。',
    review: {
      challenge: '怎样让发光的球体看起来有纵深？',
      decision: '电弧沿球面弯曲，远近粒子大小不同。移动指针时，附近的光线随之偏转。',
      limit: '连续渲染会占用图形资源，进入作品时先展示静帧。',
    },
    assets: [
      { name: '粒子与电弧', verdict: '实验', reason: '尚缺跨设备性能验证。' },
      { name: '画面配色', verdict: '仅限案例', reason: '为黑底发光画面调色，不能当正文配色。' },
    ],
    relatedComponents: [],
    aliases: ['CrystalizedBall', '晶球', 'WebGL'],
    tags: ['WebGL', '粒子', '电弧'],
  },
];

/**
 * 作品页 target → 案例条目。空字符串与未知 id 一律返回 null，页面据此回退列表。
 *
 * @param {string} [id] Hash 中 `#templates/<id>` 的 id 部分
 * @returns {CaseShowcaseData | null}
 */
export function getCaseShowcaseData(id) {
  if (!id) return null;
  return CASE_SHOWCASE_DATA.find((item) => item.id === id) ?? null;
}
