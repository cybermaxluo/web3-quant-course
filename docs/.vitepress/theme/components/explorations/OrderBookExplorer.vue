<script setup>
import { ref, computed, watch } from 'vue'
import { fillOrderBook } from '../../activities/explorations.mjs'
import { number } from './format.mjs'
const quantity = ref(400), limit = ref(0.53), step = ref(0)
const book = computed(() => fillOrderBook({ quantity: quantity.value, limit: limit.value, firstDepth: 100 }))
const current = computed(() => book.value.rows[step.value - 1])
const filled = computed(() => step.value ? quantity.value - current.value.remaining : 0)
const spent = computed(() => current.value?.cumulativeCost ?? 0)
watch([quantity, limit], () => { step.value = 0 })
const reason = row => ({ limit: '超过你的最高接受价格，跳过这档。', complete: '需求已经满足，无需再买。', empty: '这一档没有可用数量。', fill: `本档拿走 ${row.taken} 份，支出 ${number(row.cost)} U。` })[row.reason]
</script>

<template>
  <p class="cx-kicker">逐档成交 / 跟着订单走</p>
  <h3>最便宜的一档卖完后，会怎样？</h3>
  <p>卖盘是一排有库存的摊位。你要立即买入，就从最低卖价开始拿货。先猜一猜：买 400 份，能全部按 0.50 U 成交吗？</p>
  <div class="cx-controls">
    <label>希望买入数量<select v-model.number="quantity"><option :value="50">50 份</option><option :value="400">400 份</option><option :value="700">700 份</option></select></label>
    <label>最高接受价格<select v-model.number="limit"><option :value="0.49">0.49 U/份</option><option :value="0.5">0.50 U/份</option><option :value="0.51">0.51 U/份</option><option :value="0.53">0.53 U/份</option></select></label>
  </div>
  <div class="cx-legend"><span><i class="cx-swatch" />已拿走</span><span>浅色部分：该档剩余库存；条长表示原有数量</span></div>
  <div v-for="(row, index) in book.rows" :key="row.price" class="cx-book-row" :class="{ current: step === index + 1 }">
    <div class="cx-book-label"><strong>{{ row.price.toFixed(2) }} U / 份</strong><span>原有 {{ row.available }} 份</span></div>
    <div class="cx-depth" :style="{ width: `${row.available / 300 * 100}%` }" aria-hidden="true"><span :style="{ width: `${index < step ? row.taken / row.available * 100 : 0}%` }" /></div>
    <div class="cx-small" :data-testid="`book-depth-${index}`">已拿 {{ index < step ? row.taken : 0 }} 份，剩余 {{ row.available - (index < step ? row.taken : 0) }} 份</div>
    <div class="cx-small">{{ index < step ? reason(row) : '等待处理' }}</div>
  </div>
  <div class="cx-actions"><button class="cx-primary" :disabled="step === 3" @click="step++">处理下一档</button><button :disabled="step === 0" @click="step = 0">重新走一遍</button><span class="cx-small">已查看 {{ step }} / 3 档</span></div>
  <div class="cx-readout" data-testid="book-total" aria-live="polite">
    <span><small>累计支出</small><strong>{{ number(spent) }} U</strong></span>
    <span><small>已成交 {{ filled }} 份 · 尚未成交 {{ quantity - filled }} 份</small><strong>{{ filled ? number(spent / filled, 6) + ' U/份' : '均价未定义' }}</strong></span>
  </div>
  <div class="cx-feedback" role="status">
    <template v-if="step === 0">点击“处理下一档”，观察份数和支出怎样累积。改变数量或限价后，会重新开始这一笔订单。</template>
    <template v-else-if="step < 3">{{ reason(current) }} 仍需 {{ quantity - filled }} 份。累计支出只计入已处理的档位。</template>
    <template v-else-if="book.remaining">还有 {{ book.remaining }} 份未成交。{{ limit < 0.53 ? '限价挡住了更贵的报价。' : '已展示的库存已经用尽；剩余成交价格未知。' }}未成交的份数没有持仓，也没有“零成本买入”。</template>
    <template v-else>买齐了。均价 = 累计支出 {{ number(spent) }} ÷ 已成交 {{ filled }} = {{ number(spent / filled, 6) }} U/份。各档数量不同，不能直接平均三个价格。</template>
  </div>
  <p class="cx-small">再试一次：买 400 份，把限价改为 0.51。预测哪一档会被跳过，然后逐档验证。这里冻结订单簿，不计手续费、撤单和排队。</p>
</template>
