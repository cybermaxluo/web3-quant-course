<script setup>
import { computed, nextTick, ref } from 'vue'
import { readActivity } from './activity.mjs'

const forecasts = [0.6, 0.3, 0.7, 0.4]
const outcomes = [1, 0, 0, 1]
const frozen = ref(false)
const observed = ref(0)
const nextButton = ref(null)
const finalReview = ref(null)
const activity = computed(() => readActivity('day21', { observed: observed.value }))
const chart = computed(() => activity.value.result.chart)
const metrics = computed(() => activity.value.metrics)

function formatDifference(value) {
  const prefix = value > 0 ? '+' : value < 0 ? '−' : ''
  return prefix + Math.abs(value).toFixed(4)
}

async function freeze() {
  frozen.value = true
  await nextTick()
  nextButton.value?.focus()
}

async function reveal() {
  observed.value++
  if (observed.value === forecasts.length) {
    await nextTick()
    finalReview.value?.focus()
  }
}
</script>

<template>
  <h3>什么时候才能给这轮研究打分？</h3>
  <p>四条预测已登记。先冻结「看完四条才复盘」，再按结算顺序揭晓。Brier 是概率预测的平均平方误差，数值越低越好。</p>
  <div class="cx-actions">
    <button :disabled="frozen" @click="freeze">{{ frozen ? '四条复盘规则已冻结' : '冻结四条复盘规则' }}</button>
    <button ref="nextButton" class="cx-primary" :disabled="!frozen || observed === forecasts.length" @click="reveal">揭晓下一条</button>
  </div>
  <div class="review-track" aria-label="四条已登记预测">
    <div v-for="(forecast, index) in forecasts" :key="index" :data-testid="`review-event-${index + 1}`" class="review-card" :class="{ revealed: index < observed }">
      <strong>事件 {{ index + 1 }}</strong>
      <span>模型 {{ forecast.toFixed(2) }} · 市场 0.50</span>
      <template v-if="index < observed">
        <span>结算结果 {{ outcomes[index] }}（{{ outcomes[index] ? '成功' : '失败' }}）</span>
        <span>单条配对差 {{ formatDifference(chart[index].value) }}</span>
      </template>
      <span v-else>未揭晓</span>
    </div>
  </div>
  <div class="cx-readout">
    <div data-testid="review-current" role="status">
      <small>已观察 {{ observed }} 条 · 当前模型减市场</small>
      <strong>{{ observed ? formatDifference(metrics['当前配对差']) : '尚无结果' }}</strong>
    </div>
    <div ref="finalReview" tabindex="-1" data-testid="review-final" role="status">
      <small>冻结规则的主要结果</small>
      <strong>{{ observed === forecasts.length ? formatDifference(metrics['冻结四条的最终配对差']) : '等待四条结算' }}</strong>
    </div>
  </div>
  <p v-if="observed === forecasts.length" class="cx-feedback">四条平均配对差转正，这批模型误差更高。保留每条记录和事前约定的复盘点，换规则要另起版本。</p>
  <p v-else-if="observed === 2" class="cx-feedback">前两条的模型误差更低。冻结的复盘点还有两条，继续按顺序登记。</p>
</template>

<style scoped>
.review-track {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 128px), 1fr));
  gap: 9px;
  margin: 16px 0;
}
.review-card {
  display: grid;
  align-content: start;
  gap: 4px;
  padding: 10px 12px;
  border: 1px dashed var(--cx-line);
  border-radius: 8px;
  font-size: 13px;
}
.review-card.revealed {
  border-style: solid;
  border-color: var(--cx-accent);
  background: var(--cx-soft);
}
</style>
