<script setup>
import { computed, ref } from 'vue'
import { readActivity } from './activity.mjs'
import { number } from './format.mjs'

const same = ref(false)
const contracts = [
  { name: '项目 A 获批', independent: '各自原因 A' },
  { name: '项目 B 获批', independent: '各自原因 B' },
  { name: '项目 C 获批', independent: '各自原因 C' },
]
const { metrics, values } = readActivity('day23')
const tail = computed(() => metrics[same.value ? '同结果情景：全部失败' : '独立情景：全部失败'])
</script>

<template>
  <h3>三份合约会不会一起失败？</h3>
  <p>考察三个不同项目是否获批，每份合约支付 {{ values.stake }} 教学金额，每个事件成功概率都假设为 {{ values.probability }}%。分别假设审批结果彼此独立，或由同一政策完全决定，观察全部失败的概率。</p>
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
  <p class="cx-feedback">{{ same ? '假设同一政策决定三个项目一起获批或一起失败，全部失败概率为 40%。' : '假设三个项目审批互相独立，全部失败概率为 40% × 40% × 40%。' }} 这是两种教学假设；共享一个原因并不必然意味着结果完全一致，真实依赖程度需要另行调查。</p>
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
