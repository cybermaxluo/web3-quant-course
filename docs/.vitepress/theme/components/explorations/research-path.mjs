import { readActivity } from './activity.mjs'

const asks = [{ price: 60, depth: 30 }, { price: 62, depth: 40 }, { price: 65, depth: 50 }]
const bids = [{ price: 58, depth: 60 }, { price: 57, depth: 50 }]
const total = (rows, measure) => rows.reduce((sum, row) => sum + measure(row), 0)

// 买入成交量和最终往返损益复用活动结果，图解逐步累加已经查看的档位。
export function executionPath(requested, limit, processed) {
  const { result, metrics } = readActivity('day18', { requested, limit })
  let remainingToBuy = requested
  const buyRows = asks.map((level, index) => {
    const quantity = result.chart[index].value
    const reason = remainingToBuy === 0 ? 'complete' : level.price > limit ? 'limit' : 'filled'
    remainingToBuy -= quantity
    return { ...level, side: '买入', quantity, reason }
  })
  const boughtTotal = metrics['买入成交量']
  const firstSale = Math.min(boughtTotal, bids[0].depth)
  const saleQuantities = [firstSale, boughtTotal - firstSale]
  const sellRows = bids
    .map((level, index) => ({ ...level, side: '卖出', quantity: saleQuantities[index] }))
    .filter(row => row.quantity > 0)
  const rows = [...buyRows, ...sellRows]
  const buyComplete = processed >= buyRows.length
  const visibleBuy = buyRows.slice(0, processed)
  const visibleSell = buyComplete ? sellRows.slice(0, processed - buyRows.length) : []
  const bought = total(visibleBuy, row => row.quantity)
  const sold = total(visibleSell, row => row.quantity)
  const spentCents = total(visibleBuy, row => row.price * row.quantity)
  const proceedsCents = total(visibleSell, row => row.price * row.quantity)
  return {
    rows,
    buyComplete,
    bought,
    sold,
    remaining: requested - bought,
    cancelled: buyComplete ? metrics['取消数量'] : null,
    spentCents,
    proceedsCents,
    average: buyComplete ? metrics['买入均价'] : bought ? spentCents / bought / 100 : '无成交',
    profit: processed >= rows.length ? metrics['往返毛损益'] : null,
  }
}
