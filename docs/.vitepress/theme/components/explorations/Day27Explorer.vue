<script setup>
import { computed, ref } from 'vue'
import { readActivity } from './activity.mjs'
import { number, signed } from './format.mjs'

const quantity = ref(50)
const tiers = [
  { price: 0.55, capacity: 50, priorDepth: 0 },
  { price: 0.60, capacity: 100, priorDepth: 50 },
  { price: 0.66, capacity: 100, priorDepth: 150 },
]
const current = computed(() => readActivity('day27', { quantity: quantity.value }).metrics)
const depth = computed(() => tiers.map(tier => {
  const filled = Math.min(tier.capacity, Math.max(0, quantity.value - tier.priorDepth))
  const before = readActivity('day27', { quantity: tier.priorDepth }).metrics['单次净期望']
  const after = readActivity('day27', { quantity: tier.priorDepth + filled }).metrics['单次净期望']
  return { ...tier, filled, margin: filled ? after - before : 0 }
}))
const avg = computed(() => {
  const filled = current.value['实际模拟成交数量']
  return filled ? `${number(current.value['单次总支出'] / filled, 4)} 教学金额/份` : '成交均价未定义'
})
</script>

<template>
  <h3>多买一档，还能多赚一点吗？</h3>
  <p>从最便宜的卖价开始拿货。每份预期兑付 0.62、费用 0.01，均为教学金额。观察每增加一档时，它给整笔订单增加的净期望。</p>
  <div class="cx-controls">
    <label>计划买入<select v-model.number="quantity">
      <option v-for="size in [0, 50, 150, 250, 300]" :key="size" :value="size">{{ size }} 份</option>
    </select></label>
  </div>
  <div class="cx-legend"><span><i class="cx-swatch" />已模拟成交</span><span>整条长度表示该档可见深度</span></div>
  <div v-for="(tier, index) in depth" :key="tier.price" class="cx-book-row" :data-testid="`capacity-tier-${index + 1}`">
    <div class="cx-book-label"><strong>{{ tier.price.toFixed(2) }} 教学金额/份</strong><span>{{ tier.filled }} / {{ tier.capacity }} 份</span></div>
    <div class="cx-depth" :style="{ width: `${tier.capacity}%` }" aria-hidden="true"><span :style="{ width: `${tier.filled / tier.capacity * 100}%` }" /></div>
    <div class="cx-small">{{ tier.filled ? `本档对单次净期望的贡献 ${signed(tier.margin)} 教学金额` : '本档暂无模拟成交' }}</div>
  </div>
  <div class="cx-readout" data-testid="capacity-totals" role="status">
    <div>
      <small>单次净期望 · {{ current['实际模拟成交数量'] }} 份已成交 · {{ current['未成交数量'] }} 份未成交</small>
      <strong>{{ current['实际模拟成交数量'] ? signed(current['单次净期望']) + ' 教学金额' : '无模拟成交' }}</strong>
      <small>{{ current['实际模拟成交数量'] ? '含费用的每份均摊支出 ' : '' }}{{ avg }}</small>
    </div>
    <div><small>30 天资源账 · 计现金与时间成本后</small><strong>{{ signed(current['计入时间成本后']) }} 教学金额</strong></div>
  </div>
  <p class="cx-feedback">资源账假设每月 40 次机会，现金成本 110，人工审核占用 8 小时、每小时价值 25。每次机会都按相同深度模拟，规模扩大时仍须核对更贵的档位和账户资金峰值。</p>
</template>
