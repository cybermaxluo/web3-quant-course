// 所有金额、价格和概率均为教学设定；U 是虚构记账单位。
const control = (key, label, min, max, step, value, unit) => ({ key, label, min, max, step, value, unit })
const metric = (label, value, unit = '', digits = 2) => ({ label, value, unit, digits })

export const activities = {
  day01: {
    title: '三期资金路径：涨回来需要多少？',
    question: '先预测：+20%、−25%、+10% 相加为正，期末资金也会增长吗？再改变其中一期。',
    controls: [
      control('initial', '初始本金', 100, 10000, 100, 1000, 'U'),
      control('firstReturn', '第一期净收益率', -100, 100, 1, 20, '%'),
      control('secondReturn', '第二期净收益率', -100, 100, 1, -25, '%'),
      control('thirdReturn', '第三期净收益率', -100, 100, 1, 10, '%'),
    ],
    evaluate({ initial, firstReturn, secondReturn, thirdReturn }) {
      const path = [initial]
      for (const rate of [firstReturn, secondReturn, thirdReturn]) path.push(path.at(-1) * (1 + rate / 100))
      let peak = initial
      let drawdown = 0
      for (const value of path) {
        peak = Math.max(peak, value)
        drawdown = Math.max(drawdown, 1 - value / peak)
      }
      return {
        metrics: [
          metric('期末资金', path.at(-1), 'U'),
          metric('累计收益率', (path.at(-1) / initial - 1) * 100, '%'),
          metric('最大回撤', drawdown * 100, '%'),
          metric('最深回撤后回到当时峰值所需涨幅', drawdown === 1 ? '本金为零，不能靠百分比恢复' : drawdown / (1 - drawdown) * 100, drawdown === 1 ? '' : '%'),
        ],
        explanation: '按各期增长因子连乘，不能直接相加。图中是同一账户的 U 资金路径，假设无外部出入金、收益已扣费用。回峰涨幅对应最深回撤的低谷及其当时峰值，不是从当前金额回到初始本金。',
        chart: path.map((value, index) => ({ label: index === 0 ? '起点（U）' : `第 ${index} 期末（U）`, value })),
      }
    },
    takeaway: '每个百分比都要交代分母。期末盈利、最大回撤和回峰所需涨幅描述不同问题。',
    quiz: [
      { question: '200 U 先涨 30%，再跌 30%，最后有多少？', options: ['200 U', '182 U', '218 U'], answer: 1, explanation: '先到 260 U，再乘 0.7，得到 182 U，累计收益率为 −9%。第二次变化使用了新的本金。' },
      { question: '净值 100 → 125 → 100 → 120 的最大回撤是多少？', options: ['4%', '20%', '25%'], answer: 1, explanation: '从历史峰值 125 降到 100，回撤为 25/125=20%。期末回撤只有 4%，但不会抹去之前的最大回撤。' },
      { question: '账户由 1000 U 变成 1200 U，期间存入了 200 U，可以直接报告赚了 20% 吗？', options: ['可以，账户确实变大', '不可以，需要区分外部现金流与投资损益', '可以，只要未提款'], answer: 1, explanation: '外部入金不是投资收益。还应记录现金流发生时间及前后净值，选择对应的收益计算口径。' },
    ],
  },
  day02: {
    title: '票息不变，债券现值为什么会变？',
    question: '保持两年现金流不变，将折现率从 5% 调到 10%，今天的价值会上升还是下降？',
    controls: [
      control('principal', '第二年末归还本金', 100, 5000, 100, 1000, 'U'),
      control('coupon', '每年末支付票息', 0, 200, 5, 50, 'U'),
      control('discountRate', '有效年折现率', -10, 30, 0.5, 5, '%'),
    ],
    evaluate({ principal, coupon, discountRate }) {
      const factor = 1 + discountRate / 100
      const first = coupon / factor
      const second = (principal + coupon) / factor ** 2
      return {
        metrics: [metric('债券现值', first + second, 'U', 3), metric('未折现支付总额', principal + 2 * coupon, 'U'), metric('第一年现金流现值', first, 'U', 3), metric('第二年现金流现值', second, 'U', 3)],
        explanation: '第一年末只收票息，第二年末收本金加当年票息，分别折现一、两年后相加。负折现率是可计算的教学情景，零折现率下现值等于现金流总和。本模型假设支付确定，不包含违约、交易费用或风险溢价估计。',
        chart: [{ label: '第一年现值（U）', value: first }, { label: '第二年现值（U）', value: second }],
      }
    },
    takeaway: '固定现金流不等于固定市场价格。票息率、有效年折现率与实际买入收益率不能混用。',
    quiz: [
      { question: '两年后确定收到 121 U，有效年折现率 10%，现值是多少？', options: ['110 U', '101 U', '100 U'], answer: 2, explanation: '121÷1.1²=100 U。期限是两年，须使用两个年度增长因子。' },
      { question: '面额 100 U、年票息 5 U 的债券，以 90 U 买入，实际到期收益率一定为 5% 吗？', options: ['是，票息不会变', '否，还需买价、期限和各期实际支付', '是，债券都按面额还本'], answer: 1, explanation: '5% 只是票息除以面额。买入价格、到期本金、支付时点和履约情况都会影响实际收益。' },
      { question: '50% 概率付 200 U 与确定付 100 U，为什么不能只按期望相同断言同价？', options: ['前者期望是 200 U', '后者一定无法交易', '两者的风险分布与交易条件不同'], answer: 2, explanation: '相同期望金额不消除风险差异。需要一致的风险定价模型，不能把违约概率直接当成折现率。' },
    ],
  },
  day03: {
    title: '沿订单簿买入：成交了多少，平均多贵？',
    question: '卖盘为 0.50、0.51、0.53 U/份。买 400 份时，把最高接受价降到 0.51 会发生什么？',
    controls: [
      control('quantity', '希望买入数量', 0, 1000, 10, 400, '份'),
      control('limit', '最高接受价格', 0.45, 0.6, 0.01, 0.53, 'U/份'),
      control('firstDepth', '0.50 档可用数量', 0, 300, 10, 100, '份'),
    ],
    evaluate({ quantity, limit, firstDepth }) {
      const asks = [[0.5, firstDepth], [0.51, 200], [0.53, 300]]
      let remaining = quantity
      let spent = 0
      const fills = asks.map(([price, available]) => {
        const filled = price <= limit ? Math.min(remaining, available) : 0
        remaining -= filled
        spent += price * filled
        return { label: `${price.toFixed(2)} 档（份）`, value: filled }
      })
      const filled = quantity - remaining
      return {
        metrics: [metric('已成交数量', filled, '份', 0), metric('未成交数量', remaining, '份', 0), metric('买入支出', spent, 'U'), metric('成交均价', filled ? spent / filled : '无成交，均价未定义', filled ? 'U/份' : '', 6)],
        explanation: '逐档从便宜到昂贵匹配，0.51 档固定 200 份，0.53 档固定 300 份。均价只用实际成交数量作分母；未成交部分没有持仓，也不虚构价格补齐。静态快照假设所示深度可用，未模拟延迟、撤单、排队或手续费。',
        chart: fills,
      }
    },
    takeaway: '限价约束单价，不保证全额成交。数量、实际支出和未成交量必须同时留在记录中。',
    quiz: [
      { question: '50 份按 0.60 成交、150 份按 0.64 成交，均价是多少？', options: ['0.62 U/份', '0.63 U/份', '0.64 U/份'], answer: 1, explanation: '总支出为 30+96=126 U，除以 200 份得 0.63 U/份。只有各档数量相同时才能简单平均价格。' },
      { question: '最高买价 0.51，当前最低卖价 0.52，快照中应记录什么？', options: ['已经买入', '按中间价成交', '尚未成交'], answer: 2, explanation: '买价尚未达到卖方要价。下单意愿和已执行持仓是两种状态，不能用未来可能成交代替当前成交事实。' },
      { question: '需求 700 份，所有可用卖盘只有 600 份，如何处理剩下 100 份？', options: ['标记未成交，所需成交价格未知', '按最后一档补齐', '按零成本计入持仓'], answer: 0, explanation: '已知深度只能支持 600 份的推算。用最后一档或零价格补齐都会制造不存在的交易数据。' },
    ],
  },
  day04: {
    title: '两张账对账：哪些成本已经在成交价里？',
    question: '买入 400 份花了 205 U。只改变归因基准价，真正的净利润会变化吗？',
    controls: [
      control('exitPrice', '全部退出的实际均价', 0.4, 0.7, 0.0025, 0.55, 'U/份'),
      control('fees', '未计入成交现金流的总费用', 0, 10, 0.5, 2, 'U'),
      control('benchmark', '买入归因基准价', 0.4, 0.6, 0.01, 0.49, 'U/份'),
    ],
    evaluate({ exitPrice, fees, benchmark }) {
      const income = 400 * exitPrice
      const executionDifference = 205 - 400 * benchmark
      const benchmarkGain = 400 * (exitPrice - benchmark)
      const cashProfit = income - 205 - fees
      return {
        metrics: [metric('现金账净损益', cashProfit, 'U'), metric('基准分解净损益', benchmarkGain - executionDifference - fees, 'U'), metric('买入执行差额', executionDifference, 'U'), metric('盈亏平衡卖价', (205 + fees) / 400, 'U/份', 4)],
        explanation: '现金账＝实际退出收入−205 U−独立费用；基准分解＝400×（退出价−基准价）−买入执行差额−费用。买入 205 U 已包含跨档影响，不能再扣一次滑点。执行差额为负表示相对所选基准成交更便宜，并不是额外返款。',
        chart: [{ label: '退出收入（U）', value: income }, { label: '买入支出（U）', value: -205 }, { label: '独立费用（U）', value: -fees }, { label: '净损益（U）', value: cashProfit }],
      }
    },
    takeaway: '完整现金账应与完整归因账一致。改变解释基准可以改变成本归因，不能改变现金净额。',
    quiz: [
      { question: '已经用逐档成交均价记录了买入支出，还要再次扣跨档滑点吗？', options: ['要，否则低估成本', '不要，同一价格影响已经包含', '只要亏损就再扣'], answer: 1, explanation: '跨档影响已经体现在实际买入现金支出中。它可以单列作归因，但不能从同一笔现金损益再次扣除。' },
      { question: '买入花 120 U，退出收 126 U，独立费用共 2 U，净损益是多少？', options: ['6 U', '2 U', '4 U'], answer: 2, explanation: '126−120−2=4 U。若以 120 U 为分母，收益率约 3.333%；更换投入定义须重新说明分母。' },
      { question: '前 100 份每份期望赚 0.03 U，新增 100 份每份期望亏 0.01 U，扩仓后总期望利润如何变化？', options: ['由 3 U 降到 2 U', '由 3 U 增到 4 U', '不变，只影响均价'], answer: 0, explanation: '新增部分的期望损益为 −1 U，会降低总期望利润。原有头寸的平均优势不能替代新增头寸的边际判断。' },
    ],
  },
  day05: {
    title: '等量多现货、空期货：还剩什么风险？',
    question: '初始现货 100、期货 104 U/枚。现货和期货都上涨时，两腿损益能完全抵消吗？',
    controls: [
      control('quantity', '两腿相同标的数量', 1, 10, 1, 2, '枚'),
      control('spotEnd', '期末现货价格', 20, 200, 1, 120, 'U/枚'),
      control('futureEnd', '期末期货价格', 20, 200, 1, 121, 'U/枚'),
      control('costs', '全头寸融资与显式成本合计', 0, 20, 0.5, 7, 'U'),
    ],
    evaluate({ quantity, spotEnd, futureEnd, costs }) {
      const spotProfit = quantity * (spotEnd - 100)
      const futureProfit = quantity * (104 - futureEnd)
      const gross = spotProfit + futureProfit
      return {
        metrics: [metric('现货损益', spotProfit, 'U'), metric('空头期货损益', futureProfit, 'U'), metric('期末基差', futureEnd - spotEnd, 'U/枚'), metric('组合毛损益', gross, 'U'), metric('扣成本后净损益', gross - costs, 'U')],
        explanation: '基差定义为期货价减现货价，组合毛损益＝数量×（初始基差 4−期末基差）。两腿使用同标的、同乘数的线性结算；成本控件是这笔完整头寸的总额，不是每枚成本。默认 7 U 由教学融资 5 U 和费用 2 U 组成。期末合计不证明持有期间保证金够用。',
        chart: [{ label: '现货损益（U）', value: spotProfit }, { label: '空头损益（U）', value: futureProfit }, { label: '总成本（U）', value: -costs }, { label: '净损益（U）', value: gross - costs }],
      }
    },
    takeaway: '方向敞口抵消后仍有基差和资金路径风险。线性空头头寸与币本位反向合约是不同概念。',
    quiz: [
      { question: '做空 3 枚对应的线性合约，价格从 50 降到 45，毛损益是多少？', options: ['−15 U', '15 U', '5 U'], answer: 1, explanation: '空头损益＝3×（开仓价 50−平仓价 45）＝15 U。价格下跌对该空头有利。' },
      { question: '等量多现货空期货，每腿 4 枚，基差从 2 扩大到 5，毛损益是多少？', options: ['12 U', '0 U', '−12 U'], answer: 2, explanation: '按本课 F−S 的符号约定，组合为 4×（2−5）＝−12 U。数量相等不消除基差变化。' },
      { question: '期末两腿合计盈利，为什么仍可能中途无法继续持有？', options: ['亏损一腿可能需要补保证金，而另一腿盈利暂不可动用', '最终盈利意味着从未亏损', '保证金只是可忽略的手续费'], answer: 0, explanation: '最终净额与各时点可用现金是两个约束。转账、出售现货和追加保证金可能存在时间差。' },
    ],
  },
  day06: {
    title: '保证金还能承受多少不利变化？',
    question: '固定多头 10 枚、开仓价 100 U/枚。已支付资金费后，教学触发点会往哪边移动？',
    controls: [
      control('margin', '初始保证金', 0, 1000, 10, 200, 'U'),
      control('currentPrice', '当前假设标记价格', 0, 150, 1, 90, 'U/枚'),
      control('paidFunding', '累计资金费净支出（负数为收款）', -20, 20, 0.5, 2.5, 'U'),
      control('maintenance', '教学维持比例', 0, 20, 1, 5, '%'),
    ],
    evaluate({ margin, currentPrice, paidFunding, maintenance }) {
      const rate = maintenance / 100
      const equity = margin + 10 * (currentPrice - 100) - paidFunding
      const required = rate * 10 * currentPrice
      const buffer = equity - required
      const trigger = (1000 - margin + paidFunding) / (10 * (1 - rate))
      const state = buffer <= 0 ? '当前假设快照已触及或已越过教学维持线。' : '当前假设快照仍高于教学维持线。'
      return {
        metrics: [metric('当前假设权益', equity, 'U'), metric('当前维持要求', required, 'U'), metric('距教学维持线的余额', buffer, 'U'), metric('教学触发价格', trigger < 0 ? '非负价格范围内无触发点' : trigger, trigger < 0 ? '' : 'U/枚', 4)],
        explanation: `${state}权益＝初始保证金＋线性价格损益−累计资金费净支出。用同一笔已知净支出求触发点，假设之后没有新增资金费；负支出增加权益。这里计算假设快照，不模拟越线后的继续交易，也不是任何平台的清算价。真实规则、费用和其他仓位未建模。`,
        chart: [{ label: '当前权益（U）', value: equity }, { label: '维持要求（U）', value: required }, { label: '距维持线余额（U）', value: buffer }],
      }
    },
    takeaway: '资金费是现金流，保证金是担保资源，期权权利金是买方成本。先分账，再讨论风险。',
    quiz: [
      { question: '规定正资金费由多头支付。多头名义金额 2000 U、单期费率 −0.10%，结果是什么？', options: ['支付 2 U', '收取 2 U', '收取 200 U'], answer: 1, explanation: '多头支出＝2000×（−0.001）＝−2 U，负支出就是收款。必须同时核验方向和百分数单位。' },
      { question: '保证金 100 U、线性名义金额 500 U，标的向不利方向变化 10%，忽略费用，损失占初始保证金多少？', options: ['10%', '20%', '50%'], answer: 2, explanation: '价格损失为 500×10%=50 U，占 100 U 保证金的 50%。这并不证明真实平台会允许一直持有。' },
      { question: '一枚看涨期权执行价 100、权利金 8 U，到期标的价格 105，支付和净损益分别是多少？', options: ['支付 5 U，净损益 −3 U', '支付 5 U，净损益 +5 U', '支付 0 U，净损益 −8 U'], answer: 0, explanation: '到期支付 max(105−100,0)=5 U，减权利金 8 U 后净亏 3 U。正支付不是正利润，且到期公式不等于到期前市场定价。' },
    ],
  },
  day07: {
    title: '池子资产与原样持有：比较基准改变了什么？',
    question: '初始池有 10 枚 X 和 1000 U，X 为 100 U/枚。价格翻倍后，池子增长是否等于跑赢原样持有？',
    controls: [
      control('priceMultiple', '外部价格相对初始的倍数', 0.1, 5, 0.1, 2, '倍'),
      control('swapAmount', '另从原始池独立换入的 U 金额', 0, 1000, 10, 100, 'U'),
    ],
    evaluate({ priceMultiple, swapAmount }) {
      const price = 100 * priceMultiple
      const x = Math.sqrt(10000 / price)
      const y = Math.sqrt(10000 * price)
      const poolValue = x * price + y
      const holdValue = 10 * price + 1000
      const received = 10 - 10000 / (1000 + swapAmount)
      return {
        metrics: [metric('池子终值', poolValue, 'U', 3), metric('原样持有终值', holdValue, 'U', 3), metric('相对持有差异', (poolValue / holdValue - 1) * 100, '%', 3), metric('池内 X 新库存', x, '枚', 6), metric('交换获得 X', received, '枚', 6), metric('交换平均买价', swapAmount === 0 ? '无交换，均价未定义' : swapAmount / received, swapAmount === 0 ? '' : 'U/枚', 3)],
        explanation: '价格比较使用无费用、全价格范围恒定乘积池，假设套利后库存与外部价格匹配。相对差异以原样持有终值为分母，不能再从已算出的池子终值扣一次。交换实验独立从原始 10 X＋1000 U 池开始，不是在价格变化后的池上继续交易；交换均价已包含价格影响。',
        chart: [{ label: '初始价值（U）', value: 2000 }, { label: '池子终值（U）', value: poolValue }, { label: '持有终值（U）', value: holdValue }],
      }
    },
    takeaway: '无常损失是相对持有的差异，不必然是本金亏损。该模型不覆盖集中流动性、手续费或其他曲线。',
    quiz: [
      { question: '初始 2000 U，池子终值 2828.427 U，原样持有 3000 U，相对持有差异的分母是什么？', options: ['初始 2000 U', '持有终值 3000 U', '池子终值 2828.427 U'], answer: 1, explanation: '相对持有差异＝2828.427/3000−1，约 −5.719%。池子仍高于初始本金，两种结论可以同时成立。' },
      { question: '向无费用恒定乘积池投入 U、换出 X 后，X 库存和边际价格怎样变化？', options: ['库存增加，价格下降', '库存不变，价格不变', '库存减少，价格上升'], answer: 2, explanation: 'x 减少、y 增加，边际价 y/x 上升。价格影响已写入交换数量，不能按最初边际价无限购买。' },
      { question: '资产采用自托管，但合约依赖外部预言机，私钥控制能排除预言机错误吗？', options: ['不能，控制权和外部输入是不同依赖', '能，链上信息都是真实的', '能，只要币数量不变'], answer: 0, explanation: '私钥控制谁可以授权转移；预言机决定外部事实怎样进入系统。链上记录不会自动保证外部输入正确。' },
    ],
  },
  day08: {
    title: '二元合约：概率高，价格就划算吗？',
    question: '发生时每份支付 1 U，否则支付 0。把概率从 56% 调到 53%，期望净利润会怎样？',
    controls: [
      control('probability', '自己假设的发生概率', 0, 100, 1, 56, '%'),
      control('price', '实际买入均价', 0, 1, 0.01, 0.52, 'U/份'),
      control('fee', '尚未计入的确定成本', 0, 0.1, 0.01, 0.01, 'U/份'),
      control('quantity', '持有份数', 0, 1000, 10, 100, '份'),
    ],
    evaluate({ probability, price, fee, quantity }) {
      const cost = quantity * (price + fee)
      const win = quantity - cost
      const lose = -cost
      const expected = probability / 100 * win + (1 - probability / 100) * lose
      const unreachable = price + fee > 1 ? '含成本买价超过最高支付，盈亏平衡概率超过 100%，在此模型中不可达。' : ''
      return {
        metrics: [metric('总投入', cost, 'U'), metric('发生时净损益', win, 'U'), metric('未发生时净损益', lose, 'U'), metric('期望净损益', expected, 'U'), metric('期望投入收益率', cost === 0 ? '投入为零，收益率未定义' : expected / cost * 100, cost === 0 ? '' : '%', 3), metric('盈亏平衡概率', (price + fee) * 100, '%')],
        explanation: `期望净损益是两个结算分支按假设概率加权的金额，不是单次会收到的钱。盈亏平衡概率按每份支付 1 U 计算；概率控件用百分数输入，收益率以总投入作分母。${unreachable}假设二元结果互斥且穷尽、可靠支付、持有至结算，不含折现或争议分支。`,
        chart: [{ label: '发生时损益（U）', value: win }, { label: '未发生时损益（U）', value: lose }, { label: '期望损益（U）', value: expected }],
      }
    },
    takeaway: '比较的是“你假设的概率 × 支付”与实际成本。高胜率不等于高收益率，也不自动意味着正期望。',
    quiz: [
      { question: '50 个有信号的样本中 15 个发生事件，事件给定信号的样本比例是多少？', options: ['15%', '30%', '50%'], answer: 1, explanation: '条件比例的分母是有信号的 50 个样本，15/50=30%。是否能外推未来，还依赖抽样和可比性。' },
      { question: '发生概率 80%、买价 0.90 U、额外成本 0.01 U，发生时支付 1 U，每份期望净利润是多少？', options: ['+0.79 U', '+0.11 U', '−0.11 U'], answer: 2, explanation: '0.80−0.90−0.01=−0.11 U/份。高发生概率仍可能对应过高的购买价格。' },
      { question: '正期望模型的一次交易亏了，是否足以证明模型错误？', options: ['不足，还要检查事前依据并积累可比预测', '足以，正期望必须每次获利', '不足，因为模型永远正确'], answer: 0, explanation: '正期望允许失败。单次输赢都不能证明长期优势；应同时检查概率依据、结算规则、费用及执行记录。' },
    ],
  },
  day09: {
    title: '从基础发生率重建告警后的概率',
    question: '基础发生率只有 1% 时，90% 的检出率能让告警后的异常概率达到 90% 吗？试着减少误报率。',
    controls: [
      control('prior', '异常基础发生率', 0, 100, 1, 1, '%'),
      control('sensitivity', '异常条件下的告警率', 0, 100, 1, 90, '%'),
      control('falsePositive', '正常条件下的误报率', 0, 100, 1, 5, '%'),
      control('evidenceCount', '假设条件独立的阳性证据条数', 1, 3, 1, 1, '条'),
    ],
    evaluate({ prior, sensitivity, falsePositive, evidenceCount }) {
      const p = prior / 100
      const hit = sensitivity / 100
      const falseAlarm = falsePositive / 100
      const trueWeight = p * hit ** evidenceCount
      const falseWeight = (1 - p) * falseAlarm ** evidenceCount
      const evidenceWeight = trueWeight + falseWeight
      const oneWeight = p * hit + (1 - p) * falseAlarm
      const undefinedProbability = '证据概率为零，无法条件化'
      return {
        metrics: [metric('预期真告警数', 10000 * trueWeight, '个', 2), metric('预期误告警数', 10000 * falseWeight, '个', 2), metric('条件独立模型后验', evidenceWeight === 0 ? undefinedProbability : trueWeight / evidenceWeight * 100, evidenceWeight === 0 ? '' : '%', 4), metric('只计一条来源时后验', oneWeight === 0 ? undefinedProbability : p * hit / oneWeight * 100, oneWeight === 0 ? '' : '%', 4)],
        explanation: '以 10000 个假设样本换算预期计数，数值可以不是整数；多条证据时，计数表示每条都阳性的样本。乘方只适用于在异常和正常两种状态下都条件独立、且性能相同的信号。若只是同一来源的复述，应保留只计一条的后验，不能重复更新。两种状态都不可能产生证据时，后验未定义。',
        chart: [{ label: '预期真告警（个）', value: 10000 * trueWeight }, { label: '预期误告警（个）', value: 10000 * falseWeight }],
      }
    },
    takeaway: '检出率回答“有异常时多常告警”，后验回答“已告警时多常异常”。条件方向和来源依赖缺一不可。',
    quiz: [
      { question: '先验 50%，信号在事件发生时出现率 80%，未发生时出现率 20%，看到信号后的概率是多少？', options: ['50%', '80%', '100%'], answer: 1, explanation: '真信号权重为 0.5×0.8=0.4，另一权重为 0.5×0.2=0.1，后验为 0.4/0.5=80%。' },
      { question: '证据在两种假设下出现的概率相同且非零，后验怎样变化？', options: ['必然升高', '必然降到零', '保持先验不变'], answer: 2, explanation: '似然比为一，证据无法区分两个假设，先验赔率乘一后不变。' },
      { question: '三篇报道都转载同一份公告，可以当三条独立证据吗？', options: ['不可以默认独立，要追溯是否新增观察', '可以，网址不同就是独立', '可以，只要发布时间不同'], answer: 0, explanation: '转载通常共享同一原始信息。来源去重和条件依赖判断决定能否使用似然比连续相乘。' },
    ],
  },
  day10: {
    title: '两个资产的名字不同，风险就分散了吗？',
    question: '两个资产标准差都为 10%、各占一半。把相关系数从 −1 调到 +1，组合波动如何变化？',
    controls: [
      control('sigmaA', '资产 A 单期收益率标准差', 0, 50, 1, 10, '%'),
      control('sigmaB', '资产 B 单期收益率标准差', 0, 50, 1, 10, '%'),
      control('weight', '资产 A 期初权重', 0, 100, 1, 50, '%'),
      control('correlation', '模型相关系数', -1, 1, 0.1, -1, '（无量纲）'),
    ],
    evaluate({ sigmaA, sigmaB, weight, correlation }) {
      const w = weight / 100
      const a = sigmaA / 100
      const b = sigmaB / 100
      const variance = Math.max(0, w ** 2 * a ** 2 + (1 - w) ** 2 * b ** 2 + 2 * w * (1 - w) * correlation * a * b)
      const sigma = Math.sqrt(variance) * 100
      const zeroVariance = a === 0 || b === 0 ? '某资产标准差为零时相关系数本身未定义，本实验将协方差项视为零，相关系数控件不再影响结果。' : ''
      return {
        metrics: [metric('组合收益率方差', variance, '（小数收益率的平方）', 6), metric('组合收益率标准差', sigma, '%', 3), metric('共同下跌情景收益率', -20, '%')],
        explanation: `模型使用固定期初权重，B 的权重为 100% 减 A 的权重；输入是教学假设，并非从真实数据估计。${zeroVariance}另列 A、B 同时下跌 20% 的压力情景，组合也跌 20%。该压力情景没有被赋予概率，也未混入上述方差，因此模型内抵消不保证现实中没有损失。`,
        chart: [{ label: 'A 标准差（%）', value: sigmaA }, { label: 'B 标准差（%）', value: sigmaB }, { label: '组合标准差（%）', value: sigma }],
      }
    },
    takeaway: '标准差描述分布尺度，不是亏损概率或最大亏损。共同来源和遗漏的尾部情景仍需单独检查。',
    quiz: [
      { question: '小数收益率的方差为 0.0025，标准差是多少？', options: ['0.25%', '5%', '25%'], answer: 1, explanation: '平方根为 0.05，即 5%。方差采用平方单位，标准差回到收益率单位，但仍不是亏损概率。' },
      { question: '两资产收益率每次都完全相同，各持一半能降低收益率标准差吗？', options: ['能，持仓数翻倍', '能，风险必然减半', '不能，组合收益仍等于单个资产'], answer: 2, explanation: '完全相同的收益序列只是复制同一风险，相关系数为 +1（标准差非零时），拆成两个名字不产生分散。' },
      { question: '两个变量零相关，能否直接断言它们独立？', options: ['不能，仍可能有非线性依赖或共同尾部风险', '能，这是独立的定义', '能，所以不会同时亏损'], answer: 0, explanation: '零相关只排除所度量的线性共同变化。独立是更强条件，且历史估计的相关性还可能随环境变化。' },
    ],
  },
}
