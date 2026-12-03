import test from 'node:test'
import assert from 'node:assert/strict'

// 缺少活动模块时仍以行为断言报告 RED，而不是用导入错误掩盖测试意图。
const moduleUrl = new URL('../docs/.vitepress/theme/activities/foundations.mjs', import.meta.url)
const { activities = {} } = await import(moduleUrl.href).catch(error => {
  if (error.code === 'ERR_MODULE_NOT_FOUND' && error.url === moduleUrl.href) return {}
  throw error
})

function evaluate(day, overrides = {}) {
  const activity = activities[day]
  assert.ok(activity, `${day} 应提供可运行实验`)
  const values = Object.fromEntries(activity.controls.map(control => [control.key, control.value]))
  return activity.evaluate({ ...values, ...overrides })
}

function metrics(day, overrides) {
  return Object.fromEntries(evaluate(day, overrides).metrics.map(metric => [metric.label, metric.value]))
}

function close(actual, expected) {
  assert.equal(typeof actual, 'number')
  assert.ok(Math.abs(actual - expected) < 1e-8, `实际 ${actual}，预期 ${expected}`)
}

test('Day01 连续收益按乘积计算，最大回撤保留已经发生的低谷', () => {
  const result = metrics('day01')
  close(result['期末资金'], 990)
  close(result['累计收益率'], -1)
  close(result['最大回撤'], 25)
  close(result['最深回撤后回到当时峰值所需涨幅'], 33.33333333333333)
  evaluate('day01').chart.forEach((point, index) => close(point.value, [1000, 1200, 900, 990][index]))
})

test('Day01 亏完本金后不能用百分比从零恢复', () => {
  const result = metrics('day01', { secondReturn: -100 })
  close(result['期末资金'], 0)
  close(result['累计收益率'], -100)
  close(result['最大回撤'], 100)
  assert.equal(typeof result['最深回撤后回到当时峰值所需涨幅'], 'string')
})

test('Day01 同幅涨跌不互相抵消', () => {
  close(metrics('day01', { firstReturn: 50, secondReturn: -50, thirdReturn: 0 })['期末资金'], 750)
})

test('Day02 两年末支付包含本金和第二次票息', () => {
  const result = metrics('day02')
  close(result['债券现值'], 1000)
  close(result['未折现支付总额'], 1100)
  close(result['第一年现金流现值'], 47.61904761904762)
  close(result['第二年现金流现值'], 952.3809523809524)
})

test('Day02 零利率不折现，提高折现率降低相同支付的现值', () => {
  close(metrics('day02', { discountRate: 0 })['债券现值'], 1100)
  close(metrics('day02', { discountRate: 10 })['债券现值'], 913.2231404958677)
  close(metrics('day02', { coupon: 0, discountRate: 0 })['债券现值'], 1000)
})

test('Day03 分档成交按数量加权，不按报价简单平均', () => {
  const result = metrics('day03')
  close(result['已成交数量'], 400)
  close(result['未成交数量'], 0)
  close(result['买入支出'], 205)
  close(result['成交均价'], 0.5125)
})

test('Day03 限价和深度分别约束成交，不补造缺失档位', () => {
  const limited = metrics('day03', { limit: 0.51 })
  close(limited['已成交数量'], 300)
  close(limited['未成交数量'], 100)
  close(limited['买入支出'], 152)
  const insufficient = metrics('day03', { quantity: 700 })
  close(insufficient['已成交数量'], 600)
  close(insufficient['未成交数量'], 100)
  close(insufficient['买入支出'], 311)
})

test('Day03 没有成交时不制造均价，最优档消失后从下一档开始', () => {
  const none = metrics('day03', { limit: 0.49 })
  close(none['已成交数量'], 0)
  assert.equal(typeof none['成交均价'], 'string')
  close(metrics('day03', { firstDepth: 0, quantity: 200 })['成交均价'], 0.51)
  close(metrics('day03', { quantity: 0 })['买入支出'], 0)
})

test('Day04 两条完整记账路径得到相同净利润', () => {
  const result = metrics('day04')
  close(result['现金账净损益'], 13)
  close(result['基准分解净损益'], 13)
  close(result['买入执行差额'], 9)
  close(result['盈亏平衡卖价'], 0.5175)
})

test('Day04 改变归因基准不改变现金损益，卖价跌破平衡点变亏', () => {
  const changed = metrics('day04', { benchmark: 0.6 })
  close(changed['现金账净损益'], 13)
  close(changed['基准分解净损益'], 13)
  close(changed['买入执行差额'], -35)
  close(metrics('day04', { exitPrice: 0.51 })['现金账净损益'], -3)
  close(metrics('day04', { exitPrice: 0.5175 })['现金账净损益'], 0)
})

test('Day05 等量对冲保留基差变化，成本单独扣除', () => {
  const result = metrics('day05')
  close(result['现货损益'], 40)
  close(result['空头期货损益'], -34)
  close(result['组合毛损益'], 6)
  close(result['扣成本后净损益'], -1)
})

test('Day05 到期同价时最终方向不改变毛价差，基差扩大能亏损', () => {
  close(metrics('day05', { spotEnd: 80, futureEnd: 80 })['扣成本后净损益'], 1)
  close(metrics('day05', { spotEnd: 120, futureEnd: 120 })['扣成本后净损益'], 1)
  close(metrics('day05', { futureEnd: 125, costs: 0 })['组合毛损益'], -2)
})

test('Day06 已付资金费扣入权益并上移教学触发点', () => {
  const result = metrics('day06')
  close(result['当前假设权益'], 97.5)
  close(result['当前维持要求'], 45)
  close(result['距教学维持线的余额'], 52.5)
  close(result['教学触发价格'], 84.47368421052632)
  close(metrics('day06', { paidFunding: 0 })['教学触发价格'], 84.21052631578948)
})

test('Day06 负资金费为收款，低保证金和越线快照有明确状态', () => {
  close(metrics('day06', { paidFunding: -2 })['当前假设权益'], 102)
  close(metrics('day06', { margin: 100, paidFunding: 0 })['教学触发价格'], 94.73684210526316)
  assert.match(evaluate('day06', { currentPrice: 80 }).explanation, /已触及|已越过/)
  assert.equal(typeof metrics('day06', { margin: 1000, paidFunding: -20 })['教学触发价格'], 'string')
})

test('Day07 池子上涨仍可落后原样持有，交换均价含价格影响', () => {
  const result = metrics('day07')
  close(result['池子终值'], 2828.42712474619)
  close(result['原样持有终值'], 3000)
  close(result['相对持有差异'], -5.71909584179366)
  close(result['交换获得 X'], 0.9090909090909091)
  close(result['交换平均买价'], 110)
})

test('Day07 价格不变时无相对损失，零交易不制造均价', () => {
  close(metrics('day07', { priceMultiple: 1 })['相对持有差异'], 0)
  close(metrics('day07', { priceMultiple: 0.5 })['相对持有差异'], -5.71909584179366)
  close(metrics('day07', { swapAmount: 0 })['交换获得 X'], 0)
  assert.equal(typeof metrics('day07', { swapAmount: 0 })['交换平均买价'], 'string')
})

test('Day08 概率、期望金额、实际分支与投入收益率分别计算', () => {
  const result = metrics('day08')
  close(result['总投入'], 53)
  close(result['发生时净损益'], 47)
  close(result['未发生时净损益'], -53)
  close(result['期望净损益'], 3)
  close(result['期望投入收益率'], 5.660377358490566)
  close(result['盈亏平衡概率'], 53)
})

test('Day08 高概率也可能负期望，零投入不报告无穷收益率', () => {
  close(metrics('day08', { probability: 80, price: 0.9 })['期望净损益'], -11)
  close(metrics('day08', { probability: 53 })['期望净损益'], 0)
  assert.equal(typeof metrics('day08', { price: 0, fee: 0 })['期望投入收益率'], 'string')
  const none = metrics('day08', { quantity: 0 })
  close(none['期望净损益'], 0)
  assert.equal(typeof none['期望投入收益率'], 'string')
  close(metrics('day08', { price: 1, fee: 0.1 })['盈亏平衡概率'], 110)
})

test('Day09 低先验下告警后概率远低于检出率', () => {
  const result = metrics('day09')
  close(result['预期真告警数'], 90)
  close(result['预期误告警数'], 495)
  close(result['条件独立模型后验'], 15.384615384615385)
  close(result['只计一条来源时后验'], 15.384615384615385)
})

test('Day09 重复来源不能伪装独立证据，零概率证据不能条件化', () => {
  const two = metrics('day09', { evidenceCount: 2 })
  close(two['条件独立模型后验'], 76.59574468085107)
  close(two['只计一条来源时后验'], 15.384615384615385)
  close(metrics('day09', { prior: 10 })['条件独立模型后验'], 66.66666666666667)
  close(metrics('day09', { sensitivity: 40, falsePositive: 40, prior: 20 })['条件独立模型后验'], 20)
  assert.equal(typeof metrics('day09', { sensitivity: 0, falsePositive: 0 })['条件独立模型后验'], 'string')
})

test('Day10 等权、同幅、完全负相关在模型内抵消', () => {
  const result = metrics('day10')
  close(result['组合收益率方差'], 0)
  close(result['组合收益率标准差'], 0)
  close(result['共同下跌情景收益率'], -20)
})

test('Day10 同源资产不分散，权重和零方差边界仍按金额权重计算', () => {
  close(metrics('day10', { correlation: 1 })['组合收益率标准差'], 10)
  close(metrics('day10', { correlation: 0 })['组合收益率标准差'], 7.0710678118654755)
  close(metrics('day10', { weight: 25 })['组合收益率标准差'], 5)
  close(metrics('day10', { sigmaA: 0 })['组合收益率标准差'], 5)
  close(metrics('day10', { sigmaA: 0, sigmaB: 0 })['组合收益率标准差'], 0)
})

test('十课完整契约及所有控件端点组合都能给出可解释的有限输出', () => {
  const expectedDays = Array.from({ length: 10 }, (_, index) => `day${String(index + 1).padStart(2, '0')}`)
  assert.deepEqual(Object.keys(activities), expectedDays)
  for (const [day, activity] of Object.entries(activities)) {
    assert.equal(activity.quiz.length, 3, day)
    for (const quiz of activity.quiz) {
      assert.ok(quiz.options.length >= 3 && quiz.options.length <= 4)
      assert.ok(Number.isInteger(quiz.answer) && quiz.answer >= 0 && quiz.answer < quiz.options.length)
      assert.ok(quiz.question && quiz.explanation)
    }
    assert.ok(activity.title && activity.question && activity.takeaway)
    for (const control of activity.controls) {
      assert.ok([control.min, control.max, control.step, control.value].every(Number.isFinite))
      assert.ok(control.min <= control.value && control.value <= control.max && control.step > 0)
      assert.ok(control.key && control.label && typeof control.unit === 'string')
    }
    for (let mask = 0; mask < 2 ** activity.controls.length; mask++) {
      const values = Object.fromEntries(activity.controls.map((control, index) => [control.key, mask & (1 << index) ? control.max : control.min]))
      const result = activity.evaluate(values)
      assert.ok(result.explanation, day)
      assert.ok(result.metrics.length > 0, day)
      for (const metric of result.metrics) {
        assert.ok(typeof metric.value === 'string' ? metric.value.length > 0 : Number.isFinite(metric.value), `${day} ${metric.label}`)
      }
      for (const point of result.chart ?? []) assert.ok(Number.isFinite(point.value), `${day} ${point.label}`)
    }
  }
})
