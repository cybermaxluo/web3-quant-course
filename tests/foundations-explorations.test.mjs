import assert from 'node:assert/strict'
import test from 'node:test'
import { capitalProgress, portfolioOutcomes, swapSnapshot } from '../docs/.vitepress/theme/components/explorations/foundations-visuals.mjs'

test('资金观察只从已经揭晓的路径确定历史峰值、当前回撤和最大回撤点', () => {
  const early = capitalProgress(0)
  assert.deepEqual(early.balances, [1000])
  assert.equal(early.peak, 1000)
  assert.equal(early.currentDrawdown, 0)
  const recovered = capitalProgress(3)
  assert.deepEqual(recovered.balances.map(Math.round), [1000, 1200, 900, 990])
  assert.equal(recovered.peak, 1200)
  assert.equal(recovered.peakIndex, 1)
  assert.ok(Math.abs(recovered.currentDrawdown - 17.5) < 1e-9)
  assert.equal(recovered.deepestIndex, 2)
  assert.equal(recovered.deepestPeakIndex, 1)
  assert.equal(recovered.maxDrawdown, 25)
})

test('教学池每次从原始库存换入，未交换时均价未定义', () => {
  assert.deepEqual(swapSnapshot(0), { x: 10, u: 1000, received: 0, average: '无交换，均价未定义' })
  const first = swapSnapshot(100)
  assert.ok(Math.abs(first.x - 100 / 11) < 1e-9)
  assert.equal(first.u, 1100)
  assert.ok(Math.abs(first.received - 10 / 11) < 1e-9)
  assert.ok(Math.abs(first.average - 110) < 1e-9)
  const second = swapSnapshot(500)
  assert.equal(second.u, 1500)
  assert.ok(Math.abs(second.x * second.u - 10000) < 1e-9)
  assert.ok(Math.abs(second.average - 150) < 1e-9)
})

test('把重复教学情景合并为两种等概率结果，组合收益使用期初权重', () => {
  assert.deepEqual(portfolioOutcomes(-1), [
    { a: -10, other: 10, portfolio: 0 },
    { a: 10, other: -10, portfolio: 0 },
  ])
  assert.deepEqual(portfolioOutcomes(1), [
    { a: -10, other: -10, portfolio: -10 },
    { a: 10, other: 10, portfolio: 10 },
  ])
})
