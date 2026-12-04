import { readActivity } from './activity.mjs'

export function capitalProgress(period) {
  const { result } = readActivity('day01')
  const balances = result.chart.slice(0, period + 1).map(point => point.value)
  let peak = balances[0]
  let peakIndex = 0
  let currentDrawdown = 0
  let maxDrawdown = 0
  let deepestIndex = 0
  let deepestPeakIndex = 0
  for (const [index, balance] of balances.entries()) {
    if (balance > peak) {
      peak = balance
      peakIndex = index
    }
    currentDrawdown = (1 - balance / peak) * 100
    if (currentDrawdown > maxDrawdown) {
      maxDrawdown = currentDrawdown
      deepestIndex = index
      deepestPeakIndex = peakIndex
    }
  }
  return { balances, peak, peakIndex, currentDrawdown, maxDrawdown, deepestIndex, deepestPeakIndex }
}

export function swapSnapshot(amount) {
  const { metrics } = readActivity('day07', { swapAmount: amount })
  const received = metrics['交换获得 X']
  return { x: 10 - received, u: 1000 + amount, received, average: metrics['交换平均买价'] }
}

export function portfolioOutcomes(correlation) {
  const { values } = readActivity('day10')
  const weight = values.weight / 100
  return [-1, 1].map(direction => {
    const a = direction * values.sigmaA
    const other = direction * correlation * values.sigmaB
    return { a, other, portfolio: weight * a + (1 - weight) * other }
  })
}
