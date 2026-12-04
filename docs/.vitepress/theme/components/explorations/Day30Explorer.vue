<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { readActivity } from './activity.mjs'
import { number, signed } from './format.mjs'

const steps = ['日志资格', '配对评分', '执行与成本', '结算与交接']
const progress = ref(0)
const probability = ref(60)
const quantity = ref(100)
const outcome = ref(0)
const headings = {}
const activity = computed(() => readActivity('day30', {
  probability: probability.value,
  quantity: quantity.value,
  outcome: outcome.value,
}))
const metrics = computed(() => activity.value.metrics)
const modelDifference = computed(() => metrics.value['模型减市场配对差'])
watch([probability, quantity, outcome], () => { progress.value = 0 })

async function advance() {
  progress.value++
  await nextTick()
  headings[progress.value]?.focus()
}
</script>

<template>
  <h3>把这份研究交给下一位复核人</h3>
  <p>固定日志沿用冻结规则。另选一笔独立决策的假设输入，再核对从登记、评分到结算的证据链。更换条件后，图解会从日志资格重新核对。</p>
  <div class="cx-controls">
    <label>预测概率<select v-model.number="probability">
      <option :value="50">50%</option><option :value="60">60%</option><option :value="70">70%</option>
    </select></label>
    <label>成交条件<select v-model.number="quantity">
      <option :value="100">按 0.55 成交 100 份</option><option :value="0">可见深度不足，未成交</option>
    </select></label>
    <label>结算结果设定<select v-model.number="outcome">
      <option :value="0">该事件最终失败</option><option :value="1">该事件最终成功</option>
    </select></label>
  </div>
  <div class="handoff-chain" aria-label="核对进度">
    <div v-for="(step, index) in steps" :key="step" :class="{ checked: index < progress }"><strong>{{ step }}</strong><small>{{ index < progress ? '已核对' : '待核对' }}</small></div>
  </div>
  <div class="handoff-ledger">
    <section v-if="progress >= 1">
      <h4 :ref="el => headings[1] = el" tabindex="-1">日志资格</h4>
      <div data-testid="handoff-coverage">
        <p>12 条登记中有 4 条待结算。余下 8 条里，1 条缺同刻基线，1 条使用未来信息。</p>
        <p>全部登记有效比例 <strong>6 / 12 = {{ number(metrics['全部登记可评分率']) }}%</strong> · 已结算有效比例 <strong>6 / 8 = {{ number(metrics['已结算有效比例']) }}%</strong></p>
      </div>
    </section>
    <section v-if="progress >= 2">
      <h4 :ref="el => headings[2] = el" tabindex="-1">配对评分</h4>
      <p data-testid="handoff-score">模型 Brier {{ metrics['模型 Brier'].toFixed(5) }} · 市场 Brier {{ metrics['同刻市场 Brier'].toFixed(5) }}。六条完整记录的模型减市场配对差 <strong>+{{ modelDifference.toFixed(5) }}</strong>。</p>
    </section>
    <section v-if="progress >= 3">
      <h4 :ref="el => headings[3] = el" tabindex="-1">执行与成本</h4>
      <p data-testid="handoff-expected">
        <template v-if="quantity">期望净收益 <strong>{{ signed(metrics['单笔期望净收益']) }} 教学金额</strong>。模拟成交 {{ quantity }} 份，买价 {{ activity.values.price.toFixed(2) }}、费用 {{ activity.values.fee.toFixed(2) }}，均为教学金额/份。</template>
        <template v-else>无模拟成交，单笔成交收益没有评价对象。</template>
      </p>
    </section>
    <section v-if="progress >= 4">
      <h4 :ref="el => headings[4] = el" tabindex="-1">结算与交接</h4>
      <p data-testid="handoff-realized">
        <template v-if="quantity">已实现模拟净收益 <strong>{{ signed(metrics['单笔已实现模拟净收益']) }} 教学金额</strong>。按设定结果 {{ outcome }} 结算。</template>
        <template v-else>无模拟成交，未建立头寸，也无该笔已实现模拟收益。</template>
      </p>
      <p class="cx-feedback">本批六条评分的模型误差略高，样本不足以判断长期差异。一笔模拟决策的收益也无法验证概率估计。</p>
    </section>
  </div>
  <div class="cx-actions">
    <button class="cx-primary" :disabled="progress === steps.length" @click="advance">核对下一步</button>
    <span class="cx-small">已核对 {{ progress }} / {{ steps.length }} 步</span>
  </div>
</template>

<style scoped>
.handoff-chain {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 105px), 1fr));
  gap: 6px;
  margin-bottom: 14px;
}
.handoff-chain > div {
  display: grid;
  gap: 4px;
  padding: 7px 8px;
  border: 1px dashed var(--cx-line);
  border-radius: 8px;
  font-size: 13px;
  text-align: center;
}
.handoff-chain > .checked { border-style: solid; border-color: var(--cx-accent); background: var(--cx-soft); }
.handoff-ledger section { padding: 9px 12px; border-left: 2px solid var(--cx-accent); border-bottom: 1px solid var(--cx-line); }
.handoff-ledger h4, .handoff-ledger p { margin: 0; }
.handoff-ledger p + p { margin-top: 6px; }
</style>
