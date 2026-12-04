<script setup>
import { computed, ref } from 'vue'
import { readActivity } from './activity.mjs'
import { number } from './format.mjs'
import { swapSnapshot } from './foundations-visuals.mjs'

const { values } = readActivity('day07')
const amount = ref(0)
const amounts = [0, values.swapAmount, 500]
const original = swapSnapshot(0)
const pool = computed(() => swapSnapshot(amount.value))
const product = original.x * original.u
const x = reserve => 54 + (reserve - 5) / 7 * 358
const y = reserve => 153 - (reserve - 750) / 1300 * 124
const curve = Array.from({ length: 29 }, (_, index) => {
  const reserve = 5 + index * 0.25
  return `${x(reserve)},${y(product / reserve)}`
}).join(' ')
</script>

<template>
  <h3>看一笔交换怎样移动池子的库存</h3>
  <p>初始池有 {{ original.x }} 枚 X 和 {{ number(original.u) }} U。选择投入多少 U，从池里换出 X。每次都从同一个原始池起算，忽略费用。</p>

  <div class="cx-actions" role="group" aria-label="独立交换投入金额">
    <button
      v-for="option in amounts"
      :key="option"
      type="button"
      :aria-pressed="amount === option"
      @click="amount = option"
    >{{ option ? `投入 ${option} U` : '不交换' }}</button>
  </div>

  <figure class="swap-figure">
    <svg viewBox="0 0 445 181" class="cx-chart" role="img" aria-labelledby="swap-chart-title swap-chart-desc">
      <title id="swap-chart-title">无费用恒定乘积池的库存曲线</title>
      <desc id="swap-chart-desc">横轴是 X 库存，纵轴是 U 库存。空心点是原始库存。{{ amount ? `实心点是交换后的 ${number(pool.x, 6)} 枚 X 和 ${number(pool.u)} U。` : '还没有发生交换。' }}</desc>
      <path class="swap-axis" d="M 54 20 V 153 H 421" />
      <path class="swap-guide" :d="`M 54 ${y(original.u)} H ${x(original.x)} V 153`" />
      <path v-if="amount" class="swap-guide swap-after" :d="`M 54 ${y(pool.u)} H ${x(pool.x)} V 153`" />
      <polyline class="swap-curve" :points="curve" />
      <circle class="swap-original" :cx="x(original.x)" :cy="y(original.u)" r="6" />
      <circle v-if="amount" class="swap-current" :cx="x(pool.x)" :cy="y(pool.u)" r="6" />
      <text x="48" :y="y(2000) + 5" text-anchor="end">2,000</text>
      <text x="48" :y="y(1000) + 5" text-anchor="end">1,000</text>
      <text :x="x(5)" y="173" text-anchor="middle">5</text>
      <text :x="x(10)" y="173" text-anchor="middle">10</text>
    </svg>
    <figcaption class="cx-legend">
      <span>横轴 X 库存（枚），纵轴 U 库存</span>
      <span><i class="swap-key" aria-hidden="true"></i>空心点：原始池</span>
      <span><i class="swap-key filled" aria-hidden="true"></i>实心点：交换后</span>
    </figcaption>
  </figure>

  <div class="cx-equation">
    <span>池内库存相乘</span>
    <strong data-testid="swap-reserves">{{ number(pool.x, 6) }} 枚 X × {{ number(pool.u) }} U</strong>
  </div>
  <div class="cx-readout" aria-live="polite">
    <div><small>获得 X</small><strong data-testid="swap-received">{{ number(pool.received, 6) }} 枚</strong></div>
    <div><small>平均买价</small><strong data-testid="swap-average">{{ amount ? `${number(pool.average, 3)} U/枚` : pool.average }}</strong></div>
  </div>
  <p class="cx-feedback" role="status">
    <template v-if="amount">X 库存减少，U 库存增加，未四舍五入的库存乘积仍为 {{ number(product) }}。平均买价已包含沿曲线成交时的价格变化。</template>
    <template v-else>初始边际价为 {{ number(original.u / original.x) }} U/枚，表示极小一笔买入的起始价格。实际换出 X 时，库存会沿曲线移动。</template>
  </p>
</template>

<style scoped>
.swap-figure { margin: 14px 0; }
.swap-figure .cx-chart { margin: 0; }
.swap-axis { fill: none; stroke: var(--cx-line); stroke-width: 2; }
.swap-curve { fill: none; stroke: var(--cx-accent); stroke-width: 3; }
.swap-guide { fill: none; stroke: var(--cx-line); stroke-width: 2; stroke-dasharray: 5 4; }
.swap-after { stroke: var(--cx-blue); }
.swap-original { fill: var(--cx-paper); stroke: var(--cx-accent); stroke-width: 2; }
.swap-current { fill: var(--cx-accent); stroke: var(--cx-paper); stroke-width: 1.5; }
.swap-key { display: inline-block; width: 10px; height: 10px; margin-right: 4px; border: 1.5px solid var(--cx-accent); border-radius: 50%; }
.swap-key.filled { background: var(--cx-accent); }
</style>
