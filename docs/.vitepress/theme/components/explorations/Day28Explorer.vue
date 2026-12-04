<script setup>
import { computed, ref, shallowRef } from 'vue'
import { readActivity } from './activity.mjs'

const differences = [-0.10, 0.02, -0.05, 0.08, -0.03, 0.01, -0.04, 0.07]
const claims = [
  { text: '本批八条的模型误差略低', feedback: '有本批数据支持。原始八条平均差为 −0.00500。报告还应交代单事件影响、同主题集中和观察期。' },
  { text: '已证明稳定预测优势', feedback: '缺少较长窗口的独立新样本。八条中有六条来自同一政策主题，且都来自最后一周。' },
  { text: '已证明扣除执行成本后可盈利', feedback: '缺少真实可执行价格、成交与费用证据。第 25 课的联合压力情景中净期望为负，概率误差也无法直接换算成收益。' },
]
const omitted = ref(0)
const selected = shallowRef(null)
const metrics = computed(() => readActivity('day28', { omitted: omitted.value }).metrics)

function diagnostic(event) {
  omitted.value = event
  selected.value = null
}

function difference(value, digits = 5) {
  const sign = value > 0 ? '+' : value < 0 ? '−' : ''
  return sign + Math.abs(value).toFixed(digits)
}
</script>

<template>
  <h3>这八条数据能支持哪句话？</h3>
  <p>配对差是模型 Brier 减同刻市场 Brier，负值表示这批模型误差较低。点击事件来做影响诊断，再判断结论需要哪些证据。</p>
  <div class="claim-chart" aria-label="八条配对差">
    <button
      v-for="(value, index) in differences" :key="index"
      :aria-label="`诊断暂不计入事件 ${index + 1}`"
      :aria-describedby="`claim-value-${index + 1}`"
      :aria-pressed="omitted === index + 1"
      @click="diagnostic(omitted === index + 1 ? 0 : index + 1)"
    >
      <span>事件 {{ index + 1 }}</span>
      <span class="claim-track" aria-hidden="true"><span :class="{ negative: value < 0 }" :style="{ '--bar': `${Math.abs(value) / 0.1 * 50}%` }" /></span>
      <strong :id="`claim-value-${index + 1}`">{{ difference(value, 2) }}</strong>
      <small v-if="omitted === index + 1">诊断暂不计入</small>
    </button>
  </div>
  <div class="cx-readout" data-testid="claim-diagnostic" role="status">
    <div><small>原始全部 {{ differences.length }} 条平均差</small><strong>{{ difference(metrics['原始八条平均配对差']) }}</strong></div>
    <div><small>影响诊断 · 纳入 {{ metrics['诊断剩余事件数'] }} 条</small><strong>{{ difference(metrics['诊断平均配对差']) }}</strong></div>
  </div>
  <h4>检查一个结论</h4>
  <div class="cx-actions">
    <button v-for="claim in claims" :key="claim.text" :aria-pressed="selected === claim" @click="selected = claim">{{ claim.text }}</button>
  </div>
  <div class="cx-feedback" data-testid="claim-feedback" role="status">{{ selected?.feedback || '选一句结论，查看它能依赖哪些证据。原始八条始终保留。' }}</div>
</template>

<style scoped>
.claim-chart { display: grid; gap: 4px; margin: 14px 0; }
.claim-chart button {
  display: grid;
  grid-template-columns: max-content minmax(38px, 1fr) max-content;
  gap: 0 8px;
  align-items: center;
  text-align: left;
  padding-inline: 8px;
}
.claim-chart strong { text-align: right; }
.claim-chart small { grid-column: 2 / -1; }
.claim-track { position: relative; display: block; height: 16px; background: var(--cx-soft); border-radius: 4px; }
.claim-track::before { content: ''; position: absolute; inset: 0 auto 0 50%; border-left: 1px solid var(--cx-ink); }
.claim-track span { position: absolute; inset: 5px auto 5px 50%; width: var(--bar); background: var(--cx-red); border-radius: 3px; }
.claim-track span.negative { left: auto; right: 50%; background: var(--cx-accent); }
</style>
