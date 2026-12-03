// 所有记录、价格与费用均为教学设定；纯函数计算，不读取行情或账户。
const control = (key, label, min, max, step, value, unit) => ({ key, label, min, max, step, value, unit });
const metric = (label, value, unit = '', digits = 2) => ({ label, value, unit, digits });
const mean = values => values.reduce((total, value) => total + value, 0) / values.length;

// 档位已按优先成交顺序排列，金额先按分累计，避免账本口径混淆。
function fillBook(levels, requested) {
  let remaining = requested;
  let amountCents = 0;
  const fills = levels.map(([price, available]) => {
    const quantity = Math.min(available, remaining);
    remaining -= quantity;
    amountCents += price * quantity;
    return { price, quantity };
  });
  return { quantity: requested - remaining, remaining, amountCents, fills };
}

export const activities = {
  day11: {
    title: '相同成功率，需要多宽的区间？',
    question: '先设 14 次成功、6 次失败，再同时扩大十倍。样本成功率不变，区间会怎样变化？',
    controls: [
      control('successes', '独立成功次数', 0, 200, 1, 14, '次'),
      control('failures', '独立失败次数', 0, 200, 1, 6, '次'),
    ],
    evaluate({ successes, failures }) {
      const n = successes + failures;
      if (n === 0) {
        return {
          metrics: [metric('独立样本数', 0, '个', 0), metric('样本成功率', '尚无样本'), metric('95% 区间下界', '无法估计'), metric('95% 区间上界', '无法估计')],
          explanation: '零条记录没有可计算的样本比例，也不能生成 Wilson 区间。先加入至少一个独立事件；缺少证据不等于成功率为零。',
        };
      }
      const p = successes / n;
      const z = 1.96;
      const denominator = 1 + z ** 2 / n;
      const center = (p + z ** 2 / (2 * n)) / denominator;
      const half = z / denominator * Math.sqrt(p * (1 - p) / n + z ** 2 / (4 * n ** 2));
      const lower = Math.max(0, center - half) * 100;
      const upper = Math.min(1, center + half) * 100;
      return {
        metrics: [metric('独立样本数', n, '个', 0), metric('样本成功率', p * 100, '%'), metric('95% 区间下界', lower, '%'), metric('95% 区间上界', upper, '%')],
        explanation: '采用 z=1.96 的 Wilson 近似 95% 区间，假设事件独立且成功概率不变。95% 描述重复构造程序的长期覆盖率；重复记录同一事件不能当作增加独立样本。',
        chart: [{ label: '区间下界（%）', value: lower }, { label: '样本成功率（%）', value: p * 100 }, { label: '区间上界（%）', value: upper }],
      };
    },
    takeaway: '把比例、独立样本数、区间方法与假设一起报告。区间只表达该抽样模型下的不确定性。',
    quiz: [
      { question: '20 次全部成功，最合理的结论是什么？', options: ['真实成功率已经等于 100%', '这批样本成功率为 100%，总体仍有不确定性', '未来一定会马上失败'], answer: 1, explanation: '没有观察到失败不等于失败概率为零；20/20 的 Wilson 下界约为 83.89%。' },
      { question: '同一个事件重复保存 100 行，会让独立信息量增加 100 倍吗？', options: ['不会，必须先识别独立事件', '会，表格行数就是样本量', '只有删掉时间戳后才会'], answer: 0, explanation: '同一结局的重复记录相互依赖，直接把行数代入会夸大精度。' },
      { question: '频率学派 95% 置信区间的覆盖率描述什么？', options: ['每次预测都有 95% 准确率', '本次固定参数有 95% 概率位于区间内', '重复抽样并构造区间时，长期约 95% 的区间覆盖真值'], answer: 2, explanation: '参数固定但未知，随机的是样本与区间。实际覆盖率还受近似方法、离散样本与假设影响。' },
    ],
  },

  day12: {
    title: '冻结模型，再揭晓保留样本',
    question: '训练点固定为 (1,2)、(2,3)、(3,5)。回归训练误差更小，是否在新点上总能赢过均值基线？',
    controls: [
      control('holdoutX', '保留样本输入 x', 0, 8, 0.5, 4, '无单位'),
      control('actual', '保留样本实际目标 y', -5, 15, 0.5, 4, '无单位'),
    ],
    evaluate({ holdoutX, actual }) {
      // 仅由固定训练点得到的系数；保留样本不能参与拟合。
      const intercept = 1 / 3;
      const slope = 1.5;
      const baseline = 10 / 3;
      const predicted = intercept + slope * holdoutX;
      const regressionError = (predicted - actual) ** 2;
      const baselineError = (baseline - actual) ** 2;
      const trainingError = mean([[1, 2], [2, 3], [3, 5]].map(([x, y]) => (intercept + slope * x - y) ** 2));
      return {
        metrics: [metric('回归预测', predicted, '无单位', 4), metric('均值基线预测', baseline, '无单位', 4), metric('回归训练 MSE', trainingError, '无单位', 4), metric('回归保留平方误差', regressionError, '无单位', 4), metric('基线保留平方误差', baselineError, '无单位', 4)],
        explanation: `冻结直线 y=1/3+1.5x，均值基线为 10/3。${holdoutX < 1 || holdoutX > 3 ? '当前 x 超出训练范围 [1,3]，属于外推。' : '当前 x 位于训练范围内。'} 改动揭晓值只改变误差，不重新拟合。两种误差均为平方误差，一条保留记录不足以稳定排序模型。`,
        chart: [{ label: '回归保留平方误差', value: regressionError }, { label: '基线保留平方误差', value: baselineError }],
      };
    },
    takeaway: '训练误差说明拟合程度。冻结后、未参与选择的数据才用于评价后续表现。',
    quiz: [
      { question: '用全时期目标均值预测测试期，问题在哪里？', options: ['均值模型一定太复杂', '只有神经网络才会泄漏', '未来目标已经参与参数估计'], answer: 2, explanation: '简单基线也有参数。均值必须只由当时允许使用的训练数据计算。' },
      { question: '将保留目标从 4 改成 7，实验中什么必须保持不变？', options: ['冻结模型对同一个 x 的预测', '模型的保留平方误差', '两个模型的排名'], answer: 0, explanation: '揭晓结果可以改变误差和排名，但不能反过来改变已经冻结的预测。' },
      { question: '训练误差下降能单独证明未来效果变好吗？', options: ['能，拟合越好未来必然越好', '不能，还需独立评估、样本量和时间边界', '不能，因为所有回归都无效'], answer: 1, explanation: '改善可能来自规律，也可能来自记住噪声；需要按事先规定的评估方案比较。' },
    ],
  },

  day13: {
    title: '让一次自信的错误显形',
    question: '四个结果固定为 [1,1,0,0]。提高概率自信，同时让第三个预测出错，Brier 分数会怎样变化？',
    controls: [
      control('confidence', '第 1、2 项发生概率；第 4 项取其补数', 0, 100, 1, 60, '%'),
      control('thirdProbability', '第 3 项发生概率（实际未发生）', 0, 100, 1, 40, '%'),
    ],
    evaluate({ confidence, thirdProbability }) {
      const p = confidence / 100;
      const probabilities = [p, p, thirdProbability / 100, 1 - p];
      const outcomes = [1, 1, 0, 0];
      const losses = probabilities.map((value, i) => (value - outcomes[i]) ** 2);
      const accuracy = mean(probabilities.map((value, i) => Number(Number(value >= 0.5) === outcomes[i]))) * 100;
      return {
        metrics: [metric('Brier 分数', mean(losses), '无单位', 4), metric('分类准确率', accuracy, '%'), metric('第三个事件损失', losses[2], '无单位', 4), metric('0.5 基线 Brier', 0.25, '无单位', 4)],
        explanation: `发生概率为 [${probabilities.map(value => `${(value * 100).toFixed(0)}%`).join('、')}]。阈值规则为 p≥50% 判发生；Brier 按 0—1 概率与结果计算平方误差。图中是逐事件损失，四条人工样本不能证明长期校准或盈利。`,
        chart: losses.map((value, i) => ({ label: `事件 ${i + 1} 的 Brier 损失`, value })),
      };
    },
    takeaway: '准确率忽略自信程度，Brier 会惩罚自信错误。交易经济性还取决于可成交价格和成本。',
    quiz: [
      { question: '发生概率报 90%，最终未发生，单条 Brier 损失是多少？', options: ['0.09', '0.81', '0.90'], answer: 1, explanation: '采用二元单项口径：(0.9−0)²=0.81。百分数先转换为 0—1 概率。' },
      { question: '两个模型在四条记录上都全对，Brier 必须相同吗？', options: ['必须，准确率决定所有指标', '必须，Brier 只数错误次数', '不必，概率与结果的距离可能不同'], answer: 2, explanation: '例如 [0.6,0.6,0.4,0.4] 得 0.16，[0.9,0.9,0.1,0.1] 得 0.01。' },
      { question: '概率判断 65%，买价 0.63 元，费用 0.03 元，单份期望净收益是多少？', options: ['−0.01 元', '0.02 元', '0.65 元'], answer: 0, explanation: '理想结算支付 1 元，期望净收益为 0.65−0.63−0.03=−0.01 元；判断方向对不代表价格划算。' },
    ],
  },

  day14: {
    title: '删掉不利样本，会制造多少改善？',
    question: '六个事件的基线都报 50%。将第六条从报告中删掉，分数变化来自模型改进还是选样？',
    controls: [
      control('lastProbability', '第 6 个事件的发生概率（实际未发生）', 0, 100, 1, 60, '%'),
      control('dropLast', '事后删去第 6 条（0=保留；1=删除）', 0, 1, 1, 0, ''),
    ],
    evaluate({ lastProbability, dropLast }) {
      const probabilities = [0.7, 0.4, 0.6, 0.3, 0.8, lastProbability / 100];
      const outcomes = [1, 0, 1, 0, 1, 0];
      const losses = probabilities.map((p, i) => (p - outcomes[i]) ** 2);
      const shown = dropLast === 1 ? losses.slice(0, -1) : losses;
      const improvements = shown.map(loss => 0.25 - loss);
      return {
        metrics: [metric('展示事件数', shown.length, '个', 0), metric('展示样本 Brier', mean(shown), '无单位', 4), metric('展示平均改善', mean(improvements), 'Brier 差值', 4), metric('完整样本平均改善', 0.25 - mean(losses), 'Brier 差值', 4)],
        explanation: `前五条候选概率固定为 [70%,40%,60%,30%,80%]，结果固定为 [1,0,1,0,1,0]。改善定义为基线损失减候选损失，正数才表示候选更好。${dropLast === 1 ? '当前故意隐藏第六条：这只是事后删样演示，完整样本结果仍保留供对照。' : '当前展示全部六个事件，包括不利结果。'} 六条记录仅用于核验研究方法。`,
        chart: improvements.map((value, i) => ({ label: `事件 ${i + 1} 的 Brier 改善`, value })),
      };
    },
    takeaway: '纳入和排除规则应在看结果前写清；结果不好本身不是删样理由。',
    quiz: [
      { question: '基线损失 0.25、候选损失 0.36，配对改善是多少？', options: ['0.11，候选更好', '0.61，两者相加', '−0.11，候选更差'], answer: 2, explanation: '本课定义改善=基线损失−候选损失，因此为 −0.11。正负号与结论必须一致。' },
      { question: '同一批事件上配对比较有什么作用？', options: ['减少由事件组成不同带来的比较干扰', '保证所有事件相互独立', '自动排除所有选择偏差'], answer: 0, explanation: '配对让两模型面对相同事件，但共同冲击、泄漏与事后挑选仍需单独处理。' },
      { question: '何时可以把不利记录从主分析中排除？', options: ['只要它让图表不好看', '符合预先统一的数据质量或纳入规则，并记录理由', '模型对它过于自信时'], answer: 1, explanation: '先调查来源与质量，再按统一规则处理。真实困难事件不能仅因结果不利而被删除。' },
    ],
  },

  day15: {
    title: '便宜的两条腿，能否覆盖所有状态？',
    question: '每组买 1 份 YES 和 1 份 NO。先核对规则互补，再比较总支付与买价、两笔购买费和结算费。',
    controls: [
      control('sameContract', '规则关系（1=同一事件互补；0=跨规则）', 0, 1, 1, 1, ''),
      control('firstPrice', '第一腿 YES 买价', 0, 100, 1, 46, '分/份'),
      control('secondPrice', '第二腿 NO 买价', 0, 100, 1, 50, '分/份'),
      control('feeEach', '每一腿购买费', 0, 10, 1, 1, '分/份'),
      control('settlementCost', '两腿合计结算费', 0, 10, 1, 1, '分/组'),
    ],
    evaluate({ sameContract, firstPrice, secondPrice, feeEach, settlementCost }) {
      const costCents = firstPrice + secondPrice + 2 * feeEach + settlementCost;
      const states = sameContract === 1
        ? [{ label: '同一事件发生', payout: 100 }, { label: '同一事件未发生', payout: 100 }]
        : [{ label: '甲未发生、乙发生', payout: 0 }, { label: '甲未发生、乙未发生', payout: 100 }, { label: '甲发生、乙发生', payout: 100 }, { label: '甲发生、乙未发生', payout: 200 }];
      const chart = states.map(state => ({ label: `${state.label}（元/组）`, value: (state.payout - costCents) / 100 }));
      return {
        metrics: [metric('组合总成本', costCents / 100, '元/组'), metric('最差状态净额', Math.min(...chart.map(state => state.value)), '元/组'), metric('最好状态净额', Math.max(...chart.map(state => state.value)), '元/组')],
        explanation: `${sameContract === 1 ? '同一理想二元合约的 YES+NO 总支付固定为 1 元/组。' : '跨规则示例：甲问周五前宣布，乙问周日可用。周六才宣布且周日可用时，甲 YES 与乙 NO 都不支付；四种逻辑状态在本教学设定中均允许。'} 1 元=100 分；购买费按两腿各收一次，结算费按每组收一次。假定两腿按输入价完整成交，不含时间价值、异常结算或执行失败。`,
        chart,
      };
    },
    takeaway: '标题相似不能证明互补。枚举所有可行支付状态，并把每笔成本算一次。',
    quiz: [
      { question: '两个相似标题合约的 YES 与 NO 买价合计 0.93 元，是否已经证明套利？', options: ['是，只要价格低于 1 元', '否，还需支付互补、可成交和完整成本', '是，只要预测概率高于 50%'], answer: 1, explanation: '不同日期、认定来源或异常规则可能产生两腿都不支付的状态，低买价不能消除这种风险。' },
      { question: '同一理想事件 YES+NO 恒付 1 元，总成本 1.01 元，结果是多少？', options: ['赚 0.01 元', '不赚不亏', '亏 0.01 元'], answer: 2, explanation: '每组净额=1−1.01=−0.01 元。支付确定与盈利是两个问题。' },
      { question: '屏幕中的 0.62 元最稳妥的解释是什么？', options: ['某种展示口径下的价格，仍需核实可成交报价和合约规则', '真实概率恰好 62%', '无论数量多少都能以此成交'], answer: 0, explanation: '价格可能包含价差、流动性、资金占用和规则因素，展示值也未必是你能立即买入的价格。' },
    ],
  },

  day16: {
    title: '把修订数据放回它真正可用的时刻',
    question: '同一天 UTC 10:00 的指标，初版值 12，修订值 9。改变决策、接收和处理时刻，何时才可以使用 9？',
    controls: [
      control('decisionMinute', '决策距 UTC 10:00', 0, 20, 1, 4, '分钟'),
      control('revisionReceived', '修订版收到时刻距 UTC 10:00', 0, 20, 1, 8, '分钟'),
      control('processDelay', '各版本处理耗时', 0, 5, 1, 0, '分钟'),
    ],
    evaluate({ decisionMinute, revisionReceived, processDelay }) {
      const firstAvailable = Math.max(2, 3) + processDelay;
      const secondAvailable = Math.max(7, revisionReceived) + processDelay;
      const version = decisionMinute >= secondAvailable ? 2 : decisionMinute >= firstAvailable ? 1 : 0;
      const value = version === 2 ? 9 : version === 1 ? 12 : '尚不可得';
      return {
        metrics: [metric('可用指标值', value, version ? '指标单位' : '', 0), metric('可用版本', version || '无', '', 0), metric('初版完成可得时刻', firstAvailable, '分钟（自 10:00）', 0), metric('修订完成可得时刻', secondAvailable, '分钟（自 10:00）', 0)],
        explanation: '初版在 10:02 发布、10:03 收到；修订版在 10:07 发布，收到时刻可调。可得时刻=max(发布时间,收到时间)+处理耗时，先过滤可得性，再选最新版本。本模型约定同刻处理先完成、决策后执行，因此等时可用；尚不可得不能补成 0。',
        chart: [{ label: '初版可得（分钟）', value: firstAvailable }, { label: '修订可得（分钟）', value: secondAvailable }, { label: '决策时刻（分钟）', value: decisionMinute }],
      };
    },
    takeaway: '过去发生的事实不等于过去可用的信息。保留初版与修订版，并记录系统实际可见时间。',
    quiz: [
      { question: '发布时间 10:07，收到时间 10:08，处理 2 分钟，本模型何时可用？', options: ['10:07', '10:08', '10:10'], answer: 2, explanation: '取发布与收到的较晚时刻，再加处理耗时：10:08+2 分钟=10:10。' },
      { question: '为何不能把后来更准确的修订值回填到旧预测？', options: ['它会把后来才知道的信息带回过去', '修订值永远是不准确的', '历史数据不能包含多个版本'], answer: 0, explanation: '历史评估重建当时可用的信息；更准确地描述事实，不代表当时已经能够读到。' },
      { question: '某记录只有日期、没有可靠首次可得时刻，应如何处理？', options: ['默认当天零点可得', '调查来源，仍未知则明确保守假设或排除严格评估', '用抓取当天的最新值替代所有过去版本'], answer: 1, explanation: '不能凭空补造发布时间。保守假设也应留痕并检查结果对延迟的敏感性。' },
    ],
  },

  day17: {
    title: '在拟合发生前，重新点一次训练名单',
    question: 'B 的预测很早，但标签很晚。调整拟合时点和前置间隔，看看“过去记录”中哪些真的能训练。',
    controls: [
      control('fitTime', '拟合发生在第几天开始前', 1, 12, 0.5, 6, '天'),
      control('gap', '训练预测时刻的前置间隔', 0, 5, 0.5, 0, '天'),
      control('labelB', '事件 B 的标签首次可得时刻', 3, 12, 0.5, 8, '天'),
    ],
    evaluate({ fitTime, gap, labelB }) {
      const rows = [['A', 1, 3], ['B', 2, labelB], ['C', 4, 5], ['D', 5, 5.5], ['E', 6, 9], ['F', 8, 11]];
      const past = rows.filter(([, predicted]) => predicted < fitTime);
      const known = past.filter(([, , available]) => available < fitTime);
      const selected = known.filter(([, predicted]) => predicted <= fitTime - gap);
      return {
        metrics: [metric('训练事件', selected.map(([id]) => id).join('、') || '无'), metric('训练事件数', selected.length, '个', 0), metric('过去记录中标签尚不可用', past.length - known.length, '个', 0), metric('已知标签中被间隔排除', known.length - selected.length, '个', 0)],
        explanation: `记录格式为“事件：预测日/标签可得日”：${rows.map(([id, predicted, available]) => `${id}：${predicted}/${available}`).join('；')}。拟合前只允许预测日<拟合日且标签可得日<拟合日，再要求预测日≤拟合日−间隔。等时标签不纳入。六个字母代表不同事件，当前实验只核查名单，不拟合模型。`,
      };
    },
    takeaway: '每个预测原点都要重新核对标签可得性。前置间隔无法修复最终值回填或事件组重复。',
    quiz: [
      { question: '第六天拟合前，B 在第二天预测、标签第八天可得，能否用于训练？', options: ['不能，当时还没有标签', '能，预测时间在过去即可', '能，只要随机分组'], answer: 0, explanation: '训练需要当时已知的输入和标签；早发生的预测并不让晚揭晓的结果提前可用。' },
      { question: '本课第六天拟合、前置间隔两天时，哪些事件保留？', options: ['A、B、C、D', 'A、C', '只有 E'], answer: 1, explanation: 'A、C 已有标签且预测时刻不晚于第四天；B 标签未到，D 的预测时刻落在间隔内。' },
      { question: '为了评估对全新事件的泛化，同一事件的多条记录应如何处理？', options: ['随机拆散即可扩大样本量', '只看记录编号是否相同', '按事件组隔离，并同时核对时间可得性'], answer: 2, explanation: '同一结果的重复记录可能让两边共享信息。组隔离与时间检查分别约束不同泄漏来源。' },
    ],
  },

  day18: {
    title: '限价能买到多少，来回又花掉多少？',
    question: '卖盘 60 分有 30 份、62 分有 40 份、65 分有 50 份。请求 100 份、限价 62 分，能全部成交吗？',
    controls: [
      control('requested', '请求买入数量', 0, 100, 1, 100, '份'),
      control('limit', '买入限价', 55, 70, 1, 62, '分/份'),
    ],
    evaluate({ requested, limit }) {
      const asks = [[60, 30], [62, 40], [65, 50]];
      const bought = fillBook(asks.filter(([price]) => price <= limit), requested);
      const sold = fillBook([[58, 60], [57, 50]], bought.quantity);
      return {
        metrics: [metric('买入成交量', bought.quantity, '份', 0), metric('取消数量', bought.remaining, '份', 0), metric('买入金额', bought.amountCents / 100, '元'), metric('买入均价', bought.quantity ? bought.amountCents / 100 / bought.quantity : '无成交', bought.quantity ? '元/份' : '', 5), metric('即时卖出收入', sold.amountCents / 100, '元'), metric('往返毛损益', (sold.amountCents - bought.amountCents) / 100, '元')],
        explanation: '买单按从低到高的卖价吃单，超过限价或剩余未成交部分立即取消。假设随后买盘仍为 58 分 60 份、57 分 50 份，卖出本次实际买到的全部份数；不收费用。每次调整都是独立静态情景，不代表被消耗的库存恢复；无延迟、无竞争，不保证实盘成交。图中仅展示各档买入成交量。',
        chart: asks.map(([price]) => ({ label: `${price} 分档成交（份）`, value: bought.fills.find(fill => fill.price === price)?.quantity ?? 0 })),
      };
    },
    takeaway: '先确定实际成交数量与加权价格，再计算收益。零成交的均价没有定义。',
    quiz: [
      { question: '默认盘口下买 100 份、限价 62 分，会成交多少？', options: ['100 份，全部按 60 分', '70 份，剩余 30 份取消', '120 份，自动超额成交'], answer: 1, explanation: '限价只允许 60 分档 30 份与 62 分档 40 份，共 70 份；65 分档不能成交。' },
      { question: '限价 59 分导致零成交，买入均价应显示什么？', options: ['0 元，代表免费买入', '最近成交价', '无成交，均价无定义'], answer: 2, explanation: '均价分母为成交量；没有成交时不能把零分母伪装成零价格。' },
      { question: '为什么没有行情变动，立即买入再卖出仍可能亏损？', options: ['买卖价差和深度本身就会产生往返成本', '所有往返交易都保证获利', '只有预测错误才会亏损'], answer: 0, explanation: '默认买入花 42.80 元，卖出收 40.50 元，未计费用已亏 2.30 元。' },
    ],
  },

  day19: {
    title: '标记价格上涨，现金会跟着增加吗？',
    question: '100 元账户已买 100 份、每份 0.60 元并付 1 元买入费。调整卖出数量与剩余估值，检查现金和损益是否对得上。',
    controls: [
      control('sold', '随后卖出数量', 0, 100, 1, 40, '份'),
      control('sellPrice', '卖出价格', 0, 100, 1, 70, '分/份'),
      control('mark', '剩余持仓标记价格', 0, 100, 1, 65, '分/份'),
    ],
    evaluate({ sold, sellPrice, mark }) {
      // 初始 10000 分；买入成本 6100 分。单位成本 61 分已含买入费。
      const remaining = 100 - sold;
      const netSaleCents = sold * (sellPrice - 1);
      const cashCents = 3900 + netSaleCents;
      const basisCents = remaining * 61;
      const realizedCents = netSaleCents - sold * 61;
      const unrealizedCents = remaining * mark - basisCents;
      const equityCents = cashCents + remaining * mark;
      return {
        metrics: [metric('可用现金', cashCents / 100, '元'), metric('剩余持仓', remaining, '份', 0), metric('剩余成本基础', basisCents / 100, '元'), metric('已实现损益', realizedCents / 100, '元'), metric('未实现损益', unrealizedCents / 100, '元'), metric('总权益', equityCents / 100, '元'), metric('总损益', (equityCents - 10000) / 100, '元')],
        explanation: '买入费计入成本，平均每份成本为 61 分；卖出费按实际卖出每份 1 分扣除，零卖出不收费。权益=现金+剩余份数×标记价，总损益=已实现+未实现=权益−初始 100 元。标记价只改估值，不产生现金流；这里假定输入卖出价格可执行，未建模退出深度。',
        chart: [{ label: '已实现损益（元）', value: realizedCents / 100 }, { label: '未实现损益（元）', value: unrealizedCents / 100 }, { label: '总损益（元）', value: (equityCents - 10000) / 100 }],
      };
    },
    takeaway: '收入不等于利润，标记涨价不等于现金到账。费用只扣一次，现金、成本与权益必须守恒。',
    quiz: [
      { question: '只把剩余持仓标记价从 0.65 元改成 0.50 元，什么保持不变？', options: ['未实现损益', '总权益', '现金余额'], answer: 2, explanation: '没有发生交易或结算，现金仍为 66.60 元；变化的是账面市值与未实现损益。' },
      { question: '买入费已经进入成本基础，计算利润时又扣一次，会怎样？', options: ['重复扣费，低估利润', '让账本更保守且仍然正确', '不影响结果'], answer: 0, explanation: '保守估值也不能改变记账恒等式。费用需要完整记录，但同一笔费用只能进入损益一次。' },
      { question: '默认卖出 40 份收到毛额 28 元，这 28 元是什么？', options: ['全部是利润', '卖出收入，还需扣卖出费和已卖部分成本', '未实现损益'], answer: 1, explanation: '卖出净收入 27.60 元，分摊成本 24.40 元，所以已实现利润为 3.20 元。' },
    ],
  },

  day20: {
    title: '增加试验次数，偶然过关会多常见？',
    question: '假设所有零假设都成立且检验独立。每次误报率为 5%，做 20 次后，至少一次误报仍只有 5% 吗？',
    controls: [
      control('trials', '独立检验次数', 0, 200, 1, 20, '次'),
      control('alpha', '未校正单次阈值／校正目标家族上限', 0, 100, 0.1, 5, '%'),
    ],
    evaluate({ trials, alpha }) {
      const rate = alpha / 100;
      const family = trials === 0 ? 0 : (1 - (1 - rate) ** trials) * 100;
      const threshold = trials === 0 ? '未进行检验' : alpha / trials;
      const correctedFamily = trials === 0 ? 0 : (1 - (1 - rate / trials) ** trials) * 100;
      return {
        metrics: [metric('未校正家族误报率', family, '%', 3), metric('校正后单次阈值', threshold, trials ? '%' : '', 4), metric('校正后家族误报率', correctedFamily, '%', 3), metric('未校正误报次数期望', trials * rate, '次', 3)],
        explanation: `未校正用 1−(1−α)^m；Bonferroni 把同一个 α 作为目标家族上限，每次阈值改为 α/m。${trials === 0 ? '没有检验时，至少一次误报概率为零，单次阈值不适用。' : '图中的校正家族概率仍按相互独立、每次实际误报率等于阈值的教学设定计算。'} 一般情况下 Bonferroni 的家族错误率上界不要求独立，但各检验本身需有效。这里的家族概率不是某个选中结果为假的概率。`,
        chart: [{ label: '未校正家族误报率（%）', value: family }, { label: '校正后家族误报率（%）', value: correctedFamily }],
      };
    },
    takeaway: '把尝试次数和选择路径写进研究记录。多重校正不能修复标签泄漏、虚假成交或模型的历史记忆污染。',
    quiz: [
      { question: '20 次独立检验每次误报率 5%，至少一次误报概率约是多少？', options: ['5%', '64.15%', '100%'], answer: 1, explanation: '先求一次都不误报的概率 0.95²⁰，再用 1 减去它，约为 64.15%。' },
      { question: '这个 64.15% 可以解释成“选中的结果有 64.15% 概率是假的”吗？', options: ['可以，两个概率相同', '可以，只要样本足够大', '不可以，它描述试验家族至少一次误报的概率'], answer: 2, explanation: '选中结果为假的条件概率还取决于真实效应比例、检验能力与选择规则，不能由家族误报率直接得出。' },
      { question: '提示词要求模型“忘记未来”，再给配置算哈希，是否证明历史预测可信？', options: ['不能；提示词不清除记忆，哈希也不独立证明历史时间', '能；哈希自动证明文件昨天就存在', '能；模型遵守提示词就代表未见过答案'], answer: 0, explanation: '应冻结版本和接口，对尚未揭晓的事件前向记录。哈希是内容指纹，时间与来源仍需可信记录。' },
    ],
  },
};
