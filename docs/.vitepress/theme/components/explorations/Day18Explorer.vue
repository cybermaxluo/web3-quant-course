<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { executionPath } from './research-path.mjs'

const requested = ref(100)
const limit = ref(62)
const step = ref(0)
const totals = ref(null)
const execution = computed(() => executionPath(requested.value, limit.value, step.value))
const visibleRows = computed(() => execution.value.buyComplete
  ? execution.value.rows
  : execution.value.rows.filter(row => row.side === '买入'))
const finished = computed(() => execution.value.profit !== null)
const money = cents => (cents / 100).toFixed(2) + ' 元'

watch([requested, limit], () => { step.value = 0 })

async function advance() {
  step.value++
  if (finished.value) {
    await nextTick()
    totals.value?.focus()
  }
}
</script>

<template>
  <h3>买入吃卖盘，卖出要重新看买盘</h3>
  <p>先逐档处理买单，未成交余量立即取消。再立即卖出实际拿到的份数，观察来回的现金流。</p>
  <div class="cx-controls">
    <label>请求买入数量
      <select v-model.number="requested">
        <option :value="20">20 份</option><option :value="100">100 份</option>
      </select>
    </label>
    <label>买入限价
      <select v-model.number="limit">
        <option :value="59">0.59 元/份</option><option :value="62">0.62 元/份</option><option :value="65">0.65 元/份</option>
      </select>
    </label>
  </div>
  <div class="cx-legend"><span><i class="cx-swatch" />本单成交</span><span>浅色为该档余量，整条长度代表该档原深度</span></div>
  <div v-for="(row, index) in visibleRows" :key="row.price" class="cx-book-row" :class="{ current: step === index + 1 }" :data-testid="`execution-row-${index}`">
    <div class="cx-book-label">
      <strong>{{ row.side === '买入' ? '卖盘：买入' : '买盘：卖出' }} · {{ money(row.price) }}/份</strong>
      <span>原有 {{ row.depth }} 份</span>
    </div>
    <div class="cx-depth" :style="{ width: (row.depth / 60 * 100) + '%' }" aria-hidden="true">
      <span :style="{ width: (index < step ? row.quantity / row.depth * 100 : 0) + '%' }" />
    </div>
    <div class="cx-small">
      <template v-if="index >= step">等待处理</template>
      <template v-else-if="row.reason === 'complete'">已买齐，无需继续买入</template>
      <template v-else-if="row.reason === 'limit'">超过限价，本档未成交</template>
      <template v-else>本档成交 {{ row.quantity }} 份 · 该档剩 {{ row.depth - row.quantity }} 份</template>
    </div>
  </div>
  <div class="cx-actions">
    <button class="cx-primary" :disabled="finished" @click="advance">处理下一档</button>
    <span class="cx-small">{{ finished ? '已结束' : execution.buyComplete ? '正在处理卖出' : '正在处理买入' }}</span>
  </div>
  <div ref="totals" class="cx-readout" tabindex="-1" aria-live="polite" data-testid="execution-total">
    <span>
      <small>买入 {{ execution.bought }} 份 · {{ execution.buyComplete ? '取消' : '待处理' }} {{ execution.remaining }} 份</small>
      <strong>{{ money(execution.spentCents) }}</strong>
      <small>{{ typeof execution.average === 'number' ? '均价 ' + execution.average.toFixed(5) + ' 元/份' : '均价未定义' }}</small>
    </span>
    <span><small>卖出 {{ execution.sold }} 份 · 累计收入</small><strong>{{ money(execution.proceedsCents) }}</strong></span>
    <span v-if="finished"><small>往返毛损益</small><strong>{{ execution.profit.toFixed(2) }} 元</strong></span>
  </div>
  <p class="cx-small">每次更换数量或限价会开始一个独立静态情景。模拟固定盘口，无费用、网络延迟或排队；实际成交仍取决于订单到达时的库存。</p>
</template>
