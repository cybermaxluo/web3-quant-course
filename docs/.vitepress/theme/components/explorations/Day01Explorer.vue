<script setup>
import { computed, ref } from 'vue'
import { readActivity } from './activity.mjs'
import { number, signed } from './format.mjs'
import { capitalProgress } from './foundations-visuals.mjs'

const { values, metrics } = readActivity('day01')
const periods = ['起点', '第 1 期', '第 2 期', '第 3 期']
const returns = [values.firstReturn, values.secondReturn, values.thirdReturn]
const period = ref(0)
const progress = computed(() => capitalProgress(period.value))
const x = index => 470 * (index + 0.5) / periods.length
const y = amount => 132 - amount / 1400 * 112
const points = computed(() => progress.value.balances.map((amount, index) => `${x(index)},${y(amount)}`).join(' '))
function advance() {
  if (period.value < returns.length) period.value++
}
</script>

<template>
  <h3>沿着本金走完三期</h3>
  <p>三期收益率是 {{ returns.map(rate => `${signed(rate)}%`).join('、') }}。先猜期末能否高于起点，再逐期推进。回撤衡量当前资金比此前峰值少了多少。</p>

  <figure class="capital-figure">
    <svg viewBox="0 0 470 150" class="cx-chart" role="img" aria-labelledby="capital-chart-title capital-chart-desc">
      <title id="capital-chart-title">资金路径，纵轴单位 U</title>
      <desc id="capital-chart-desc">已揭晓资金依次为 {{ progress.balances.map(amount => number(amount)).join('、') }} U。{{ progress.maxDrawdown ? `实心点标记该次回撤前的峰值，空心圈标记最大回撤所在期。` : '' }}</desc>
      <path class="capital-axis" d="M 52 20 V 132 H 453" />
      <line class="capital-axis" x1="52" x2="453" :y1="y(1000)" :y2="y(1000)" stroke-dasharray="5 5" />
      <text x="46" :y="y(1000) + 5" text-anchor="end">1,000</text>
      <text x="46" y="137" text-anchor="end">0</text>
      <polyline class="capital-path" :points="points" />
      <path
        v-if="progress.maxDrawdown > 0"
        class="capital-gap"
        :d="`M ${x(progress.deepestPeakIndex)} ${y(progress.balances[progress.deepestPeakIndex])} H ${x(progress.deepestIndex)} V ${y(progress.balances[progress.deepestIndex])}`"
      />
      <circle
        v-for="(amount, index) in progress.balances"
        :key="index"
        :cx="x(index)"
        :cy="y(amount)"
        :r="index === progress.peakIndex ? 7 : 5"
        :class="['capital-dot', { 'capital-peak': index === progress.peakIndex }]"
      />
      <circle
        v-if="progress.maxDrawdown > 0"
        class="capital-trough"
        :cx="x(progress.deepestIndex)"
        :cy="y(progress.balances[progress.deepestIndex])"
        r="10"
      />
    </svg>

    <div class="capital-periods">
      <div v-for="(label, index) in periods" :key="label">
        <small>{{ label }}</small>
        <strong v-if="index <= period" :data-testid="`capital-point-${index}`">{{ number(progress.balances[index]) }} U</strong>
        <span v-else>待揭晓</span>
      </div>
    </div>
    <figcaption class="cx-small">虚线连出最大回撤对应的峰值与谷底。</figcaption>
  </figure>

  <div class="cx-actions">
    <button type="button" class="cx-primary" :aria-disabled="period === returns.length" @click="advance">推进一期</button>
  </div>

  <div class="cx-readout" aria-live="polite">
    <div><small>当前资金</small><strong data-testid="capital-current">{{ number(progress.balances.at(-1)) }} U</strong></div>
    <div><small>已见历史峰值</small><strong data-testid="capital-peak">{{ number(progress.peak) }} U</strong></div>
    <div><small>当前回撤</small><strong data-testid="capital-drawdown">{{ number(progress.currentDrawdown) }}%</strong></div>
  </div>

  <p v-if="period" class="cx-feedback" role="status">
    第 {{ period }} 期从 {{ number(progress.balances[period - 1]) }} U 起算，变动 {{ signed(returns[period - 1]) }}%。
    <span v-if="period === returns.length" data-testid="capital-conclusion">累计收益率 {{ signed(metrics['累计收益率']) }}%，最大回撤 {{ number(metrics['最大回撤']) }}%，从当时谷底回峰需上涨 {{ number(metrics['最深回撤后回到当时峰值所需涨幅']) }}%。</span>
  </p>
</template>

<style scoped>
button[aria-disabled="true"] { cursor: default; opacity: .55; }
.capital-figure { margin: 18px 0; }
.capital-figure .cx-chart { margin: 0; }
.capital-axis { fill: none; stroke: var(--cx-line); stroke-width: 2; }
.capital-path { fill: none; stroke: var(--cx-accent); stroke-width: 3; stroke-linejoin: round; }
.capital-gap { fill: none; stroke: var(--cx-red); stroke-width: 2; stroke-dasharray: 4 4; }
.capital-dot { fill: var(--cx-paper); stroke: var(--cx-accent); stroke-width: 2; }
.capital-peak { fill: var(--cx-accent); }
.capital-trough { fill: none; stroke: var(--cx-red); stroke-width: 2; }
.capital-periods { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); text-align: center; }
.capital-periods small, .capital-periods span { display: block; font-size: 12px; }
.capital-periods strong { display: block; font-size: 14px; }
.capital-figure figcaption { margin-top: 12px; }
</style>
