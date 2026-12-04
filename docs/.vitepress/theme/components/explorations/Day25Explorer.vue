<script setup>
import { computed, ref } from 'vue'
import { readActivity } from './activity.mjs'
import { number } from './format.mjs'

const costly = ref(false)
const expensive = ref(false)
const waiting = ref(false)
const feeOnly = computed(() => readActivity('day25', { price: 0.55, fee: costly.value ? 0.02 : 0.01, days: 0 }).metrics)
const scenario = computed(() => readActivity('day25', {
  price: expensive.value ? 0.62 : 0.55,
  fee: costly.value ? 0.02 : 0.01,
  days: waiting.value ? 180 : 0,
}).metrics)
const stages = computed(() => {
  const baseline = scenario.value['基准净期望']
  const fees = feeOnly.value['压力后净期望']
  const cash = scenario.value['压力后净期望']
  const net = scenario.value['计入机会成本后净期望']
  return [
    { label: '基准净期望', from: 0, to: baseline },
    { label: '加费用差额', from: baseline, to: fees },
    { label: '加成交均价差额', from: fees, to: cash },
    { label: '计等待机会成本', from: cash, to: net },
  ]
})

function signed(value) {
  const sign = value > 1e-9 ? '+' : value < -1e-9 ? '−' : ''
  return sign + number(Math.abs(value), 4)
}

function position(value) {
  // 轴覆盖此图解的所有预设情景，并把零刻度放在正负之间。
  return (value + 8) / 13 * 100
}
</script>

<template>
  <h3>原有的 4 教学金额经得起几层压力？</h3>
  <p>固定模拟成交 100 份，成功概率 60%。依次施加压力，看每一步把期望余额推到哪里。</p>
  <div class="cx-actions">
    <button :aria-pressed="costly" @click="costly = !costly">费用提高到 0.02</button>
    <button :aria-pressed="expensive" @click="expensive = !expensive">最终均价提高到 0.62</button>
    <button :aria-pressed="waiting" @click="waiting = !waiting">等待 180 天</button>
  </div>
  <p class="cx-small">报价和费用均为教学金额/份。每条横线从上一步余额连到本步余额，虚线是零。</p>
  <div class="stress-waterfall">
    <div v-for="stage in stages" :key="stage.label" class="stress-stage">
      <div class="stress-label"><span>{{ stage.label }}</span><strong>{{ signed(stage.from) }} → {{ signed(stage.to) }}</strong></div>
      <div class="stress-line" aria-hidden="true" :style="{ '--zero': `${position(0)}%` }">
        <span class="stress-change" :class="{ loss: stage.to < stage.from }" :style="{
          left: `${position(Math.min(stage.from, stage.to))}%`,
          width: `${Math.abs(position(stage.to) - position(stage.from))}%`,
        }" />
        <span class="stress-end" :style="{ left: `${position(stage.to)}%` }" />
      </div>
    </div>
  </div>
  <div class="cx-readout" data-testid="stress-totals" role="status">
    <div><small>现金口径净期望</small><strong>{{ signed(scenario['压力后净期望']) }} 教学金额</strong></div>
    <div><small>资金占用</small><strong>{{ number(scenario['资金占用']) }} 教学金额·天</strong></div>
    <div><small>计入等待机会成本后</small><strong>{{ signed(scenario['计入机会成本后净期望']) }} 教学金额</strong></div>
  </div>
  <p class="cx-feedback">最终均价已经包含延迟及跨档的影响。等待按 10% 假设年率比较资金占用，现金支出由成交价和费用确定。</p>
</template>

<style scoped>
.stress-waterfall { display: grid; gap: 10px; margin: 12px 0 18px; }
.stress-label { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 3px 8px; font-size: 13px; }
.stress-line { position: relative; height: 18px; border-bottom: 1px solid var(--cx-line); }
.stress-line::before { content: ''; position: absolute; inset: 0 auto 0 var(--zero); border-left: 1px dashed var(--cx-ink); }
.stress-change { position: absolute; top: 6px; height: 6px; background: var(--cx-accent); border-radius: 3px; }
.stress-change.loss { background: var(--cx-red); }
.stress-end {
  position: absolute;
  top: 5px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  transform: translateX(-50%);
  background: var(--cx-ink);
}
</style>
