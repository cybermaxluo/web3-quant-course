<script setup>
import { computed, nextTick, ref } from 'vue'
import { readActivity } from './activity.mjs'

const actions = ['记录买入', '记录部分卖出', '记录估值']
const descriptions = [
  '初始化：存入 100 元，持仓为 0。',
  '买入 100 份，单价 0.60 元，含买入费用共支出 61.00 元。先按买入价估值。',
  '卖出 40 份，单价 0.70 元，扣费后收到 27.60 元。剩余持仓暂按上次的 0.60 元估值。',
  '只更新剩余持仓的标记价，现金和份数与卖出后相同。',
]
const stage = ref(0)
const mark = ref(65)
const markSelect = ref(null)
const snapshots = computed(() => {
  if (!stage.value) {
    return { cash: 100, quantity: 0, basis: 0, realized: 0, unrealized: 0, equity: 100, total: 0 }
  }
  const { metrics } = readActivity('day19', {
    sold: stage.value === 1 ? 0 : 40,
    mark: stage.value === 3 ? mark.value : 60,
  })
  return {
    cash: metrics['可用现金'],
    quantity: metrics['剩余持仓'],
    basis: metrics['剩余成本基础'],
    realized: metrics['已实现损益'],
    unrealized: metrics['未实现损益'],
    equity: metrics['总权益'],
    total: metrics['总损益'],
  }
})
const amount = number => number.toFixed(2)
const money = number => amount(number) + ' 元'

async function advance() {
  stage.value++
  if (stage.value === actions.length) {
    await nextTick()
    markSelect.value?.focus()
  }
}
</script>

<template>
  <h3>同一笔交易，三本账对得上吗？</h3>
  <p>从 100 元现金开始。按顺序入账，跟踪可用现金、剩余份数与总权益。</p>
  <ol class="ledger-stages">
    <li
      v-for="(label, index) in ['初始', '买入', '部分卖出', '估值']"
      :key="label"
      :aria-current="stage === index ? 'step' : undefined"
    ><span v-if="index < stage" aria-hidden="true">✓ </span>{{ label }}</li>
  </ol>
  <p class="cx-feedback" role="status">{{ descriptions[stage] }}</p>
  <div class="ledger-sheets" aria-live="polite">
    <div class="ledger-sheet" data-testid="ledger-cash">
      <b>可用现金</b><strong>{{ money(snapshots.cash) }}</strong>
      <small>已实现损益 {{ money(snapshots.realized) }}</small>
    </div>
    <div class="ledger-sheet" data-testid="ledger-position">
      <b>剩余持仓</b><strong>{{ snapshots.quantity }} 份</strong>
      <small>剩余成本基础 {{ money(snapshots.basis) }}</small>
    </div>
    <div class="ledger-sheet" data-testid="ledger-equity">
      <b>总权益</b><strong>{{ money(snapshots.equity) }}</strong>
      <small>未实现损益 {{ money(snapshots.unrealized) }}</small>
    </div>
  </div>
  <div class="cx-actions" v-if="stage < actions.length">
    <button class="cx-primary" @click="advance">{{ actions[stage] }}</button>
  </div>
  <div class="cx-controls" v-else>
    <label>剩余持仓标记价
      <select ref="markSelect" v-model.number="mark">
        <option :value="65">0.65 元/份</option><option :value="50">0.50 元/份</option>
      </select>
    </label>
  </div>
  <div class="cx-equation">
    <span>总权益 − 初始权益<br />已实现 + 未实现</span>
    <strong data-testid="ledger-reconcile">
      {{ amount(snapshots.equity) }} − 100.00 = {{ money(snapshots.total) }}<br />
      {{ amount(snapshots.realized) }} + {{ snapshots.unrealized < 0 ? '(' + amount(snapshots.unrealized) + ')' : amount(snapshots.unrealized) }} = {{ money(snapshots.total) }}
    </strong>
  </div>
  <p class="cx-small">买入费计入成本，卖出费从收入扣除。总权益含标记市值，实际退出要另行核对可成交价格。</p>
</template>

<style scoped>
.ledger-stages { display: grid; grid-template-columns: repeat(4,minmax(0,1fr)); gap: 4px; list-style: none; margin: 18px 0; padding: 0; }
.ledger-stages li { padding: 6px 2px; margin: 0; border-bottom: 2px solid var(--cx-line); font-size: 13px; text-align: center; }
.ledger-stages li[aria-current] { border-color: var(--cx-accent); color: var(--cx-accent); font-weight: 650; }
.ledger-sheets { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 140px), 1fr)); gap: 8px; }
.ledger-sheet { display: grid; gap: 4px; border: 1px solid var(--cx-line); border-radius: 8px; padding: 12px; }
.ledger-sheet strong { display: block; font-size: 22px; line-height: 1.4; }
.ledger-sheet small { font-size: 13px; }
.cx-equation strong { font-size: 15px; }
@media (max-width: 430px) { .cx-equation { display: grid; gap: 6px; } .cx-equation strong { text-align: left; } }
</style>
