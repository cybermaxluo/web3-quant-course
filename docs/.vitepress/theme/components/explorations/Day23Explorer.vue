<script setup>
import { computed, ref } from 'vue'
import { readActivity } from './activity.mjs'
import { number } from './format.mjs'

const same = ref(false)
const contracts = [
  { name: 'A · 获批', independent: '各自原因 A' },
  { name: 'B · 开工', independent: '各自原因 B' },
  { name: 'C · 交付', independent: '各自原因 C' },
]
const { metrics, values } = readActivity('day23')
const tail = computed(() => metrics[same.value ? '同结果情景：全部失败' : '独立情景：全部失败'])
</script>

<template>
  <h3>三份合约会不会一起失败？</h3>
  <p>每份支付 {{ values.stake }} 教学金额，每个事件成功概率都假设为 {{ values.probability }}%。把三条独立路径改为共享一个原因，观察最坏结果出现的概率。</p>
  <div class="cx-actions">
    <button :aria-pressed="!same" @click="same = false">独立情景</button>
    <button :aria-pressed="same" @click="same = true">同结果情景</button>
  </div>
  <div class="risk-network" data-testid="risk-network">
    <div v-if="same" class="risk-root">共同原因：审批政策</div>
    <div v-for="contract in contracts" :key="contract.name" class="risk-path">
      <div v-if="!same" class="risk-root">{{ contract.independent }}</div>
      <span class="risk-link" aria-hidden="true" />
      <div class="risk-node">{{ contract.name }}</div>
    </div>
  </div>
  <div class="cx-readout" data-testid="risk-tail" role="status">
    <div><small>{{ same ? '同结果情景' : '独立情景' }} · 全部失败</small><strong>{{ number(tail, 3) }}%</strong></div>
  </div>
  <div class="cx-proportion risk-proportion" aria-hidden="true"><span :style="{ width: `${tail}%` }" /></div>
  <div class="cx-readout" data-testid="risk-amounts">
    <div><small>总期望净收益</small><strong>{{ number(metrics['总期望净收益']) }} 教学金额</strong></div>
    <div><small>全部失败时损失</small><strong>{{ number(metrics['全部失败时合约损失']) }} 教学金额</strong></div>
  </div>
  <p class="cx-feedback">{{ same ? '假设三者结果完全一致，一起失败的概率就是共同结果失败的 40%。' : '假设三者独立，三者都失败的概率为 40% × 40% × 40%。' }} 两种情景用于检验假设，真实事件还需调查依赖程度。</p>
</template>

<style scoped>
.risk-network {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0 7px;
  margin: 16px 0;
  text-align: center;
  font-size: 13px;
}
.risk-network > .risk-root { grid-column: 1 / -1; }
.risk-root, .risk-node {
  padding: 7px 4px;
  border: 1px solid var(--cx-line);
  border-radius: 7px;
}
.risk-root { background: var(--cx-soft); }
.risk-link {
  height: 18px;
  display: block;
  border-left: 2px solid var(--cx-accent);
  width: 0;
  margin-inline: auto;
}
.risk-proportion { height: 14px; margin-bottom: 16px; background: var(--cx-soft); }
.concept-explorer .risk-proportion > span { background: var(--cx-red); }
</style>
