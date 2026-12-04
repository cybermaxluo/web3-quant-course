<script setup>
import { computed, shallowRef } from 'vue'
import { readActivity } from './activity.mjs'
import { number, signed } from './format.mjs'

const { values } = readActivity('day05')
const cases = [
  { label: '未到期同涨', spotEnd: values.spotEnd, futureEnd: values.futureEnd },
  { label: '到期同涨', spotEnd: 120, futureEnd: 120 },
  { label: '到期同跌', spotEnd: 80, futureEnd: 80 },
]
const selected = shallowRef(cases[0])
const scale = 50
const current = computed(() => {
  const { spotEnd, futureEnd } = selected.value
  return readActivity('day05', { spotEnd, futureEnd }).metrics
})
const legs = computed(() => [
  { id: 'hedge-spot', label: '现货多头', start: 100, end: selected.value.spotEnd, amount: current.value['现货损益'] },
  { id: 'hedge-future', label: '期货空头', start: 104, end: selected.value.futureEnd, amount: current.value['空头期货损益'] },
])
</script>

<template>
  <h3>把对冲的两腿放在同一条零线上</h3>
  <p>持有 {{ values.quantity }} 枚现货，同时做空同数量的线性期货。两条横杆使用相同的金额尺度。比较期末同涨和同跌，留意正负号怎样换位。</p>
  <div class="cx-actions" role="group" aria-label="现货与期货结算场景">
    <button v-for="scenario in cases" :key="scenario.label" type="button" :aria-pressed="scenario === selected" @click="selected = scenario">{{ scenario.label }}</button>
  </div>

  <figure class="hedge-chart">
    <figcaption>零线左侧是亏损，右侧是盈利，金额单位 U。</figcaption>
    <div v-for="leg in legs" :key="leg.id" class="hedge-leg">
      <div class="leg-header">
        <div>
          <strong>{{ leg.label }}</strong>
          <small>开仓 {{ leg.start }} → 期末 {{ leg.end }} U/枚</small>
        </div>
        <strong :data-testid="leg.id">{{ signed(leg.amount) }} U</strong>
      </div>
      <div class="leg-track" aria-hidden="true">
        <span :class="{ 'leg-loss': leg.amount < 0 }" :style="{ width: `${Math.abs(leg.amount) / scale * 50}%` }" />
        <i></i>
      </div>
    </div>
    <div class="hedge-scale" aria-hidden="true"><span>−{{ scale }}</span><span>0</span><span>+{{ scale }}</span></div>
  </figure>

  <div class="cx-readout" aria-live="polite">
    <div><small>期末基差</small><strong>{{ number(current['期末基差']) }} U/枚</strong></div>
    <div><small>组合毛损益</small><strong data-testid="hedge-gross">{{ signed(current['组合毛损益']) }} U</strong></div>
    <div><small>扣 {{ values.costs }} U 成本后的净损益</small><strong data-testid="hedge-net">{{ signed(current['扣成本后净损益']) }} U</strong></div>
  </div>
  <p class="cx-feedback" role="status">
    期货价减现货价就是基差。开仓时为 4 U/枚，本情景期末为 {{ number(current['期末基差']) }} U/枚，所以两腿合计为 {{ values.quantity }} × (4 − {{ number(current['期末基差']) }}) U。期末合计无法说明中途保证金是否够用。
  </p>
</template>

<style scoped>
.hedge-chart { padding: 12px; margin: 18px 0; border: 1px solid var(--cx-line); border-radius: 10px; }
.hedge-chart figcaption { font-size: 13px; }
.hedge-leg { margin-top: 14px; }
.leg-header { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 2px 10px; }
.leg-header small { display: block; font-size: 12px; }
.leg-track { position: relative; height: 18px; margin-top: 5px; border-radius: 3px; background: var(--cx-soft); }
.leg-track > span { position: absolute; top: 3px; bottom: 3px; left: 50%; border-radius: 3px; background: var(--cx-accent); }
.leg-track > span.leg-loss { left: auto; right: 50%; background: var(--cx-red); }
.leg-track > i { position: absolute; top: 0; bottom: 0; left: 50%; width: 1px; background: var(--cx-ink); }
.hedge-scale { display: flex; justify-content: space-between; margin-top: 5px; font-size: 12px; }
</style>
