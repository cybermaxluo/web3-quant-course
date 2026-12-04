<script setup>
import { computed, ref } from 'vue'
import { readActivity } from './activity.mjs'
import { number } from './format.mjs'

const { values } = readActivity('day02')
const rates = [values.discountRate, 10, 0]
const rate = ref(values.discountRate)
const revealed = ref([])
const { principal, coupon } = values
const flows = [coupon, principal + coupon]
const current = computed(() => readActivity('day02', { discountRate: rate.value }))
const total = computed(() => {
  if (revealed.value.length === flows.length) return `${number(current.value.metrics['债券现值'], 3)} U`
  return revealed.value.length === 1 ? '还差一笔' : '等待折现'
})

function setRate(next) {
  if (rate.value === next) return
  rate.value = next
  revealed.value = []
}

function discount(year) {
  if (!revealed.value.includes(year)) revealed.value.push(year)
}
</script>

<template>
  <h3>把两笔钱折回今天</h3>
  <p>同一张两年期债券承诺两笔确定付款。选一个有效年折现率，再点时间轴上的两笔现金。折现就是把未来金额换算成今天的价值。</p>
  <div class="cx-controls" role="group" aria-label="有效年折现率">
    <button v-for="option in rates" :key="option" type="button" :aria-pressed="rate === option" @click="setRate(option)">{{ option }}%</button>
  </div>

  <figure class="discount-figure">
    <svg viewBox="0 0 480 116" class="cx-chart" role="img" aria-labelledby="discount-chart-title discount-chart-desc">
      <title id="discount-chart-title">两笔未来现金流回到今天的时间轴</title>
      <desc id="discount-chart-desc">时间轴从今天经第 1 年末到第 2 年末。第 1 年末收到 {{ number(flows[0]) }} U，第 2 年末收到 {{ number(flows[1]) }} U。已经折现 {{ revealed.length }} 笔。</desc>
      <path class="time-axis" d="M 78 99 H 402" />
      <path :class="['discount-route', { active: revealed.includes(1) }]" d="M 240 91 Q 156 23 79 91 M 83 80 L 79 91 L 91 90" />
      <path :class="['discount-route', { active: revealed.includes(2) }]" d="M 402 91 Q 239 -48 79 91 M 83 80 L 79 91 L 91 90" />
      <circle v-for="tick in [78, 240, 402]" :key="tick" :cx="tick" cy="99" r="5" class="time-tick" />
    </svg>
    <div class="discount-nodes">
      <div class="today">
        <span>今天</span>
        <strong data-testid="discount-total" aria-live="polite">{{ total }}</strong>
      </div>
      <button
        v-for="(amount, index) in flows"
        :key="index"
        type="button"
        :aria-label="`折现第 ${index + 1} 年的现金流`"
        :aria-describedby="`discount-flow-${index}`"
        :aria-pressed="revealed.includes(index + 1)"
        @click="discount(index + 1)"
      >
        <span>第 {{ index + 1 }} 年末</span>
        <strong :id="`discount-flow-${index}`">{{ number(amount) }} U</strong>
      </button>
    </div>
  </figure>

  <div class="discount-receipts" aria-live="polite">
    <div v-for="(amount, index) in flows" :key="index" class="cx-equation" :data-testid="`discount-year-${index + 1}`">
      <span v-if="revealed.includes(index + 1)">{{ number(amount) }} ÷ {{ number(1 + rate / 100) }}<sup v-if="index === 1">2</sup></span>
      <span v-else>第 {{ index + 1 }} 年末的付款</span>
      <strong v-if="revealed.includes(index + 1)">{{ number(current.result.chart[index].value, 3) }} U</strong>
      <small v-else>待折现</small>
    </div>
  </div>
  <p v-if="revealed.length === flows.length" class="cx-feedback" role="status">
    两笔金额分别换算到今天再相加。折现率为 {{ rate }}% 时现值是 {{ total }}，未来两笔付款仍合计 {{ number(current.metrics['未折现支付总额']) }} U。
    分项显示保留三位小数，合计使用未舍入值计算。
  </p>
</template>

<style scoped>
.discount-figure { margin: 14px 0 6px; }
.discount-figure .cx-chart { margin: 0; }
.time-axis { fill: none; stroke: var(--cx-line); stroke-width: 2; }
.time-tick { fill: var(--cx-paper); stroke: var(--cx-accent); stroke-width: 2; }
.discount-route { fill: none; stroke: var(--cx-line); stroke-width: 2; stroke-dasharray: 5 5; }
.discount-route.active { stroke: var(--cx-accent); stroke-width: 3; stroke-dasharray: none; }
.discount-nodes { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; text-align: center; }
.discount-nodes span, .discount-nodes strong { display: block; }
.discount-nodes span { font-size: 12px; }
.discount-nodes strong { font-size: 14px; }
.discount-nodes button, .today { min-width: 0; padding: 7px 4px; }
.today { border: 1px solid var(--cx-line); border-radius: 8px; background: var(--cx-soft); }
.discount-receipts { margin: 12px 0; }
</style>
