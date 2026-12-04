import test from 'node:test'
import assert from 'node:assert/strict'
import { fillOrderBook, binaryContract, bayesEvidence, trainingSet } from '../docs/.vitepress/theme/activities/explorations.mjs'

test('逐档成交账本只能累计真实拿走的份数和金额', () => {
  const book = fillOrderBook({ quantity: 400, limit: 0.53, firstDepth: 100 })
  assert.deepEqual(book.rows.map(r => r.taken), [100, 200, 100])
  assert.deepEqual(book.rows.map(r => r.cumulativeCost), [50, 152, 205])
  assert.deepEqual(book.rows.map(r => r.remaining), [300, 100, 0])
  assert.equal(book.average, 0.5125)
})
test('限价与深度不足不虚构持仓，空单和零成交没有均价', () => {
  const limited = fillOrderBook({ quantity: 400, limit: 0.51, firstDepth: 100 })
  assert.equal(limited.filled, 300)
  assert.equal(limited.remaining, 100)
  assert.equal(limited.spent, 152)
  assert.equal(limited.rows[2].reason, 'limit')
  const shallow = fillOrderBook({ quantity: 700, limit: 0.53, firstDepth: 100 })
  assert.equal(shallow.filled, 600)
  assert.equal(shallow.remaining, 100)
  assert.equal(shallow.spent, 311)
  for (const config of [{ quantity: 400, limit: 0.49 }, { quantity: 0, limit: 0.53 }]) {
    assert.equal(fillOrderBook({ ...config, firstDepth: 100 }).average, null)
  }
})
test('已经买齐的小单不会把更贵的后档误解为成交受阻', () => {
  const small = fillOrderBook({ quantity: 50, limit: 0.5, firstDepth: 100 })
  assert.deepEqual(small.rows.map(row => row.reason), ['fill', 'complete', 'complete'])
  assert.equal(small.remaining, 0)
})
test('一次结算的两种损益与加权期望分开，换题仍可找到打平点', () => {
  const base = binaryContract({ probability: 56, price: 0.52, fee: 0.01, quantity: 100 })
  assert.equal(base.cost, 53)
  assert.equal(base.win, 47)
  assert.equal(base.lose, -53)
  assert.equal(base.expected, 3)
  assert.equal(binaryContract({ probability: 80, price: 0.9, fee: 0.01, quantity: 100 }).expected, -11)
  for (const [probability, price, fee] of [[56, 0.55, 0.01], [60, 0.58, 0.02]]) {
    assert.equal(binaryContract({ probability, price, fee, quantity: 100 }).expected, 0)
  }
})
test('告警计数的分母是所有告警；条件独立才增加证据次数', () => {
  const one = bayesEvidence({ prior: 1, sensitivity: 90, falsePositive: 5, evidenceCount: 1 })
  assert.equal(one.trueCount, 90)
  assert.equal(one.falseCount, 495)
  assert.ok(Math.abs(one.posterior - 90 / 585) < 1e-12)
  const two = bayesEvidence({ prior: 1, sensitivity: 90, falsePositive: 5, evidenceCount: 2 })
  assert.ok(Math.abs(two.posterior - 0.7659574468085106) < 1e-12)
  assert.equal(two.singlePosterior, one.posterior)
  assert.equal(bayesEvidence({ prior: 1, sensitivity: 0, falsePositive: 0, evidenceCount: 1 }).posterior, null)
})
test('名单区分未来记录、未知标签和前置间隔，等时标签仍未知', () => {
  const base = trainingSet({ fitTime: 6, gap: 0, labelB: 8 })
  assert.deepEqual(base.selected.map(r => r.id), ['A', 'C', 'D'])
  assert.equal(base.rows[1].reason, 'label')
  assert.equal(base.rows[4].reason, 'future')
  const gap = trainingSet({ fitTime: 6, gap: 2, labelB: 8 })
  assert.deepEqual(gap.selected.map(r => r.id), ['A', 'C'])
  assert.equal(gap.rows[3].reason, 'gap')
  assert.deepEqual(trainingSet({ fitTime: 6, gap: 0, labelB: 6 }).selected.map(r => r.id), ['A', 'C', 'D'])
  assert.deepEqual(trainingSet({ fitTime: 6, gap: 0, labelB: 4 }).selected.map(r => r.id), ['A', 'B', 'C', 'D'])
  assert.deepEqual(trainingSet({ fitTime: 10, gap: 0, labelB: 8 }).selected.map(r => r.id), ['A', 'B', 'C', 'D', 'E'])
})
