<script setup>
import { computed, ref } from 'vue'
import { readActivity } from './activity.mjs'

const sizes = [0, 1, 5, 20, 100]
const trials = ref(1)
const corrected = ref(false)
const activity = computed(() => readActivity('day20', { trials: trials.value }))
const risks = computed(() => sizes.map(size => {
  const { metrics } = readActivity('day20', { trials: size })
  return { size, uncorrected: metrics['未校正家族误报率'], corrected: metrics['校正后家族误报率'] }
}))
const risk = computed(() => activity.value.metrics[corrected.value ? '校正后家族误报率' : '未校正家族误报率'])
const threshold = computed(() => corrected.value ? activity.value.metrics['校正后单次阈值'] : activity.value.values.alpha)
const percent = number => number.toFixed(3) + '%'
</script>

<template>
  <h3>只挑最容易过关的一次，会碰上多大的误报风险？</h3>
  <p>假设所有候选都没有真实改善，检验相互独立，每次的实际误报率等于阈值。只报告最有利的检验结果时，只要有一个候选通过，就会挑到误报。</p>
  <div class="cx-actions" role="group" aria-label="同一家族中的检验次数">
    <button v-for="size in sizes" :key="size" :aria-pressed="trials === size" @click="trials = size">{{ size }} 次</button>
  </div>
  <div class="cx-actions" role="group" aria-label="如何使用 5% 的误报水平">
    <button :aria-pressed="!corrected" @click="corrected = false">每次都用 5%</button>
    <button :aria-pressed="corrected" @click="corrected = true">使用 Bonferroni 校正</button>
  </div>
  <div class="risk-card" data-testid="family-risk" aria-live="polite">
    <strong>{{ trials ? '单次阈值 ' + threshold.toFixed(4) + '%' : '阈值不适用' }}</strong>
    <div class="risk-proportion" aria-hidden="true"><span :style="{ width: risk + '%' }" /></div>
    <div class="risk-key">
      <span>至少一次误报 <b>{{ percent(risk) }}</b></span>
      <span>零次误报 <b>{{ percent(100 - risk) }}</b></span>
    </div>
  </div>
  <figure class="risk-comparison">
    <figcaption class="cx-small">同一口径下，比较各家族的「至少一次误报」概率</figcaption>
    <div v-for="row in risks" :key="row.size" class="risk-row" :class="{ current: row.size === trials }">
      <span>{{ row.size }} 次</span>
      <div class="risk-track" aria-hidden="true"><span :style="{ width: (corrected ? row.corrected : row.uncorrected) + '%' }" /></div>
      <strong>{{ percent(corrected ? row.corrected : row.uncorrected) }}</strong>
    </div>
  </figure>
  <p class="cx-feedback" role="status">
    <template v-if="!trials">家族没有进行检验，至少一次误报的概率为零。</template>
    <template v-else-if="corrected">将家族目标上限 5% 分给 {{ trials }} 次检验。各检验有效时，Bonferroni 的家族上限无需独立性，图中的具体概率仍使用独立假设。</template>
    <template v-else>每次阈值都为 5%。家族内机会越多，至少有一个候选偶然过关的概率越高。</template>
  </p>
  <p class="cx-small">图上的概率描述一组检验是否出现误报。单个入选结果是否是误报，还取决于真实改善的比例、检验能力和选择规则。</p>
</template>

<style scoped>
.risk-card { border: 1px solid var(--cx-line); border-radius: 10px; padding: 12px; }
.risk-proportion { height: 24px; margin: 8px 0; background: var(--cx-soft); border: 1px solid var(--cx-line); border-radius: 4px; overflow: hidden; }
.risk-proportion span, .risk-track span { display: block; height: 100%; background: var(--cx-accent); }
.risk-key { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 12px; font-size: 14px; }
.risk-key span:first-child { color: var(--cx-accent); }
.risk-comparison { margin: 18px 0; }
.risk-row { display: grid; grid-template-columns: 48px minmax(0,1fr) 62px; align-items: center; gap: 8px; margin: 4px 0; padding: 2px 5px; font-size: 13px; }
.risk-row strong { text-align: right; }
.risk-row.current { outline: 1px solid var(--cx-accent); border-radius: 4px; }
.risk-track { height: 8px; background: var(--cx-soft); }
</style>
