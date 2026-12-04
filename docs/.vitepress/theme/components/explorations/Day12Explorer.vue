<script setup>
import { computed, nextTick, ref } from 'vue'
import { readActivity } from './activity.mjs'

const trainingPoints = [[1, 2], [2, 3], [3, 5]]
const holdoutX = 4
const samples = [{ id: 'A', actual: 4 }, { id: 'B', actual: 7 }]
const frozen = ref(false)
const revealed = ref(null)
const revealButton = ref(null)
const prediction = readActivity('day12', { holdoutX }).metrics
const fittedBeforeStart = readActivity('day12', { holdoutX: 0 }).metrics['回归预测']
const fittedAtStart = readActivity('day12', { holdoutX: 1 }).metrics['回归预测']
const fittedAtBoundary = readActivity('day12', { holdoutX: 3 }).metrics['回归预测']
const fitY = prediction['回归预测']
const baselineY = prediction['均值基线预测']
const errors = computed(() => revealed.value
  ? readActivity('day12', { holdoutX, actual: revealed.value.actual }).result.chart
  : [])
const x = value => 36 + value * 70
const y = value => 186 - value * 23

async function freeze() {
  frozen.value = true
  await nextTick()
  revealButton.value?.focus()
}
</script>

<template>
  <h3>训练拟合得好，下一条记录也会赢吗？</h3>
  <p>训练点固定。把只用训练数据算出的两种预测冻结，再分别揭晓两种可能的保留结果。</p>
  <svg class="scatter" viewBox="0 0 360 226" role="img" aria-label="训练点为 (1,2)、(2,3)、(3,5)。均值为水平虚线，回归为斜线。x 小于 1 或大于 3 都属于外推，背景阴影标记这两侧。">
    <rect :x="x(0)" y="14" width="70" height="172" fill="var(--cx-soft)" />
    <rect :x="x(3)" y="14" width="70" height="172" fill="var(--cx-soft)" />
    <line v-for="tick in [2, 4, 6]" :key="tick" x1="36" x2="324" :y1="y(tick)" :y2="y(tick)" stroke="var(--cx-line)" />
    <path d="M 36 14 V 186 H 324" fill="none" stroke="var(--cx-ink)" />
    <line :x1="x(0)" :x2="x(4)" :y1="y(baselineY)" :y2="y(baselineY)" stroke="var(--cx-blue)" stroke-dasharray="6 4" stroke-width="2" />
    <line :x1="x(1)" :x2="x(3)" :y1="y(fittedAtStart)" :y2="y(fittedAtBoundary)" stroke="var(--cx-accent)" stroke-width="2" />
    <line :x1="x(0)" :x2="x(1)" :y1="y(fittedBeforeStart)" :y2="y(fittedAtStart)" stroke="var(--cx-accent)" stroke-dasharray="4 3" stroke-width="2" />
    <line :x1="x(3)" :x2="x(4)" :y1="y(fittedAtBoundary)" :y2="y(fitY)" stroke="var(--cx-accent)" stroke-dasharray="4 3" stroke-width="2" />
    <circle v-for="[input, actual] in trainingPoints" :key="input" :cx="x(input)" :cy="y(actual)" r="4" fill="var(--cx-ink)" />
    <g v-if="frozen">
      <line :x1="x(4)" :x2="x(4)" :y1="y(0)" :y2="y(7.4)" stroke="var(--cx-line)" stroke-dasharray="2 3" />
      <circle :cx="x(4)" :cy="y(fitY)" r="5" fill="var(--cx-paper)" stroke="var(--cx-accent)" stroke-width="2" />
      <circle :cx="x(4)" :cy="y(baselineY)" r="5" fill="var(--cx-paper)" stroke="var(--cx-blue)" stroke-width="2" />
    </g>
    <g v-if="revealed" :transform="`translate(${x(4)},${y(revealed.actual)})`">
      <path d="M0 -6 L6 0 L0 6 L-6 0 Z" fill="var(--cx-ink)" />
    </g>
    <text x="17" y="19">y</text>
    <text v-for="tick in [2, 4, 6]" :key="tick" x="26" :y="y(tick) + 5" text-anchor="end">{{ tick }}</text>
    <text x="333" y="189">x</text>
    <text v-for="input in [0, 1, 2, 3, 4]" :key="input" :x="x(input)" y="204" text-anchor="middle">{{ input }}</text>
    <text x="280" y="220" text-anchor="middle">外推区</text>
    <text x="71" y="220" text-anchor="middle">外推区</text>
  </svg>
  <div class="cx-legend">
    <span>实心圆：训练点</span><span>斜线：回归预测</span><span>水平虚线：均值基线</span>
    <span v-if="revealed">实心菱形：揭晓目标</span>
  </div>
  <div class="cx-actions">
    <button class="cx-primary" :disabled="frozen" @click="freeze">{{ frozen ? '预测已冻结' : '冻结两种预测' }}</button>
    <button ref="revealButton" :disabled="!frozen" :aria-pressed="revealed?.id === 'A'" @click="revealed = samples[0]">揭晓保留记录 A</button>
    <button :disabled="!frozen" :aria-pressed="revealed?.id === 'B'" @click="revealed = samples[1]">揭晓保留记录 B</button>
  </div>
  <div v-if="frozen" class="cx-readout" data-testid="frozen-prediction">
    <span><small>x = 4 的回归预测</small><strong>{{ fitY.toFixed(4) }}</strong></span>
    <span><small>x = 4 的均值基线</small><strong>{{ baselineY.toFixed(4) }}</strong></span>
  </div>
  <div class="cx-feedback" role="status">
    <div v-if="revealed" data-testid="holdout-result">
      <strong>记录 {{ revealed.id }} 的实际目标为 {{ revealed.actual }}</strong>
      <div v-for="entry in errors" :key="entry.label" class="error-row">
        {{ entry.label }} {{ entry.value.toFixed(4) }}
        <div class="error-track" aria-hidden="true"><span :style="{ width: (entry.value / 14 * 100) + '%' }" /></div>
      </div>
      {{ errors[0].value < errors[1].value ? '回归预测误差更小' : '均值基线误差更小' }}。两种预测仍是冻结时的数值。
    </div>
    <template v-else>{{ frozen ? '输入 x = 4 超出了训练范围。揭晓一个实际目标，再比较平方误差。' : '先冻结预测，保留样本的目标还没有揭晓。' }}</template>
  </div>
  <p class="cx-small">两个结果是分别比较的教学情景。单条保留记录的误差不足以稳定排序模型。</p>
</template>

<style scoped>
.scatter { display: block; width: 100%; max-width: 540px; margin: 14px auto 6px; }
.scatter text { fill: var(--cx-ink); font-size: 16px; font-family: inherit; }
.error-row { margin: 9px 0; }
.error-track { height: 7px; background: var(--cx-line); border-radius: 4px; overflow: hidden; }
.error-track span { display: block; height: 100%; background: var(--cx-accent); }
.error-row + .error-row .error-track span { background: var(--cx-blue); }
</style>
