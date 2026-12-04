<script setup>
import { computed, ref } from 'vue'
import { readActivity } from './activity.mjs'

const scenarios = [
  {
    label: '同一事件组合',
    input: { sameContract: 1 },
    first: '同一事件发生时支付',
    second: '同一事件未发生时支付',
    payouts: [[1, 0], [0, 1]],
  },
  {
    label: '跨规则组合',
    input: { sameContract: 0, secondPrice: 47, feeEach: 0, settlementCost: 0 },
    first: '甲：周五前宣布时支付',
    second: '乙：周日未能公开使用时支付',
    payouts: [[0, 0], [0, 1], [1, 0], [1, 1]],
  },
]
const scenarioIndex = ref(0)
const stateIndex = ref(null)
const scenario = computed(() => scenarios[scenarioIndex.value])
const activity = computed(() => readActivity('day15', scenario.value.input))
const cost = computed(() => activity.value.metrics['组合总成本'])
const selectedState = computed(() => activity.value.result.chart[stateIndex.value])
const legs = computed(() => scenario.value.payouts[stateIndex.value])
const money = value => value.toFixed(2) + ' 元'

function selectScenario(index) {
  scenarioIndex.value = index
  stateIndex.value = null
}
</script>

<template>
  <h3>两份合约一起买，哪条结算路径会亏？</h3>
  <p>每组各买一份：YES 在满足第一条规则时支付 1 元，NO 在第二条规则对应的事件未发生时支付 1 元。</p>
  <div class="cx-actions" role="group" aria-label="组合规则">
    <button v-for="(item, index) in scenarios" :key="item.label" :aria-pressed="scenarioIndex === index" @click="selectScenario(index)">{{ item.label }}</button>
  </div>
  <div class="cx-flow">
    <div class="cx-flow-origin">
      <strong>每组总成本 {{ money(cost) }}</strong>
      <div class="cx-small">
        YES {{ activity.values.firstPrice }} 分 + NO {{ activity.values.secondPrice }} 分 + 每腿购买费 {{ activity.values.feeEach }} 分 × 2 + 每组结算费 {{ activity.values.settlementCost }} 分
      </div>
    </div>
    <div class="cx-flow-branch" :class="{ selected: legs?.[0] === 1 }" data-testid="settlement-yes">
      <b>第一腿 YES</b><span>{{ scenario.first }}</span>
      <strong v-if="legs">{{ money(legs[0]) }}</strong>
    </div>
    <div class="cx-flow-branch" :class="{ selected: legs?.[1] === 1 }" data-testid="settlement-no">
      <b>第二腿 NO</b><span>{{ scenario.second }}</span>
      <strong v-if="legs">{{ money(legs[1]) }}</strong>
    </div>
  </div>
  <p v-if="scenarioIndex === 1" class="cx-small">甲与乙的时间条件不同。想象项目周六才宣布，到周日已公开可用。这属于哪一种状态？</p>
  <div class="cx-actions" role="group" aria-label="结算状态">
    <button
      v-for="(state, index) in activity.result.chart"
      :key="state.label"
      :aria-pressed="stateIndex === index"
      @click="stateIndex = index"
    >{{ state.label.replace('（元/组）', '') }}</button>
  </div>
  <div class="cx-feedback" role="status">
    <div v-if="selectedState" data-testid="settlement-total">
      总支付 <b>{{ money(legs[0] + legs[1]) }}/组</b>，
      扣除总成本后净额 <b>{{ money(selectedState.value) }}/组</b>。
      <template v-if="legs[0] + legs[1] === 0">这条路径上两腿都不支付。</template>
      <template v-else-if="scenarioIndex === 0">两种结果中总有一腿支付 1 元。</template>
      <template v-else>切换其他状态，核对支付是否也一样。</template>
    </div>
    <template v-else>选一个结算状态，分别核对两腿的支付，再扣掉总成本。</template>
  </div>
  <p class="cx-small">金额假定两腿按教学报价完整成交，结算只有 0 或 1 元。真实执行还要核对深度、费用和异常条款。</p>
</template>
