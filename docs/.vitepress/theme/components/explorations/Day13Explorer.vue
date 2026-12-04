<script setup>
import { computed, ref } from 'vue'
import { readActivity } from './activity.mjs'

const models = [
  { label: '模型甲', confidence: 60, thirdProbability: 40 },
  { label: '模型乙', confidence: 90, thirdProbability: 90 },
  { label: '模型丙', confidence: 90, thirdProbability: 10 },
]
const modelIndex = ref(0)
const eventIndex = ref(0)
const activity = computed(() => readActivity('day13', models[modelIndex.value]))
const events = computed(() => {
  const { confidence, thirdProbability } = activity.value.values
  const probabilities = [confidence, confidence, thirdProbability, 100 - confidence]
  const outcomes = [1, 1, 0, 0]
  return probabilities.map((probability, index) => {
    const target = outcomes[index] * 100
    return { probability, target, distance: Math.abs(probability - target), loss: activity.value.result.chart[index].value }
  })
})
const event = computed(() => events.value[eventIndex.value])
</script>

<template>
  <h3>概率到结果的距离，平方后会怎样？</h3>
  <p>实际发生记 1，未发生记 0。选择一组预测，再点任一事件，比较预测值到实际结果的距离。</p>
  <div class="cx-actions" role="group" aria-label="预测模型">
    <button v-for="(model, index) in models" :key="model.label" :aria-pressed="modelIndex === index" @click="modelIndex = index">{{ model.label }}</button>
  </div>
  <div class="cx-legend"><span>圆点：预测</span><span>菱形：实际结果</span><span>线段：两者的距离</span></div>
  <div v-for="(item, index) in events" :key="index" class="event-row">
    <button :aria-pressed="eventIndex === index" @click="eventIndex = index">查看事件 {{ index + 1 }}</button>
    <div class="event-values">
      <span>预测 {{ item.probability }}% · 实际 {{ item.target / 100 }}</span>
      <div class="probability-track" aria-hidden="true">
        <span class="distance-mark" :style="{ left: Math.min(item.probability, item.target) + '%', width: item.distance + '%' }" />
        <span class="prediction-mark" :style="{ left: item.probability + '%' }" />
        <span class="target-mark" :style="{ left: item.target + '%' }" />
      </div>
    </div>
    <span class="loss-value">损失 {{ item.loss.toFixed(4) }}</span>
  </div>
  <div class="cx-feedback" role="status" data-testid="brier-event">
    事件 {{ eventIndex + 1 }}：预测 {{ (event.probability / 100).toFixed(2) }}，结果 {{ event.target / 100 }}，
    距离 {{ (event.distance / 100).toFixed(2) }}。距离的平方是 {{ event.loss.toFixed(4) }}。
  </div>
  <div class="cx-readout" data-testid="brier-summary">
    <span><small>四项平方损失的平均值（Brier 分数）</small><strong>{{ activity.metrics['Brier 分数'].toFixed(4) }}</strong></span>
    <span><small>分类准确率（以 50% 为阈值）</small><strong>{{ activity.metrics['分类准确率'] }}%</strong></span>
  </div>
</template>

<style scoped>
.event-row { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 8px 14px; align-items: center; border-bottom: 1px solid var(--cx-line); padding: 8px 0; }
.event-values, .loss-value { font-size: 13px; }
.probability-track { position: relative; height: 15px; margin: 2px 6px; }
.probability-track::before { content: ''; position: absolute; inset: 50% 0 auto; border-top: 1px solid var(--cx-line); }
.distance-mark { position: absolute; top: 6px; border-top: 3px solid var(--cx-accent); }
.prediction-mark, .target-mark { position: absolute; top: 3px; width: 9px; height: 9px; }
.prediction-mark { border-radius: 50%; border: 2px solid var(--cx-accent); background: var(--cx-paper); transform: translateX(-50%); }
.target-mark { background: var(--cx-ink); transform: translateX(-50%) rotate(45deg); }
@media (max-width: 430px) {
  .event-row { grid-template-columns: auto minmax(0, 1fr); }
  .loss-value { grid-column: 2; }
}
</style>
