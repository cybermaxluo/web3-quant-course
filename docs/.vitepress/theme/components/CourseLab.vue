<script setup>
import { computed } from 'vue'
import { activities } from '../activities/index.mjs'
import { sanitizeValues } from '../state.mjs'
import { useSavedState } from '../useSavedState'
const props = defineProps({ day: { type: String, required: true } })
const activity = computed(() => activities[props.day])
const { state: values, ready, canSave, reset } = useSavedState(
  () => `wq:v1:lab:${props.day}`, saved => sanitizeValues(activity.value.controls, saved)
)
const result = computed(() => activity.value.evaluate(values.value))
const chart = computed(() => result.value.chart || [])
const extent = computed(() => {
  const all = chart.value.map(point => point.value)
  return { min: Math.min(0, ...all), max: Math.max(0, ...all) }
})
const x = value => 240 + (value - extent.value.min) / (extent.value.max - extent.value.min || 1) * 260
const format = (value, digits = 2) => {
  if (typeof value !== 'number') return value
  const displayValue = Number(value.toFixed(digits)) === 0 ? 0 : value
  return new Intl.NumberFormat('zh-CN', { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(displayValue)
}
</script>

<template>
  <section class="course-lab" :aria-labelledby="`${day}-lab-title`">
    <div class="lab-heading"><span class="eyebrow">动手观察 · 教学模拟</span><button class="text-button" :disabled="!ready" @click="reset">重置实验</button></div>
    <h3 :id="`${day}-lab-title`">{{ activity.title }}</h3>
    <p class="lab-question"><strong>先猜一猜：</strong>{{ activity.question }}</p>
    <p class="lab-help">先记录预测，再一次只调一个参数，比较读数变化。点击滑块后可用方向键微调；“重置实验”恢复本课默认情景。看不懂名称时，先读下方讲解，再回来操作。</p>
    <p v-if="!ready" role="status">正在准备实验，请稍候。</p>
    <div class="lab-controls">
      <div v-for="control in activity.controls" :key="control.key" class="lab-control">
        <label :for="`${day}-${control.key}`">{{ control.label }} <output :for="`${day}-${control.key}`">{{ values[control.key] }} {{ control.unit }}</output></label>
        <input :id="`${day}-${control.key}`" v-model.number="values[control.key]" :disabled="!ready" type="range" :min="control.min" :max="control.max" :step="control.step" :aria-valuetext="`${values[control.key]} ${control.unit || ''}`">
        <div class="range-ends" aria-hidden="true"><span>{{ control.min }} {{ control.unit }}</span><span>{{ control.max }} {{ control.unit }}</span></div>
      </div>
    </div>
    <div class="lab-metrics" aria-live="polite" aria-atomic="true">
      <div v-for="metric in result.metrics" :key="metric.label" class="lab-metric"><span>{{ metric.label }}</span><strong>{{ format(metric.value, metric.digits ?? 2) }}<small v-if="metric.unit"> {{ metric.unit }}</small></strong></div>
    </div>
    <div v-if="chart.length" class="lab-chart">
      <svg viewBox="0 0 640 260" role="img" :aria-label="chart.map(p => `${p.label}：${format(p.value)}`).join('；')" :style="{maxHeight: `${Math.max(170, chart.length * 36)}px`}">
        <line :x1="x(0)" :x2="x(0)" y1="12" y2="236" stroke="currentColor" opacity="0.35" />
        <g v-for="(point, i) in chart" :key="i" :transform="`translate(0,${16 + i * (218 / chart.length)})`">
          <text x="228" y="15" text-anchor="end">{{ point.label }}</text>
          <rect :x="Math.min(x(0), x(point.value))" y="0" :width="Math.max(1, Math.abs(x(point.value) - x(0)))" :height="Math.min(24, 180/chart.length)" rx="3" :fill="point.value < 0 ? 'var(--course-negative)' : 'var(--vp-c-brand-1)'" />
          <text x="516" y="15">{{ format(point.value) }}</text>
        </g>
      </svg>
      <details><summary>查看图表数值</summary><ul><li v-for="(point,i) in chart" :key="i">{{ point.label }}：{{ format(point.value) }}</li></ul></details>
    </div>
    <p class="lab-explanation">{{ result.explanation }}</p>
    <p class="lab-takeaway"><strong>带走一个判断：</strong>{{ activity.takeaway }}</p>
    <p v-if="!canSave" class="storage-note">浏览器未允许保存，当前实验仍可使用；刷新后会恢复默认值。</p>
  </section>
</template>
