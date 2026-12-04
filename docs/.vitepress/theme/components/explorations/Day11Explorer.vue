<script setup>
import { computed, ref } from 'vue'
import { readActivity } from './activity.mjs'

const cases = [
  { label: '20 个独立样本', input: { successes: 14, failures: 6 } },
  { label: '200 个独立样本', input: { successes: 140, failures: 60 } },
  { label: '20 个样本全部成功', input: { successes: 20, failures: 0 } },
]
const selected = ref(0)
const referenceRate = 60
const rows = computed(() => [0, selected.value].map((caseIndex) => {
  const { values, metrics } = readActivity('day11', cases[caseIndex].input)
  return {
    successes: values.successes,
    size: metrics['独立样本数'],
    rate: metrics['样本成功率'],
    lower: metrics['95% 区间下界'],
    upper: metrics['95% 区间上界'],
  }
}))
const comparison = computed(() => rows.value[1])
const containsReference = computed(() => comparison.value.lower <= referenceRate && referenceRate <= comparison.value.upper)
const percent = value => `${value.toFixed(2)}%`
</script>

<template>
  <h3>同是 70%，上下界会离得一样远吗？</h3>
  <p>上方固定为 14 次成功、6 次失败。换一组独立样本，观察下方的 Wilson 近似 95% 区间。</p>
  <div class="cx-actions" role="group" aria-label="对照样本">
    <button v-for="(scenario, index) in cases" :key="scenario.label" :aria-pressed="selected === index" @click="selected = index">
      {{ scenario.label }}
    </button>
  </div>
  <figure class="interval-figure">
    <figcaption class="cx-legend">
      <span>圆点为样本成功率</span>
      <span>两端短线为区间上下界</span>
      <span>竖虚线为外部比较值 60%</span>
    </figcaption>
    <div class="interval-axis" aria-hidden="true"><span>0%</span><span>50%</span><span>100%</span></div>
    <div v-for="(row, index) in rows" :key="index" class="interval-row" :data-testid="index ? 'wilson-comparison' : 'wilson-reference'">
      <div class="interval-label">
        <strong>{{ index ? '对照样本' : '起始样本' }}</strong>
        <span>{{ row.size }} 个 · {{ row.successes }} 次成功 · {{ percent(row.rate) }}</span>
      </div>
      <div class="interval-track" aria-hidden="true">
        <span class="reference-mark" :style="{ left: referenceRate + '%' }" />
        <span class="interval" :style="{ left: row.lower + '%', width: row.upper - row.lower + '%' }" />
        <span class="estimate" :style="{ left: row.rate + '%' }" />
      </div>
      <div class="interval-label">
        <span>下界 {{ percent(row.lower) }} · 上界 {{ percent(row.upper) }}</span>
        <span>宽 {{ (row.upper - row.lower).toFixed(2) }} 个百分点</span>
      </div>
    </div>
  </figure>
  <p class="cx-feedback" role="status">
    外部比较值 60% 位于对照样本的区间{{ containsReference ? '内' : '之外' }}。
    <template v-if="selected === 1">成功率相同，较多独立样本给出了更窄的区间。</template>
    <template v-else-if="selected === 2">虽然样本全成功，区间下界仍低于 100%。</template>
    <template v-else>先猜把成功和失败数各扩大十倍会发生什么。</template>
  </p>
  <p class="cx-small">计算假设事件独立且成功率稳定。95% 描述重复构造区间的长期覆盖率。</p>
</template>

<style scoped>
.interval-figure { margin: 18px 0; }
.interval-axis, .interval-label { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 3px 12px; font-size: 13px; }
.interval-axis { margin: 14px 8px 0; }
.interval-row { padding: 11px 0; border-top: 1px solid var(--cx-line); }
.interval-track { position: relative; height: 30px; margin: 4px 8px; }
.interval-track::before { content: ''; position: absolute; inset: 50% 0 auto; border-top: 1px solid var(--cx-line); }
.reference-mark { position: absolute; top: 0; bottom: 0; border-left: 2px dashed var(--cx-ink); }
.interval { position: absolute; top: calc(50% - 6px); height: 12px; border-inline: 2px solid var(--cx-accent); }
.interval::after { content: ''; position: absolute; inset: 4px 0 0; border-top: 4px solid var(--cx-accent); }
.estimate { position: absolute; top: calc(50% - 5px); width: 10px; height: 10px; border: 2px solid var(--cx-accent); border-radius: 50%; background: var(--cx-paper); transform: translateX(-50%); }
</style>
