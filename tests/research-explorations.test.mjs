import test from 'node:test'
import assert from 'node:assert/strict'
import { executionPath } from '../docs/.vitepress/theme/components/explorations/research-path.mjs'

test('执行路径买入两档后仍有待处理余量，超限跳过后才取消', () => {
  const midway = executionPath(100, 62, 2)
  assert.equal(midway.bought, 70)
  assert.equal(midway.spentCents, 4280)
  assert.equal(midway.remaining, 30)
  assert.equal(midway.cancelled, null)
  const skipped = executionPath(100, 62, 3)
  assert.equal(skipped.rows[2].quantity, 0)
  assert.equal(skipped.cancelled, 30)
})

test('卖出只消耗已买入的库存并按买价从高到低处理', () => {
  const firstSale = executionPath(100, 62, 4)
  assert.equal(firstSale.sold, 60)
  assert.equal(firstSale.proceedsCents, 3480)
  const finished = executionPath(100, 62, 5)
  assert.equal(finished.sold, 70)
  assert.equal(finished.proceedsCents, 4050)
  assert.equal(finished.profit, -2.30)
  assert.equal(finished.rows[4].quantity, 10)
})

test('零成交没有卖出阶段，均价没有数值', () => {
  const result = executionPath(100, 59, 3)
  assert.equal(result.rows.length, 3)
  assert.equal(result.cancelled, 100)
  assert.equal(result.average, '无成交')
  assert.equal(result.profit, 0)
})

test('买入较少时无需使用下一档卖出', () => {
  const result = executionPath(20, 62, 4)
  assert.equal(result.rows.length, 4)
  assert.equal(result.bought, 20)
  assert.equal(result.sold, 20)
  assert.equal(result.spentCents, 1200)
  assert.equal(result.proceedsCents, 1160)
  assert.equal(result.profit, -0.40)
  assert.equal(result.rows[1].reason, 'complete')
  assert.equal(result.rows[2].reason, 'complete')
})
