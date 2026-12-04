<script setup>
import { ref, computed, watch } from 'vue'
import { trainingSet } from '../../activities/explorations.mjs'
const fitTime = ref(6), gap = ref(0), labelB = ref(8)
const chosen = ref([]), checked = ref(false)
const result = computed(() => trainingSet({ fitTime: fitTime.value, gap: gap.value, labelB: labelB.value }))
const expected = computed(() => result.value.selected.map(row => row.id))
const extra = computed(() => chosen.value.filter(id => !expected.value.includes(id)))
const missing = computed(() => expected.value.filter(id => !chosen.value.includes(id)))
const correct = computed(() => extra.value.length === 0 && missing.value.length === 0)
watch([fitTime, gap, labelB], () => { chosen.value = []; checked.value = false })
watch(chosen, () => { checked.value = false })
const position = value => `${value / 12 * 100}%`
function explanation(row) {
  if (row.reason === 'future') return '预测尚未发生，不能拿来训练。'
  if (row.reason === 'label') return `标签要到第 ${row.available} 天才可得，拟合前仍未知。`
  if (row.reason === 'gap') return `结果虽已知，但预测落在前置间隔内（第 ${fitTime.value - gap.value} 天之后）。`
  return '预测在过去，标签已知，也满足前置间隔，可以训练。'
}
</script>

<template>
  <p class="cx-kicker">时间只向前 / 亲自点名</p>
  <h3>站在今天，哪些答案已经知道了？</h3>
  <p>模型在第 {{ fitTime }} 天开始前拟合。圆点是预测时刻，菱形是结果首次可得时刻；竖虚线是现在。勾选你认为能用于训练的事件，再检查名单。</p>
  <div class="cx-controls">
    <label>拟合发生在第几天开始前<select v-model.number="fitTime"><option :value="6">第 6 天</option><option :value="10">第 10 天</option></select></label>
    <label>前置间隔<select v-model.number="gap"><option :value="0">0 天</option><option :value="2">2 天</option></select></label>
    <label>B 的标签首次可得<select v-model.number="labelB"><option :value="8">第 8 天</option><option :value="4">第 4 天</option><option :value="6">第 6 天（边界）</option></select></label>
  </div>
  <div class="cx-legend"><span>● 预测</span><span>◆ 结果可得</span><span>┆ 拟合时点</span><span v-if="gap">浅红区：前置间隔</span></div>
  <div class="cx-timeline-axis" aria-hidden="true"><span>第 0 天</span><span>第 6 天</span><span>第 12 天</span></div>
  <div v-for="row in result.rows" :key="row.id" class="cx-event" :data-testid="`timeline-${row.id}`">
    <label><input v-model="chosen" type="checkbox" :value="row.id" :aria-label="`选择事件 ${row.id}`"><strong>事件 {{ row.id }}</strong><span>预测 {{ row.predicted }} 天 → 结果 {{ row.available }} 天</span></label>
    <div class="cx-track" aria-hidden="true">
      <span v-if="gap" class="window" :style="{ left: position(fitTime - gap), width: position(gap) }" />
      <span class="interval" :style="{ left: position(row.predicted), width: position(row.available - row.predicted) }" />
      <span class="prediction" :style="{ left: position(row.predicted) }" /><span class="label" :style="{ left: position(row.available) }" /><span class="fit" :style="{ left: position(fitTime) }" />
    </div>
    <p v-if="checked" :class="row.eligible ? 'cx-positive' : 'cx-negative'"><strong>{{ row.eligible ? '可用' : '排除' }}：</strong>{{ explanation(row) }}</p>
  </div>
  <div class="cx-actions"><button class="cx-primary" @click="checked = true">检查训练名单</button><span class="cx-small">你选了 {{ chosen.length }} 个事件</span></div>
  <div class="cx-feedback" role="status">
    <template v-if="!checked">要同时过三关：预测已经发生；标签在拟合前已知；预测时刻不晚于“拟合日 − 间隔”。改动条件后需要重新选择。</template>
    <template v-else-if="correct">名单正确：{{ expected.join('、') || '无' }}。沿时间轴向未来移动时，每条记录都要重新核对。</template>
    <template v-else><strong>再核对一次。</strong><span v-if="extra.length">不该选：{{ extra.join('、') }}。</span><span v-if="missing.length">漏选：{{ missing.join('、') }}。</span>逐行查看原因后修改名单。</template>
  </div>
  <p class="cx-small">“第 6 天开始前”不包含第 6 天才得到的标签。这六个字母代表不同事件；若同一事件有多条记录，为评估全新事件还需按事件组隔离。</p>
</template>
