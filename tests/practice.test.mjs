import test from 'node:test'
import assert from 'node:assert/strict'
import { activities } from '../docs/.vitepress/theme/activities/practice.mjs'

const defaults = id => Object.fromEntries(activities[id].controls.map(control => [control.key, control.value]))
const run = (id, changes = {}) => {
  assert.ok(activities[id], `缺少 ${id} 实验`)
  return activities[id].evaluate({ ...defaults(id), ...changes })
}
const metric = (result, label) => {
  const found = result.metrics.find(item => item.label === label)
  assert.ok(found, `缺少可见指标：${label}`)
  return found.value
}
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} 应接近 ${expected}`)

test('十课提供有界控件、三题反馈与所有边界的有限输出', () => {
  assert.deepEqual(Object.keys(activities), Array.from({ length: 10 }, (_, index) => `day${index + 21}`))
  for (const [id, activity] of Object.entries(activities)) {
    assert.ok(activity.title && activity.question && activity.takeaway, id)
    assert.equal(activity.quiz.length, 3, id)
    for (const item of activity.quiz) {
      assert.ok(item.options.length >= 3 && item.options.length <= 4, id)
      assert.ok(Number.isInteger(item.answer) && item.answer >= 0 && item.answer < item.options.length, id)
      assert.ok(item.question && item.explanation, id)
    }
    for (const control of activity.controls) {
      assert.ok([control.min, control.max, control.step, control.value].every(Number.isFinite), id)
      assert.ok(control.min <= control.value && control.value <= control.max && control.step > 0, id)
    }
    const endpoints = activity.controls.reduce((cases, control) => cases.flatMap(values => [
      { ...values, [control.key]: control.min },
      { ...values, [control.key]: control.max },
    ]), [{}])
    for (const values of [defaults(id), ...endpoints]) {
      const result = activity.evaluate(values)
      assert.ok(result.explanation, id)
      for (const item of result.metrics) {
        assert.ok(typeof item.value === 'string' ? item.value.length > 0 : Number.isFinite(item.value), `${id} ${item.label}`)
      }
      for (const item of result.chart ?? []) assert.ok(Number.isFinite(item.value), `${id} 图表`)
    }
  }
})

test('Day21 按四条冻结样本复盘，不能把前两条的优势当最终结果', () => {
  const full = run('day21')
  near(metric(full, '当前模型 Brier'), 0.275)
  near(metric(full, '当前配对差'), 0.025)
  const early = run('day21', { observed: 2 })
  near(metric(early, '当前配对差'), -0.125)
  near(metric(early, '冻结四条的最终配对差'), 0.025)
  assert.equal(metric(early, '复盘状态'), '尚未到冻结复盘点')
  assert.equal(metric(run('day21', { observed: 0 }), '当前模型 Brier'), '尚无已观察结果')
})

test('Day22 缺基线与待结算改变覆盖率，不混入有效配对 Brier', () => {
  const result = run('day22')
  assert.equal(metric(result, '总登记数'), 6)
  assert.equal(metric(result, '已结算数'), 5)
  assert.equal(metric(result, '有效配对数'), 4)
  near(metric(result, '全部登记覆盖率'), 66.66666666666667)
  near(metric(result, '已结算可评分率'), 80)
  near(metric(result, '模型 Brier'), 0.125)
  near(metric(result, '配对差'), -0.05875)
  const incomplete = run('day22', { pending: 10, missing: 10, invalid: 10 })
  near(metric(incomplete, '模型 Brier'), 0.125)
  assert.equal(metric(incomplete, '有效配对数'), 4)
  const empty = run('day22', { pairs: 0, pending: 0, missing: 0, invalid: 0 })
  assert.equal(metric(empty, '全部登记覆盖率'), '尚无登记')
  assert.equal(metric(empty, '已结算可评分率'), '尚无已结算事件')
  assert.equal(metric(empty, '模型 Brier'), '尚无有效配对')
})

test('Day23 相同期望下，完全同结果的尾部概率高于独立情景', () => {
  const result = run('day23')
  near(metric(result, '总期望净收益'), 60)
  near(metric(result, '独立情景：全部失败'), 6.4)
  near(metric(result, '同结果情景：全部失败'), 40)
  assert.equal(metric(result, '全部失败时合约损失'), 300)
  near(metric(run('day23', { probability: 0 }), '独立情景：全部失败'), 100)
  near(metric(run('day23', { probability: 100 }), '同结果情景：全部失败'), 0)
  assert.equal(metric(run('day23', { stake: 0 }), '总期望净收益'), 0)
})

test('Day24 两次使用同一来源会把 66.7% 误推到 85.7%', () => {
  const result = run('day24')
  near(metric(result, '一次证据更新后概率'), 66.66666666666667)
  near(metric(result, '错误重复更新后概率'), 85.71428571428571)
  const noRepeat = run('day24', { copies: 1 })
  near(metric(noRepeat, '两种算法相差'), 0)
  near(metric(run('day24', { prior: 0 }), '一次证据更新后概率'), 0)
  near(metric(run('day24', { prior: 100 }), '错误重复更新后概率'), 100)
  near(metric(run('day24', { likelihood: 1 }), '两种算法相差'), 0)
})

test('Day25 联合压力只扣一次成交价与费用，机会成本另列', () => {
  const result = run('day25')
  near(metric(result, '基准净期望'), 4)
  near(metric(result, '压力后实际支出'), 64)
  near(metric(result, '压力后净期望'), -4)
  near(metric(result, '资金占用'), 11520)
  near(metric(result, '假设机会成本'), 3.156164383561644)
  near(metric(result, '计入机会成本后净期望'), -7.156164383561644)
  const baseline = run('day25', { price: 0.55, fee: 0.01 })
  near(metric(baseline, '假设机会成本'), 2.761643835616438)
  near(metric(baseline, '计入机会成本后净期望'), 1.238356164383562)
  assert.equal(metric(run('day25', { days: 0 }), '假设机会成本'), 0)
  near(metric(run('day25', { probability: 50, price: 0.55, fee: 0.01 }), '压力后净期望'), -6)
})

test('Day26 固定原参数并按每次决策扣成本，零成交不产生均值', () => {
  const result = run('day26')
  assert.equal(metric(result, '当前纳入事件数'), 4)
  assert.equal(metric(result, '当前基准总净收益'), 0)
  const selected = run('day26', { threshold: 0.08, extraCost: 3 })
  assert.equal(metric(selected, '当前纳入事件数'), 2)
  assert.equal(metric(selected, '当前基准总净收益'), 5)
  assert.equal(metric(selected, '扣额外成本后总净收益'), -1)
  assert.equal(metric(selected, '冻结主参数总净收益'), 0)
  assert.equal(metric(selected, '基准盈亏平衡额外成本'), 2.5)
  const none = run('day26', { threshold: 0.12 })
  assert.equal(metric(none, '当前纳入事件数'), 0)
  assert.equal(metric(none, '扣额外成本后平均收益'), '无模拟成交')
  assert.equal(metric(none, '基准盈亏平衡额外成本'), '无模拟成交')
  assert.equal(metric(run('day26', { threshold: 0.07 }), '当前纳入事件数'), 3)
})

test('Day27 逐档计成本，月度现金与时间口径分开', () => {
  const result = run('day27')
  assert.equal(metric(result, '实际模拟成交数量'), 150)
  near(metric(result, '单次总支出'), 89)
  near(metric(result, '单次净期望'), 4)
  near(metric(result, '月度交易净期望'), 160)
  near(metric(result, '扣现金成本后'), 50)
  near(metric(result, '计入时间成本后'), -150)
  near(metric(result, '窗口内平均占用资金'), 830.6666666666666)
  near(metric(run('day27', { quantity: 50 }), '单次净期望'), 3)
  const exhausted = run('day27', { quantity: 300 })
  assert.equal(metric(exhausted, '实际模拟成交数量'), 250)
  assert.equal(metric(exhausted, '未成交数量'), 50)
  near(metric(exhausted, '单次净期望'), -1)
  near(metric(run('day27', { opportunities: 10 }), '计入时间成本后'), -270)
  near(metric(run('day27', { opportunities: 0 }), '计入时间成本后'), -310)
  assert.equal(metric(run('day27', { quantity: 0 }), '单次总支出'), 0)
})

test('Day28 单事件影响诊断不能覆盖八条原结果', () => {
  const result = run('day28')
  near(metric(result, '原始八条平均配对差'), -0.005)
  near(metric(result, '诊断平均配对差'), 0.008571428571428572)
  assert.equal(metric(result, '诊断剩余事件数'), 7)
  const unchanged = run('day28', { omitted: 0 })
  near(metric(unchanged, '诊断平均配对差'), -0.005)
  assert.equal(metric(unchanged, '诊断剩余事件数'), 8)
  near(metric(run('day28', { omitted: 8 }), '诊断平均配对差'), -0.015714285714285715)
})

test('Day29 无误报不等于无遗漏，工具耗时必须含复核和纠错', () => {
  const result = run('day29')
  near(metric(result, '提示精确率'), 100)
  near(metric(result, '错误召回率'), 75)
  assert.equal(metric(result, '遗漏错误数'), 1)
  near(metric(result, '工具任务总耗时'), 5)
  near(metric(result, '相对人工节约时间'), 3)
  near(metric(result, '时间节约比例'), 37.5)
  const noAlerts = run('day29', { detected: 0, falseAlerts: 0 })
  assert.equal(metric(noAlerts, '提示精确率'), '没有提示，无法定义')
  assert.equal(noAlerts.metrics.find(item => item.label === '提示精确率').unit, '')
  assert.equal(metric(noAlerts, '错误召回率'), 0)
  near(metric(run('day29', { detected: 4, falseAlerts: 1 }), '提示精确率'), 80)
  near(metric(run('day29', { correction: 5 }), '相对人工节约时间'), -2)
})

test('Day30 完整六条配对略差，正期望的一笔仍可亏损', () => {
  const result = run('day30')
  near(metric(result, '全部登记可评分率'), 50)
  near(metric(result, '已结算有效比例'), 75)
  near(metric(result, '模型 Brier'), 0.2966666666666667)
  near(metric(result, '同刻市场 Brier'), 0.28583333333333333)
  near(metric(result, '模型减市场配对差'), 0.010833333333333334)
  near(metric(result, '单笔期望净收益'), 4)
  near(metric(result, '单笔已实现模拟净收益'), -56)
  near(metric(run('day30', { outcome: 1 }), '单笔已实现模拟净收益'), 44)
  const empty = run('day30', { quantity: 0 })
  assert.equal(metric(empty, '单笔期望净收益'), 0)
  assert.equal(metric(empty, '单笔已实现模拟净收益'), 0)
})
