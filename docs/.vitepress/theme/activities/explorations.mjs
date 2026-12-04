// 图解与自由参数实验共享同一份计算，价格为 U/份，概率输入为百分数。
const clean = value => Math.abs(value) < 1e-10 ? 0 : Number(value.toFixed(10))

export function fillOrderBook({ quantity, limit, firstDepth }) {
  let remaining = quantity
  let spent = 0
  const rows = [[0.5, firstDepth], [0.51, 200], [0.53, 300]].map(([price, available]) => {
    const reason = remaining === 0 ? 'complete' : price > limit ? 'limit' : available === 0 ? 'empty' : 'fill'
    const taken = price <= limit ? Math.min(remaining, available) : 0
    remaining -= taken
    spent = clean(spent + price * taken)
    return { price, available, taken, remaining, cost: clean(price * taken), cumulativeCost: spent, reason }
  })
  const filled = quantity - remaining
  return { rows, filled, remaining, spent, average: filled ? spent / filled : null }
}

export function binaryContract({ probability, price, fee, quantity }) {
  const cost = clean(quantity * (price + fee))
  const win = clean(quantity - cost)
  const lose = cost === 0 ? 0 : -cost
  const yesWeight = clean(probability / 100 * win)
  const noWeight = clean((1 - probability / 100) * lose)
  return { cost, win, lose, yesWeight, noWeight, expected: clean(yesWeight + noWeight) }
}

export function bayesEvidence({ prior, sensitivity, falsePositive, evidenceCount }) {
  const p = prior / 100, hit = sensitivity / 100, falseAlarm = falsePositive / 100
  const trueWeight = p * hit ** evidenceCount
  const falseWeight = (1 - p) * falseAlarm ** evidenceCount
  const total = trueWeight + falseWeight
  const singleTotal = p * hit + (1 - p) * falseAlarm
  return {
    abnormal: clean(10000 * p), normal: clean(10000 * (1 - p)),
    trueCount: clean(10000 * trueWeight), falseCount: clean(10000 * falseWeight),
    posterior: total === 0 ? null : trueWeight / total,
    singlePosterior: singleTotal === 0 ? null : p * hit / singleTotal,
  }
}

export function trainingSet({ fitTime, gap, labelB }) {
  const rows = [['A', 1, 3], ['B', 2, labelB], ['C', 4, 5], ['D', 5, 5.5], ['E', 6, 9], ['F', 8, 11]].map(([id, predicted, available]) => {
    const reason = predicted >= fitTime ? 'future' : available >= fitTime ? 'label' : predicted > fitTime - gap ? 'gap' : 'ready'
    return { id, predicted, available, reason, eligible: reason === 'ready' }
  })
  return {
    rows, selected: rows.filter(row => row.eligible),
    unknown: rows.filter(row => row.reason === 'label').length,
    excluded: rows.filter(row => row.reason === 'gap').length,
  }
}
