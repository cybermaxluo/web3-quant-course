<script setup>
import { computed, ref } from 'vue'
import { readActivity } from './activity.mjs'

const excluded = ref(false)
const fullSample = readActivity('day14')
const shownSample = computed(() => readActivity('day14', { dropLast: Number(excluded.value) }).metrics)
const records = fullSample.result.chart.map((entry, index) => ({
  id: index + 1,
  difference: entry.value,
}))
</script>

<template>
  <h3>数字变好，是模型改进还是事后挑样本？</h3>
  <p>每个事件都与同一个 50% 预测基线配对。比较两者的 Brier 损失，改善为「基线损失 − 候选损失」。</p>
  <div class="cx-actions" role="group" aria-label="报告纳入规则">
    <button :aria-pressed="!excluded" @click="excluded = false">保留全部记录</button>
    <button :aria-pressed="excluded" @click="excluded = true">事后排除第 6 条</button>
  </div>
  <figure class="sample-figure">
    <figcaption class="improvement-axis">
      <span>候选更差</span><span>0</span><span>候选更好</span>
    </figcaption>
    <div v-for="record in records" :key="record.id" class="record-row" :class="{ excluded: excluded && record.id === 6 }" :data-testid="`selection-event-${record.id}`">
      <div class="record-label"><strong>事件 {{ record.id }}</strong><span>{{ excluded && record.id === 6 ? '已排除' : '已纳入' }}</span></div>
      <div class="improvement-track" aria-hidden="true">
        <span :class="{ worse: record.difference < 0 }" :style="{ width: Math.abs(record.difference) * 200 + '%' }" />
      </div>
      <span class="record-value">{{ record.difference > 0 ? '+' : '' }}{{ record.difference.toFixed(2) }}</span>
    </div>
  </figure>
  <div class="cx-readout" aria-live="polite" data-testid="selection-report">
    <span><small>报告样本数</small><strong>{{ shownSample['展示事件数'] }} 个</strong></span>
    <span><small>报告中的候选 Brier</small><strong>{{ shownSample['展示样本 Brier'].toFixed(4) }}</strong></span>
    <span><small>报告中的平均改善</small><strong>{{ shownSample['展示平均改善'].toFixed(4) }}</strong></span>
    <span><small>完整样本的平均改善</small><strong>{{ shownSample['完整样本平均改善'].toFixed(4) }}</strong></span>
  </div>
  <p class="cx-feedback" role="status">
    {{ excluded ? '第 6 条仍留在审计图里，但没有计入报告。模型和原始预测都没变，展示结果的提高来自排除了不利结果。' : '报告包含全部记录。事件 6 的候选损失高于基线。试试把它从报告中事后排除，再对照完整样本。' }}
  </p>
</template>

<style scoped>
.sample-figure { margin: 18px 0; }
.improvement-axis, .record-row { display: grid; grid-template-columns: minmax(55px, 1fr) minmax(48px, 4fr) minmax(45px, .8fr); gap: 8px; align-items: center; font-size: 13px; }
.improvement-axis :nth-child(2) { text-align: center; }
.improvement-axis :last-child, .record-value { text-align: right; }
.record-row { border-top: 1px solid var(--cx-line); padding: 7px 0; }
.record-label span { display: block; }
.improvement-track { position: relative; height: 19px; background: var(--cx-soft); overflow: hidden; }
.improvement-track::before { content: ''; position: absolute; inset: 0 0 0 50%; border-left: 1px solid var(--cx-ink); }
.improvement-track span { position: absolute; top: 3px; bottom: 3px; left: 50%; background: var(--cx-accent); }
.improvement-track span.worse { left: auto; right: 50%; background: var(--cx-red); }
.excluded .improvement-track span { background: transparent; border: 1px dashed var(--cx-red); }
.excluded .record-value { text-decoration: line-through; }
</style>
