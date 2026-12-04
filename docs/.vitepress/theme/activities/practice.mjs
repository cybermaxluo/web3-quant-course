// 全部输入为教学假设；金额以统一教学单位表示，不读取行情或提交订单。
const control = (key, label, min, max, step, value, unit) => ({ key, label, min, max, step, value, unit })
const metric = (label, value, unit = '', digits = 2) => ({ label, value, unit, digits })
const mean = values => values.reduce((sum, value) => sum + value, 0) / values.length
const loss = (probability, outcome) => (probability - outcome) ** 2
const pairedRecords = [
  { p: 0.70, market: 0.60, y: 1 },
  { p: 0.40, market: 0.50, y: 0 },
  { p: 0.60, market: 0.55, y: 1 },
  { p: 0.30, market: 0.35, y: 0 },
]
const thresholdEvents = [
  { score: 0.01, net: -4 }, { score: 0.03, net: 2 },
  { score: 0.05, net: 3 }, { score: 0.07, net: -8 },
  { score: 0.09, net: 4 }, { score: 0.11, net: 1 },
]

export const activities = {
  day21: {
    title: '冻结复盘点：前两条很好，四条之后呢？',
    question: '规则事前约定看完四个事件再复盘。如果只展示前两条，你对模型的印象会怎样变化？',
    controls: [control('observed', '按顺序展示的已到达事件', 0, 4, 1, 4, '个')],
    evaluate({ observed }) {
      const forecasts = [0.6, 0.3, 0.7, 0.4]
      const outcomes = [1, 0, 0, 1]
      const losses = forecasts.map((p, index) => loss(p, outcomes[index]))
      const visible = losses.slice(0, observed)
      return {
        metrics: [
          metric('当前模型 Brier', observed ? mean(visible) : '尚无已观察结果', '', 4),
          metric('当前市场 Brier', observed ? 0.25 : '尚无已观察结果', '', 4),
          metric('当前配对差', observed ? mean(visible) - 0.25 : '尚无已观察结果', '', 4),
          metric('冻结四条的最终配对差', mean(losses) - 0.25, '', 4),
          metric('复盘状态', observed === 4 ? '已到冻结复盘点' : '尚未到冻结复盘点'),
        ],
        explanation: '四个合成事件的模型概率依次为 0.6、0.3、0.7、0.4，结果为 1、0、0、1；同刻市场概率均为 0.5。配对差＝模型 Brier−市场 Brier，负值表示本批模型误差较低。这里为教学公开四条完整结果；真实前向观察不能提前知道末尾结果。提前停在好看的位置会改变原研究问题。',
        chart: visible.map((value, index) => ({ label: `事件 ${index + 1} 配对差`, value: value - 0.25 })),
      }
    },
    takeaway: '先约定复盘时点，再保留完整样本；观察过程中的好结果不能替代冻结后的主要评价。',
    quiz: [
      { question: '前两条平均配对差为负，但冻结规则要求四条。哪项做法符合规则？', options: ['立即宣布验证成功', '继续保存全部事件，到约定时点按原指标复盘', '删掉后来失败的事件'], answer: 1, explanation: '选择有利时点停止会引入选择偏差。中途结果可以记录，但主要评价仍遵循冻结规则。' },
      { question: '同一个事件每天更新十次，十天得到多少个独立事件结果？', options: ['100 个', '10 个', '仍然只有 1 个事件结果'], answer: 2, explanation: '更新记录共享同一个结算结果，不能直接当作独立事件扩充样本量。' },
      { question: '冻结后发现输入使用了未来信息，正确处理是？', options: ['保留错误与发现时间，停止受污染流程并发布修订版', '覆盖旧记录，让表格看起来一致', '为了遵守预注册继续使用错误字段'], answer: 0, explanation: '冻结要求修改可追踪，并不要求坚持已知错误。修订后需要新的前向样本。' },
    ],
  },
  day22: {
    title: '日志分母：登记六条，不代表六条能评分',
    question: '增加待结算或缺基线记录，会改变覆盖率；它们应该改变已有效配对的 Brier 吗？',
    controls: [
      control('pairs', '按顺序取用的有效配对', 0, 4, 1, 4, '个'),
      control('pending', '待结算事件', 0, 10, 1, 1, '个'),
      control('missing', '已结算但缺基线事件', 0, 10, 1, 1, '个'),
      control('invalid', '已结算但含未来信息事件', 0, 10, 1, 0, '个'),
    ],
    evaluate({ pairs, pending, missing, invalid }) {
      const total = pairs + pending + missing + invalid
      const settled = pairs + missing + invalid
      const selected = pairedRecords.slice(0, pairs)
      const model = pairs ? mean(selected.map(record => loss(record.p, record.y))) : null
      const market = pairs ? mean(selected.map(record => loss(record.market, record.y))) : null
      return {
        metrics: [
          metric('总登记数', total, '个', 0), metric('已结算数', settled, '个', 0),
          metric('有效配对数', pairs, '个', 0),
          metric('全部登记覆盖率', total ? pairs / total * 100 : '尚无登记', '%'),
          metric('已结算可评分率', settled ? pairs / settled * 100 : '尚无已结算事件', '%'),
          metric('模型 Brier', model ?? '尚无有效配对', '', 5),
          metric('市场 Brier', market ?? '尚无有效配对', '', 5),
          metric('配对差', pairs ? model - market : '尚无有效配对', '', 5),
        ],
        explanation: '四条可用记录的模型概率为 0.70、0.40、0.60、0.30，市场概率为 0.60、0.50、0.55、0.35，结果为 1、0、1、0。四种状态在本实验中互斥；缺基线与未来信息记录均已结算。增加不完整记录只改变分母，不能把未知结果填成 0，也不能把资格筛选变成按对错挑选。',
        chart: [{ label: '有效配对', value: pairs }, { label: '待结算', value: pending }, { label: '缺基线', value: missing }, { label: '未来信息无效', value: invalid }],
      }
    },
    takeaway: '同时报告登记数、已结算数和有效配对数，让每个分母都有明确含义。',
    quiz: [
      { question: '待结算事件的结果字段应如何处理？', options: ['填 0 方便计算', '保留为空并记录待结算状态', '填模型概率代替结果'], answer: 1, explanation: '0 表示明确的失败结果，不表示未知。待结算记录保留在日志中，但暂不进入结果评分。' },
      { question: '登记 6 条、结算 5 条、有效配对 4 条，已结算可评分率是多少？', options: ['66.7%', '83.3%', '80%'], answer: 2, explanation: '已结算可评分率用 4÷5＝80%；4÷6≈66.7% 是全部登记覆盖率。' },
      { question: '四条配对的模型 Brier 较低，能够直接说明什么？', options: ['本批有效配对中模型的平均平方误差较低', '模型已经证明长期盈利', '所有模拟挂单都会成交'], answer: 0, explanation: '短期评分比较只支持这一批样本的描述；长期稳定性和执行收益需要另外的证据。' },
    ],
  },
  day23: {
    title: '同一期望，两种共同失败结构',
    question: '三个不同事件的合约拥有相同支付结构与边际成功概率。结果独立与结果完全一致时，全部失败的概率是否相同？',
    controls: [
      control('positions', '合约数量', 1, 8, 1, 3, '个'),
      control('probability', '假定单事件成功概率', 0, 100, 5, 60, '%'),
      control('stake', '每个合约支付金额', 0, 1000, 10, 100, '教学金额'),
    ],
    evaluate({ positions, probability, stake }) {
      const p = probability / 100
      const independent = (1 - p) ** positions * 100
      const identical = (1 - p) * 100
      return {
        metrics: [
          metric('总期望净收益', positions * (stake / 0.5 * p - stake), '教学金额'),
          metric('全部失败时合约损失', positions * stake, '教学金额'),
          metric('独立情景：全部失败', independent, '%', 3),
          metric('同结果情景：全部失败', identical, '%', 3),
        ],
        explanation: '每份价格固定为 0.50，成功兑付 1、失败兑付 0，完全支付且忽略费用。独立情景的全部失败概率为 (1−p) 的合约数量次方；同结果情景为 1−p。两种结构的期望可相同，但尾部不同；这里展示两种明确假设，并未估计现实相关性。金额为 0 时没有资金损失，事件本身仍可能失败。',
        chart: [{ label: '独立：全部失败概率（%）', value: independent }, { label: '同结果：全部失败概率（%）', value: identical }],
      }
    },
    takeaway: '合约名称与平台数量不能证明分散；先查共同原因，再讨论依赖结构。',
    quiz: [
      { question: '三份不同事件合约都依赖同一政策，哪项判断更合理？', options: ['名字不同就已经分散', '放在不同平台就完全独立', '需要检查政策失败时是否会共同失败'], answer: 2, explanation: '共同原因可能让不同事件同时受损；平台与名称的差异不能消除这种关系。' },
      { question: '权益从 1000 升至 1100，再降到 880，最大回撤是多少？', options: ['12%', '20%', '22%'], answer: 1, explanation: '回撤以此前高点为分母：(1100−880)÷1100＝20%，不是以最初资金作分母。' },
      { question: '为什么不能把估计概率直接代入 Kelly 就当真实仓位建议？', options: ['估计概率可能有误，而且相关性、费用与执行约束未被单笔公式覆盖', 'Kelly 永远只会给出零', '样本少时公式会自动变保守'], answer: 0, explanation: '理想公式依赖概率和执行假设；输入错误会被放大，公式不会自动证明这些假设可靠。' },
    ],
  },
  day24: {
    title: '重复证据：转发次数不应变成更新次数',
    question: '一条原始公告被多篇文章转发。如果把每篇都当独立新证据，概率会被推高多少？',
    controls: [
      control('prior', '教学先验概率', 0, 100, 5, 40, '%'),
      control('likelihood', '假定原始证据似然比', 1, 5, 0.5, 3, '倍'),
      control('copies', '同源材料总篇数', 1, 5, 1, 2, '篇'),
    ],
    evaluate({ prior, likelihood, copies }) {
      const p = prior / 100
      const once = p * likelihood / (1 - p + p * likelihood) * 100
      const repeatedRatio = likelihood ** copies
      const repeated = p * repeatedRatio / (1 - p + p * repeatedRatio) * 100
      return {
        metrics: [
          metric('一次证据更新后概率', once, '%'),
          metric('错误重复更新后概率', repeated, '%'),
          metric('两种算法相差', repeated - once, '个百分点'),
          metric('独立原始来源数量', 1, '个', 0),
        ],
        explanation: '本实验明确假定所有材料只转述同一条证据，没有新增独立信息。正确算法只乘一次似然比；错误算法按篇数重复相乘。似然比是给定教学参数，不是按媒体名气或 AI 语气打分得到的值。先验取 0 或 1 时，有限似然比不会改变这个极端先验，这也提醒我们不要随意声称绝对确定。',
        chart: [{ label: '只更新一次（%）', value: once }, { label: '错误重复更新（%）', value: repeated }],
      }
    },
    takeaway: '追溯原始来源、去除重复，再判断证据是否支持主张；没有可校准映射时可以暂不更新概率。',
    quiz: [
      { question: '五个网站都引用同一公告，能否直接把同一似然比连乘五次？', options: ['能，因为网站有五个', '不能，先查是否有独立新增信息', '只要链接有效就能'], answer: 1, explanation: '域名不同不代表条件独立。同源转述不能自动成为五次独立观察。' },
      { question: 'AI 输出 10 条事实，8 条正确，人工标注应有 12 条。精确率和召回率是？', options: ['80% 和约 66.7%', '约 66.7% 和 80%', '80% 和 100%'], answer: 0, explanation: '精确率＝8÷10；召回率＝8÷12。删除错误输出也不会自动补齐漏掉的事实。' },
      { question: '10:20 的转述称项目有望获批，预测截点是 10:15。可以如何使用？', options: ['回填为截点前的已知消息', '直接视为已经正式批准', '不能进入 10:15 的信息集，且需区分计划与批准'], answer: 2, explanation: '必须同时检查公开时间和结算谓词；转述的时间与含义都不能被改写成有利证据。' },
    ],
  },
  day25: {
    title: '联合压力：价格、费用与等待一起改变',
    question: '原本 4 个教学金额的净期望，能否承受更贵的成交价、更高费用和 180 天等待？',
    controls: [
      control('probability', '假定成功概率', 0, 100, 5, 60, '%'),
      control('price', '压力后的最终成交均价', 0.01, 0.99, 0.01, 0.62, '教学金额/份'),
      control('fee', '压力后的每份费用', 0, 0.1, 0.01, 0.02, '教学金额/份'),
      control('days', '资金占用天数', 0, 720, 30, 180, '天'),
      control('annualRate', '假设年机会成本率', 0, 30, 1, 10, '%'),
    ],
    evaluate({ probability, price, fee, days, annualRate }) {
      const payout = 100 * probability / 100
      const baseline = payout - 56
      const outlay = 100 * (price + fee)
      const stressed = payout - outlay
      const capitalDays = outlay * days
      const opportunityCost = capitalDays * annualRate / 100 / 365
      return {
        metrics: [
          metric('基准净期望', baseline, '教学金额'),
          metric('压力后实际支出', outlay, '教学金额'),
          metric('压力后净期望', stressed, '教学金额'),
          metric('资金占用', capitalDays, '教学金额·天'),
          metric('假设机会成本', opportunityCost, '教学金额', 4),
          metric('计入机会成本后净期望', stressed - opportunityCost, '教学金额', 4),
        ],
        explanation: '固定模拟成交 100 份。基准价 0.55、每份费用 0.01，基准支出 56；两种执行情景使用同一概率。压力均价已包含延迟和跨档影响，不再另扣滑点。机会成本＝含费用的占用资金×年率×天数÷365，是比较假设而非真实扣费；结算争议本身仍未被这个数字概括。',
        chart: [{ label: '基准净期望', value: baseline }, { label: '压力后净期望', value: stressed }, { label: '再计机会成本', value: stressed - opportunityCost }],
      }
    },
    takeaway: '联合情景必须重新计算最终现金支出；已经包含在成交价中的成本不要重复扣除。',
    quiz: [
      { question: '40 份以 0.55、60 份以 0.60 成交，正确均价是？', options: ['0.575', '0.60', '0.58'], answer: 2, explanation: '数量加权均价＝(40×0.55＋60×0.60)÷100＝0.58，不能只平均两档价格。' },
      { question: '按 10% 年率算出的等待机会成本属于什么？', options: ['平台已经收取的手续费', '用于比较方案的假设成本', '确定能获得的无风险收益'], answer: 1, explanation: '机会成本率是比较假设，必须与真实现金扣款区分，也不是保证可获得的收益。' },
      { question: '分别通过费用和延迟压力测试，能否保证联合情景通过？', options: ['不能，联合影响可能耗尽剩余优势', '能，只需取两项中较小的损失', '能，因为单项压力已重复检查'], answer: 0, explanation: '多个因素可以共同恶化；应明确最终价格与费用如何形成，避免漏项或重复计费。' },
    ],
  },
  day26: {
    title: '阈值邻域：把最好的一格放回全表',
    question: '阈值 0.08 看起来比冻结主参数 0.04 更好。这是稳健优势，还是恰好排除了一条亏损？',
    controls: [
      control('threshold', '探索阈值（按事前净优势分数筛选）', 0, 0.12, 0.01, 0.04, '分数'),
      control('extraCost', '固定集合每次决策额外成本', 0, 5, 0.5, 0, '教学金额/事件'),
    ],
    evaluate({ threshold, extraCost }) {
      const selected = thresholdEvents.filter(event => event.score >= threshold)
      const total = selected.reduce((sum, event) => sum + event.net, 0)
      const adjusted = total - selected.length * extraCost
      return {
        metrics: [
          metric('当前纳入事件数', selected.length, '个', 0),
          metric('当前基准总净收益', total, '教学金额'),
          metric('扣额外成本后总净收益', adjusted, '教学金额'),
          metric('扣额外成本后平均收益', selected.length ? adjusted / selected.length : '无模拟成交', '教学金额/事件'),
          metric('冻结主参数总净收益', 0, '教学金额'),
          metric('基准盈亏平衡额外成本', selected.length ? (total >= 0 ? total / selected.length : '基准已亏损') : '无模拟成交', '教学金额/事件'),
        ],
        explanation: '六个事前净优势分数为 0.01、0.03、0.05、0.07、0.09、0.11；对应事后模拟净收益为 −4、2、3、−8、4、1，已经包含基准成本。每个事件按分数≥阈值纳入，再对固定集合扣额外成本。冻结主参数 0.04 的原始总收益始终为 0，其余结果是诊断，不能追认为事前验证。分数没有被校准为成功概率。',
        chart: [0.02, 0.04, 0.06, 0.08, 0.10].map(value => ({
          label: `阈值 ${value.toFixed(2)}`,
          value: thresholdEvents.filter(event => event.score >= value).reduce((sum, event) => sum + event.net - extraCost, 0),
        })),
      }
    },
    takeaway: '一起保留阈值、样本量和成本口径；看到最佳参数之后改变规则，需要新的数据验证。',
    quiz: [
      { question: '看完表才选出阈值 0.08，应该如何报告？', options: ['已验证最优策略', '把旧设计日期改为今天之前', '作为探索性候选，原主要结果继续保留'], answer: 2, explanation: '同一批结果不能既用于选参数，又作为独立验证；新规则需要未来样本。' },
      { question: '两次决策总净收益为 5，每次再增加成本 2，剩余多少？', options: ['1', '3', '5'], answer: 0, explanation: '固定两次决策的额外成本是 2×2＝4，剩余总净收益为 1。' },
      { question: '所有相邻参数都盈利，是否足以排除数据泄漏？', options: ['是，平滑曲线说明数据正确', '否，共同的数据错误可能污染全部参数', '只要参数数量超过五个就足够'], answer: 1, explanation: '参数邻域只诊断敏感性；时间戳、数据来源与训练测试分割仍要独立审查。' },
    ],
  },
  day27: {
    title: '容量与资源账：扩大数量，净期望会线性增长吗？',
    question: '最优报价只有 50 份。增加到 150、250 份，再计入研究成本，结果如何变化？',
    controls: [
      control('quantity', '每次计划数量', 0, 300, 10, 150, '份'),
      control('opportunities', '30 天窗口内假定机会数', 0, 60, 1, 40, '次'),
      control('hours', '窗口内审核时间', 0, 40, 1, 8, '小时'),
      control('hourlyValue', '假设每小时时间价值', 0, 100, 5, 25, '教学金额/小时'),
    ],
    evaluate({ quantity, opportunities, hours, hourlyValue }) {
      const depth = [[50, 0.55], [100, 0.60], [100, 0.66]]
      let remaining = quantity
      let priceCost = 0
      for (const [available, price] of depth) {
        const filled = Math.min(remaining, available)
        priceCost += filled * price
        remaining -= filled
      }
      const filled = quantity - remaining
      const outlay = priceCost + filled * 0.01
      const net = filled * 0.62 - outlay
      const monthly = net * opportunities
      const cashBalance = monthly - 110
      const timeCost = hours * hourlyValue
      return {
        metrics: [
          metric('实际模拟成交数量', filled, '份', 0), metric('未成交数量', remaining, '份', 0),
          metric('单次总支出', outlay, '教学金额'), metric('单次净期望', net, '教学金额'),
          metric('月度交易净期望', monthly, '教学金额'),
          metric('扣现金成本后', cashBalance, '教学金额'),
          metric('假设时间成本', timeCost, '教学金额'),
          metric('计入时间成本后', cashBalance - timeCost, '教学金额'),
          metric('窗口内平均占用资金', opportunities * outlay * 7 / 30, '教学金额'),
        ],
        explanation: `三档卖价为 50 份×0.55、100 份×0.60、100 份×0.66；p＝0.62，每份费用 0.01。仅计算实际模拟成交的 ${filled} 份，超出深度的 ${remaining} 份保持未成交。每次机会假定重新有同样深度，固定月度现金成本 110，时间成本另列；各笔均假定在 30 天窗口内完整占用 7 天。平均占用不等于峰值，不能据此认定资金一定够用。`,
        chart: [{ label: '交易净期望', value: monthly }, { label: '扣现金成本', value: cashBalance }, { label: '再计时间成本', value: cashBalance - timeCost }],
      }
    },
    takeaway: '规模受价格档位与资源约束；现金、时间和资金占用分别记账，不把假设期望写成已实现收入。',
    quiz: [
      { question: '50 份的净期望为 3，能否直接把 500 份写成 30？', options: ['能，份数扩大十倍就线性增长', '不能，需要核对更深报价和实际可成交数量', '只要账户余额够就能'], answer: 1, explanation: '更大订单可能消耗更差报价；本例总可见深度只有 250 份，不能凭空补齐成交。' },
      { question: '月度交易净期望 160，现金成本 110，时间成本 200，完整口径剩多少？', options: ['50', '160', '−150'], answer: 2, explanation: '160−110−200＝−150。50 是扣现金成本后的另一口径，两个数字不能混称已实现利润。' },
      { question: '平均占用资金约 831，为什么不能据此认定准备 831 足够？', options: ['同时等待结算可能产生更高峰值', '平均值必然大于峰值', '未结算资金可以无限重复使用'], answer: 0, explanation: '平均值不约束每个时点，资金峰值需要依据实际重叠时间计算。' },
    ],
  },
  day28: {
    title: '结论的承重：一条事件能否改变方向？',
    question: '八条配对的平均差略为负。如果暂不计入最大改善事件，诊断结果会翻转吗？',
    controls: [control('omitted', '影响诊断暂不计入的事件编号（0＝不移除）', 0, 8, 1, 1, '号')],
    evaluate({ omitted }) {
      const differences = [-0.10, 0.02, -0.05, 0.08, -0.03, 0.01, -0.04, 0.07]
      const diagnostic = differences.filter((_, index) => index + 1 !== omitted)
      const originalMean = mean(differences)
      const diagnosticMean = mean(diagnostic)
      return {
        metrics: [
          metric('原始八条平均配对差', originalMean, '', 5),
          metric('诊断平均配对差', diagnosticMean, '', 5),
          metric('诊断剩余事件数', diagnostic.length, '个', 0),
          metric('暂不计入事件的配对差', omitted ? differences[omitted - 1] : '未移除事件', '', 5),
        ],
        explanation: '八条模型减同刻市场的 Brier 差为 −0.10、0.02、−0.05、0.08、−0.03、0.01、−0.04、0.07。负值表示模型误差更低。这里仅做逐事件影响诊断，原始八条结果始终保留；有效记录不能因为影响大就删除。样本中六条属于同一主题且观察期短，方向翻转说明敏感性，不能据此制造可靠性概率。',
        chart: [{ label: '原始平均配对差', value: originalMean }, { label: '影响诊断平均配对差', value: diagnosticMean }],
      }
    },
    takeaway: '把原结果、反证和外推边界一起写进结论；可以复算不等于能在新样本重复成功。',
    quiz: [
      { question: '移除一条有效记录后平均 Brier 差由负变正，应如何处理？', options: ['删除它，让研究结论更稳定', '原分析保留它，同时报告影响诊断', '只报告更好看的那个结果'], answer: 1, explanation: '影响大不等于数据错误。按结果方向决定删除会引入选择偏差。' },
      { question: '“本批指标略好”和“发现稳定超额收益”之间缺少什么？', options: ['更有信心的措辞', '更漂亮的图表', '独立新样本、执行成本与不确定性等证据'], answer: 2, explanation: '本批概率误差的观察不能自动跨越到长期净收益结论，需要不同层面的验证。' },
      { question: '别人用相同输入重得结果，主要说明什么？', options: ['计算过程可以复现', '未来市场结果一定相同', '样本必定不存在偏差'], answer: 0, explanation: '相同输入重算一致说明计算链可复现；数据偏差、机制变化和随机波动仍可能存在。' },
    ],
  },
  day29: {
    title: '单功能工具：提示都正确，任务就完成了吗？',
    question: '五条日志含四条错误。如果工具只找到三条且没有误报，能否说它已经完整检查成功？',
    controls: [
      control('detected', '发现的真实错误记录', 0, 4, 1, 3, '条'),
      control('falseAlerts', '误报的正常记录', 0, 1, 1, 0, '条'),
      control('prepareRun', '准备与运行时间', 0, 20, 1, 3, '分钟'),
      control('review', '人工复核时间', 0, 20, 1, 2, '分钟'),
      control('correction', '额外纠错时间', 0, 20, 1, 0, '分钟'),
    ],
    evaluate({ detected, falseAlerts, prepareRun, review, correction }) {
      const alerts = detected + falseAlerts
      const totalTime = prepareRun + review + correction
      const saving = 8 - totalTime
      return {
        metrics: [
          metric('提示精确率', alerts ? detected / alerts * 100 : '没有提示，无法定义', alerts ? '%' : ''),
          metric('错误召回率', detected / 4 * 100, '%'),
          metric('遗漏错误数', 4 - detected, '条', 0),
          metric('工具任务总耗时', totalTime, '分钟'),
          metric('相对人工节约时间', saving, '分钟'),
          metric('时间节约比例', saving / 8 * 100, '%'),
        ],
        explanation: '固定标注集共五条日志：一条正常，另外四条分别含未来信息、越界概率、待结算却填结果、缺基线，每条只含一种错误。精确率看提示中的正确比例，召回率看四条已知错误找到多少。人工完整任务时间假定为 8 分钟，工具时间包含准备、运行、复核和纠错；漏检时耗时较少也不代表任务同等完成。全部数值为教学假设，未进行真实用户测试。',
        chart: [{ label: '人工完整任务', value: 8 }, { label: '工具任务总时间', value: totalTime }],
      }
    },
    takeaway: '任务正确性与总耗时一起验收；没有实际使用记录时，明确标注用户验证尚未执行。',
    quiz: [
      { question: '发现 3 条真实错误，没有误报，但总共有 4 条错误，正确表述是？', options: ['任务已 100% 完成', '精确率 100%，召回率 75%', '精确率与召回率均为 75%'], answer: 1, explanation: '精确率分母是 3 条提示，召回率分母是 4 条已知错误；仍漏掉一条。' },
      { question: '运行 3 分钟、复核 2 分钟、纠错 4 分钟，任务总时间是？', options: ['3 分钟', '5 分钟', '9 分钟'], answer: 2, explanation: '所有必要环节都属于完成任务的成本，只报运行时间会高估效率。' },
      { question: '暂时没有实际测试者，应该交付什么？', options: ['标注样例、可执行计划与“尚未验证”状态', '把设想回答写成访谈记录', '把原型完成等同于需求验证通过'], answer: 0, explanation: '可以真实交付准备进度；缺少反馈不能用想象补齐，自测也应明确使用者就是自己。' },
    ],
  },
  day30: {
    title: '综合交接：概率评分和单笔收益分开核验',
    question: '完整六条配对的结果可能不如前四条；另一笔正期望的教学决策最终失败，又说明了什么？',
    controls: [
      control('probability', '独立教学决策的预测概率', 0, 100, 5, 60, '%'),
      control('price', '可执行买入价', 0, 1, 0.01, 0.55, '教学金额/份'),
      control('fee', '每份固定费用', 0, 0.1, 0.01, 0.01, '教学金额/份'),
      control('quantity', '实际模拟成交数量', 0, 500, 10, 100, '份'),
      control('outcome', '该笔最终结果（0＝失败，1＝成功）', 0, 1, 1, 0, ''),
    ],
    evaluate({ probability, price, fee, quantity, outcome }) {
      const records = [...pairedRecords, { p: 0.8, market: 0.7, y: 0 }, { p: 0.2, market: 0.3, y: 1 }]
      const model = mean(records.map(record => loss(record.p, record.y)))
      const market = mean(records.map(record => loss(record.market, record.y)))
      const outlay = quantity * (price + fee)
      const expected = quantity * probability / 100 - outlay
      const realized = quantity * outcome - outlay
      return {
        metrics: [
          metric('全部登记可评分率', 6 / 12 * 100, '%'),
          metric('已结算有效比例', 6 / 8 * 100, '%'),
          metric('模型 Brier', model, '', 5), metric('同刻市场 Brier', market, '', 5),
          metric('模型减市场配对差', model - market, '', 5),
          metric('单笔期望净收益', expected, '教学金额'),
          metric('单笔已实现模拟净收益', realized, '教学金额'),
        ],
        explanation: '评分日志固定登记 12 条：4 条待结算、1 条缺基线、1 条使用未来信息，余下 6 条有效配对按正文完整计算。控件只改变另一笔独立教学决策，不改写这些日志。期望净收益用假定概率计算，已实现模拟收益用 0/1 结果计算；一次输赢不能验证概率。这里的期望与结果均不是真实业绩，完整研究包还须交代证据时点、执行假设和观察期限制。',
        chart: [{ label: '单笔期望净收益', value: expected }, { label: '单笔已实现模拟净收益', value: realized }],
      }
    },
    takeaway: '可交付的成果是可复核的证据链；“样本不足”或“当前假设不支持继续”也可以是合格结论。',
    quiz: [
      { question: '登记 12 条却只用 6 条评分，排除依据应该是什么？', options: ['保留预测正确的事件', '按冻结的数据资格规则，并报告每类去向', '选择看起来最有代表性的结果'], answer: 1, explanation: '待结算、缺基线和未来信息不满足配对资格；排除不能由预测是否正确决定。' },
      { question: 'p＝0.60、价 0.55、费 0.01、数量 100，失败时净收益是多少？', options: ['4', '−55', '−56'], answer: 2, explanation: '失败兑付为 0，买入支出 55、费用 1，因此为 −56。4 是给定概率下的期望，不是每次结果。' },
      { question: '完成课程、短期预测正确且原型完成，能够得出的稳妥结论是？', options: ['研究与工具探索取得阶段产物，长期预测优势和需求仍需验证', '已经证明稳定超额收益', '已经完成真实用户需求验证'], answer: 0, explanation: '课程完成、预测验证和产品需求验证是不同里程碑，不能相互替代证据。' },
    ],
  },
}
