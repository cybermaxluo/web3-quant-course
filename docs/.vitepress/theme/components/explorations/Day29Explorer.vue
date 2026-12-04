<script setup>
import { computed, ref } from 'vue'
import { readActivity } from './activity.mjs'
import { number } from './format.mjs'

const records = [
  { id: 'L1', fact: '字段通过本次检查' },
  { id: 'L2', fact: '证据公开时间 10:20 晚于预测截点 10:15' },
  { id: 'L3', fact: '预测概率 1.20 超出 0–1' },
  { id: 'L4', fact: '待结算记录填入了结果 0' },
  { id: 'L5', fact: '缺少同刻市场参考概率' },
]
const flagged = ref(['L2', 'L3', 'L4'])
const correction = ref(0)
const metrics = computed(() => {
  const falseAlerts = Number(flagged.value.includes('L1'))
  return readActivity('day29', {
    detected: flagged.value.length - falseAlerts,
    falseAlerts,
    correction: correction.value,
  }).metrics
})

function toggle(id) {
  flagged.value = flagged.value.includes(id) ? flagged.value.filter(item => item !== id) : [...flagged.value, id]
}

const timing = computed(() => {
  const saving = metrics.value['相对人工节约时间']
  return saving > 0 ? `少用 ${saving} 分钟` : saving < 0 ? `多用 ${Math.abs(saving)} 分钟` : '耗时相同'
})
</script>

<template>
  <h3>检查器更快，交付的任务也一样完整吗？</h3>
  <p>这是一批已人工标注的教学日志。默认工具提示 L2、L3、L4。切换各行的提示，核对它在误报、漏报和耗时上的变化。</p>
  <div class="checker-records">
    <button
      v-for="record in records" :key="record.id"
      :aria-label="`切换 ${record.id} 的工具提示`"
      :aria-describedby="`checker-fact-${record.id}`"
      :aria-pressed="flagged.includes(record.id)"
      @click="toggle(record.id)"
    >
      <strong>{{ record.id }}</strong><span :id="`checker-fact-${record.id}`">{{ record.fact }}</span><small>{{ flagged.includes(record.id) ? '有提示' : '无提示' }}</small>
    </button>
  </div>
  <div class="cx-readout" data-testid="checker-quality" role="status">
    <div><small>提示里有多少为真</small><strong>{{ flagged.length ? `精确率 ${number(metrics['提示精确率'])}%` : '精确率未定义' }}</strong></div>
    <div><small>漏掉 {{ metrics['遗漏错误数'] }} 条错误</small><strong>召回率 {{ number(metrics['错误召回率']) }}%</strong></div>
  </div>
  <div class="cx-controls">
    <label>额外纠错时间<select v-model.number="correction">
      <option :value="0">0 分钟</option><option :value="2">2 分钟</option><option :value="4">4 分钟</option>
    </select></label>
  </div>
  <div class="checker-time" aria-label="人工与工具任务耗时对比">
    <div class="checker-bar"><span aria-hidden="true" class="checker-manual" /><strong>人工完整任务 8 分钟</strong></div>
    <div class="checker-bar">
      <div class="checker-stages" aria-hidden="true">
        <span class="checker-prep" /><span class="checker-review" /><span class="checker-correct" :style="{ width: `${correction / 9 * 100}%` }" />
      </div>
      <strong>准备并运行 3 分钟 · 复核 2 分钟 · 纠错 {{ correction }} 分钟</strong>
    </div>
  </div>
  <div class="cx-readout" data-testid="checker-time" role="status">
    <div><small>含人工复核与纠错</small><strong>工具合计 {{ metrics['工具任务总耗时'] }} 分钟</strong></div>
    <div><small>相对人工基准</small><strong>{{ timing }}</strong></div>
  </div>
  <p class="cx-feedback">{{ metrics['遗漏错误数'] ? '仍有错误漏检，工具和人工未交付同等完整的检查。' : '已覆盖四条已知错误，再核对误报与纠错成本。' }} 用时均为教学假设。</p>
</template>

<style scoped>
.checker-records { display: grid; gap: 5px; margin: 14px 0; }
.checker-records button {
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr) max-content;
  gap: 5px 8px;
  align-items: center;
  padding-inline: 8px;
  text-align: left;
}
.checker-time { display: grid; gap: 10px; margin: 12px 0; font-size: 13px; }
.checker-bar { display: grid; gap: 4px; }
.checker-manual, .checker-stages { height: 10px; border-radius: 4px; }
.checker-manual { width: 88.888%; background: var(--cx-line); }
.checker-stages { display: flex; overflow: hidden; background: var(--cx-soft); }
.checker-prep { width: 33.333%; background: var(--cx-accent); }
.checker-review { width: 22.222%; background: var(--cx-blue); }
.checker-correct { background: var(--cx-red); }
</style>
