<script setup>
import { computed, ref } from 'vue'
import { readActivity } from './activity.mjs'
import { number, signed } from './format.mjs'

const { values } = readActivity('day06')
const paid = ref(0)
const price = ref(values.currentPrice)
const prices = [84, 85, values.currentPrice]
const priceBounds = [82, 92]
const x = amount => 47 + (amount - priceBounds[0]) / 10 * 376
const y = amount => 152 - amount / 125 * 129

const snapshots = computed(() => priceBounds.map(currentPrice => readActivity('day06', { currentPrice, paidFunding: paid.value }).metrics))
const current = computed(() => readActivity('day06', { currentPrice: price.value, paidFunding: paid.value }).metrics)
const equity = computed(() => current.value['当前假设权益'])
const requirement = computed(() => current.value['当前维持要求'])
const buffer = computed(() => current.value['距教学维持线的余额'])
const trigger = computed(() => current.value['教学触发价格'])
</script>

<template>
  <h3>已付资金费会减少多少缓冲？</h3>
  <p>多头 10 枚，开仓价 100 U/枚，初始保证金 {{ values.margin }} U。缓冲是权益减去维持要求的余额。试着计入已付资金费，再选一个接近触发点的标记价格。</p>

  <div class="cx-controls" role="group" aria-label="资金费口径">
    <button type="button" :aria-pressed="paid === 0" @click="paid = 0">未计入资金费</button>
    <button type="button" :aria-pressed="paid === values.paidFunding" @click="paid = values.paidFunding">计入已付 {{ values.paidFunding }} U</button>
  </div>
  <div class="cx-actions" role="group" aria-label="教学标记价格">
    <button v-for="option in prices" :key="option" type="button" :aria-pressed="price === option" @click="price = option">{{ option }} U/枚</button>
  </div>

  <figure class="margin-figure">
    <svg viewBox="0 0 452 188" class="cx-chart" role="img" aria-labelledby="margin-chart-title margin-chart-desc">
      <title id="margin-chart-title">权益与维持要求随标记价格变化</title>
      <desc id="margin-chart-desc">纵轴单位 U，横轴单位 U/枚。实线为权益，虚线为维持要求。{{ price }} U/枚时，权益 {{ number(equity) }} U，维持要求 {{ number(requirement) }} U，缓冲 {{ signed(buffer) }} U。</desc>
      <path class="margin-axis" d="M 47 20 V 152 H 423" />
      <path class="margin-equity" :d="`M ${x(priceBounds[0])} ${y(snapshots[0]['当前假设权益'])} L ${x(priceBounds[1])} ${y(snapshots[1]['当前假设权益'])}`" />
      <path class="margin-limit" :d="`M ${x(priceBounds[0])} ${y(snapshots[0]['当前维持要求'])} L ${x(priceBounds[1])} ${y(snapshots[1]['当前维持要求'])}`" />
      <line class="margin-guide" :x1="x(price)" :x2="x(price)" :y1="y(Math.max(equity, requirement))" y2="152" />
      <line class="margin-gap" :class="{ 'below-line': buffer < 0 }" :x1="x(price)" :x2="x(price)" :y1="y(equity)" :y2="y(requirement)" />
      <circle class="margin-mark" :cx="x(price)" :cy="y(equity)" r="5" />
      <circle class="margin-maintenance-mark" :cx="x(price)" :cy="y(requirement)" r="5" />
      <text x="45" y="27" text-anchor="end">125</text>
      <text x="45" y="155" text-anchor="end">0</text>
      <text :x="x(priceBounds[0])" y="173" text-anchor="middle">{{ priceBounds[0] }}</text>
      <text :x="x(priceBounds[1])" y="173" text-anchor="middle">{{ priceBounds[1] }}</text>
    </svg>
    <figcaption class="cx-legend">
      <span><i class="equity-key" aria-hidden="true"></i>实线权益 {{ number(equity) }} U</span>
      <span><i class="limit-key" aria-hidden="true"></i>虚线维持要求 {{ number(requirement) }} U</span>
      <span>横轴为标记价格（U/枚）</span>
    </figcaption>
  </figure>

  <div class="cx-readout" aria-live="polite">
    <div><small>{{ price }} U/枚时的缓冲</small><strong data-testid="margin-buffer">{{ signed(buffer) }} U</strong></div>
    <div><small>权益等于维持要求时的教学触发价</small><strong data-testid="margin-trigger">{{ number(trigger, 4) }} U/枚</strong></div>
  </div>

  <p class="cx-feedback" role="status">
    <template v-if="buffer < 0">已越过教学维持线。权益比维持要求少 {{ number(-buffer) }} U。</template>
    <template v-else-if="buffer === 0">刚好触及教学维持线。</template>
    <template v-else>仍高于教学维持线，剩余缓冲 {{ number(buffer) }} U。</template>
    图中只比较假设快照，不模拟平台清算或触线后继续持有。
  </p>
</template>

<style scoped>
.margin-figure { margin: 12px 0 18px; }
.margin-figure .cx-chart { margin: 0; }
.margin-axis { fill: none; stroke: var(--cx-line); stroke-width: 2; }
.margin-equity, .margin-limit { fill: none; stroke-width: 3; }
.margin-equity { stroke: var(--cx-accent); }
.margin-limit { stroke: var(--cx-blue); stroke-dasharray: 5 4; }
.margin-guide { stroke: var(--cx-line); stroke-width: 2; stroke-dasharray: 3 3; }
.margin-gap { stroke: var(--cx-ink); stroke-width: 2; }
.margin-gap.below-line { stroke: var(--cx-red); }
.margin-mark { fill: var(--cx-accent); }
.margin-maintenance-mark { fill: var(--cx-paper); stroke: var(--cx-blue); stroke-width: 2; }
.equity-key, .limit-key { display: inline-block; width: 14px; vertical-align: middle; margin-right: 4px; }
.equity-key { border-top: 2px solid var(--cx-accent); }
.limit-key { border-top: 2px dashed var(--cx-blue); }
</style>
