<script setup>
import { computed, ref } from 'vue'
import { readActivity } from './activity.mjs'
import { number, signed } from './format.mjs'
import { portfolioOutcomes } from './foundations-visuals.mjs'

const { values } = readActivity('day10')
const opposite = ref(true)
const showStress = ref(false)
const correlation = computed(() => opposite.value ? -1 : 1)
const model = computed(() => readActivity('day10', { correlation: correlation.value }).metrics)
const outcomes = computed(() => portfolioOutcomes(correlation.value))
const otherAsset = computed(() => opposite.value ? 'B' : 'C')
const labels = ['A 下跌', 'A 上涨']
const stressText = computed(() => `${signed(model.value['共同下跌情景收益率'])}%`)
</script>

<template>
  <h3>给资产 A 换一个搭档</h3>
  <p>资产 A 占 {{ values.weight }}%，搭档占 {{ 100 - values.weight }}%。正文有四个等概率情景，重复的情景合并后只有下图两种结果，各占 50%。</p>

  <div class="cx-actions" role="group" aria-label="选择资产 A 的搭档">
    <button type="button" :aria-pressed="opposite" @click="opposite = true">保留反向资产 B</button>
    <button type="button" :aria-pressed="!opposite" @click="opposite = false">换成同向资产 C</button>
  </div>

  <figure class="outcome-figure">
    <div class="outcome-grid">
      <section v-for="(outcome, index) in outcomes" :key="index" class="outcome-panel">
        <header>{{ labels[index] }} <small>概率 50%</small></header>
        <div
          v-for="row in [
            { title: '资产 A', amount: outcome.a },
            { title: `资产 ${otherAsset}`, amount: outcome.other },
            { title: '组合', amount: outcome.portfolio, id: index === 0 ? 'portfolio-down' : 'portfolio-up' },
          ]"
          :key="row.title"
          class="outcome-row"
        >
          <div class="outcome-label"><span>{{ row.title }}</span><strong :data-testid="row.id">{{ signed(row.amount) }}%</strong></div>
          <div class="outcome-axis" aria-hidden="true">
            <span v-if="row.amount !== 0" :class="{ loss: row.amount < 0 }"></span>
            <i v-else></i>
          </div>
        </div>
      </section>
    </div>
    <figcaption class="cx-small">居中竖线为 0%，向左是下跌，向右是上涨。各行使用同一尺度。</figcaption>
  </figure>

  <div class="cx-readout" aria-live="polite">
    <div><small>两资产相关系数</small><strong>{{ signed(correlation) }}</strong></div>
    <div><small>组合收益率标准差</small><strong data-testid="portfolio-sigma">{{ number(model['组合收益率标准差'], 3) }}%</strong></div>
  </div>

  <p class="cx-feedback" role="status">
    {{ opposite ? 'A 与 B 每次方向相反，各占一半后，两种结果都为 0%。' : 'A 与 C 每次同涨同跌，各占一半后，组合波动仍等于单独持有 A。' }}
  </p>
  <div class="cx-actions">
    <button type="button" :aria-expanded="showStress" aria-controls="portfolio-stress" @click="showStress = !showStress">{{ showStress ? '收起压力情景' : '查看共同下跌压力情景' }}</button>
  </div>
  <p v-show="showStress" id="portfolio-stress" class="stress-summary" data-testid="portfolio-stress">
    压力情景中，两资产都跌 {{ number(-model['共同下跌情景收益率']) }}%，组合 {{ stressText }}。这一额外假设未赋予概率，未纳入上图标准差。
  </p>
</template>

<style scoped>
.outcome-figure { margin: 16px 0; }
.outcome-grid { display: grid; gap: 10px; grid-template-columns: repeat(2, minmax(0, 1fr)); }
.outcome-panel { padding: 10px; border: 1px solid var(--cx-line); border-radius: 10px; }
.outcome-panel header, .outcome-label { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0 8px; }
.outcome-panel header { border-bottom: 1px solid var(--cx-line); padding-bottom: 6px; font-weight: 650; }
.outcome-panel header small { font-size: 12px; font-weight: 400; }
.outcome-row { margin-top: 9px; }
.outcome-label { font-size: 13px; }
.outcome-axis { position: relative; height: 12px; margin-top: 3px; background: var(--cx-soft); border-radius: 4px; }
.outcome-axis::after { content: ''; position: absolute; inset: 0 auto 0 50%; width: 1px; background: var(--cx-ink); }
.outcome-axis span { position: absolute; inset: 2px 0 2px 50%; border-radius: 3px; background: var(--cx-accent); }
.outcome-axis span.loss { inset: 2px 50% 2px 0; background: var(--cx-red); }
.outcome-axis i { position: absolute; inset: 3px auto auto calc(50% - 3px); width: 7px; height: 7px; border-radius: 50%; background: var(--cx-ink); }
.outcome-figure figcaption { margin-top: 8px; }
.stress-summary { padding: 10px 12px; border: 1px dashed var(--cx-blue); border-radius: 8px; }
</style>
