<script setup>
import { computed, ref } from 'vue'
import { readActivity } from './activity.mjs'
import { number, signed } from './format.mjs'

const { values } = readActivity('day04')
const benchmarks = [values.benchmark, 0.50]
const benchmark = ref(values.benchmark)
const choice = ref(null)
const { fees } = values
const extraCost = 5
const ledger = computed(() => {
  const { metrics, result } = readActivity('day04', { benchmark: benchmark.value })
  const cashProfit = metrics['现金账净损益']
  const attributedProfit = metrics['基准分解净损益']
  const difference = metrics['买入执行差额']
  const [income, actualPaid] = result.chart
  return { income: income.value, actualPaid: actualPaid.value, cashProfit, attributedProfit, difference, benchmarkProfit: attributedProfit + difference + fees }
})

function changeBenchmark(next) {
  if (benchmark.value === next) return
  benchmark.value = next
  choice.value = null
}
</script>

<template>
  <h3>让两张账合到同一笔钱</h3>
  <p>这 400 份已经全部卖出。左账只记录实际收支，右账先假设按基准价买，再扣除实际买入比基准多付的执行差额。</p>

  <div class="cx-controls" role="group" aria-label="买入归因基准价">
    <button
      v-for="price in benchmarks"
      :key="price"
      type="button"
      :aria-pressed="benchmark === price"
      @click="changeBenchmark(price)"
    >{{ price.toFixed(2) }} U/份</button>
  </div>

  <p class="cx-small">0.49 U/份是买入时的中间价，0.50 U/份是当时的最优卖价。两个基准衡量的执行差额不同。</p>
  <div class="ledger-paths" aria-label="现金账和基准分解账">
    <section class="ledger-panel">
      <h4>实际现金账</h4>
      <dl>
        <div><dt>退出收入</dt><dd>{{ signed(ledger.income) }} U</dd></div>
        <div><dt>实际买入支出</dt><dd>{{ signed(ledger.actualPaid) }} U</dd></div>
        <div><dt>独立费用</dt><dd>{{ signed(-fees) }} U</dd></div>
        <div v-if="choice === 'duplicate'" class="repeated-entry"><dt>重复扣跨档成本</dt><dd>−{{ extraCost }} U</dd></div>
      </dl>
      <p class="ledger-total">
        <span>净损益</span>
        <strong v-if="choice">{{ signed(ledger.cashProfit - (choice === 'duplicate' ? extraCost : 0)) }} U</strong>
        <small v-else>待对账</small>
      </p>
    </section>
    <section class="ledger-panel">
      <h4>基准分解账</h4>
      <dl>
        <div><dt>按基准买入的收益</dt><dd>{{ signed(ledger.benchmarkProfit) }} U</dd></div>
        <div><dt>扣买入执行差额</dt><dd data-testid="ledger-execution">{{ signed(-ledger.difference) }} U</dd></div>
        <div><dt>独立费用</dt><dd>{{ signed(-fees) }} U</dd></div>
      </dl>
      <p class="ledger-total">
        <span>净损益</span>
        <strong v-if="choice">{{ signed(ledger.attributedProfit) }} U</strong>
        <small v-else>待对账</small>
      </p>
    </section>
  </div>

  <p class="cx-small">逐档成交相对最优卖价多花了 {{ number(extraCost) }} U。你会怎么记这笔差额？</p>
  <div class="cx-actions">
    <button type="button" :aria-pressed="choice === 'cash'" @click="choice = 'cash'">按账面金额直接对账</button>
    <button type="button" :aria-pressed="choice === 'duplicate'" @click="choice = 'duplicate'">额外扣 {{ extraCost }} U</button>
  </div>
  <p class="cx-feedback" role="status">
    <template v-if="choice === 'cash'">两张账均为 {{ signed(ledger.cashProfit) }} U。基准变化会改写执行差额，实际收支不受影响。</template>
    <template v-else-if="choice === 'duplicate'">现金账算成了 {{ signed(ledger.cashProfit - extraCost) }} U，比基准分解账少了 {{ extraCost }} U。实际买入支出已包含这笔跨档成本。</template>
    <template v-else>选一种记法，看两本账能否对上。</template>
  </p>
</template>

<style scoped>
.ledger-paths { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin: 18px 0; }
.ledger-panel { min-width: 0; display: flex; flex-direction: column; border: 1px solid var(--cx-line); border-radius: 10px; padding: 12px; }
.ledger-panel h4 { margin: 0 0 8px; }
.ledger-panel dl { margin: 0; flex: 1; }
.ledger-panel dl > div { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0 8px; padding: 7px 0; border-bottom: 1px solid var(--cx-line); font-size: 13px; }
.ledger-panel dd { margin: 0; font-weight: 700; }
.ledger-panel .repeated-entry { color: var(--cx-red); }
.ledger-panel .ledger-total { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 12px; margin: 9px 0 0; font-size: 14px; }
@media (max-width: 420px) {
  .ledger-panel { padding: 8px; }
  .ledger-panel h4 { font-size: 15px; }
}
</style>
