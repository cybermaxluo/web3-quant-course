<script setup>
import { shallowRef } from 'vue'
import { readActivity } from './activity.mjs'
import { signed } from './format.mjs'

const costs = [0, 1, 2]
const grid = [0.02, 0.04, 0.06, 0.08, 0.10].map(threshold =>
  costs.map(extraCost => ({
    threshold,
    extraCost,
    frozen: threshold === 0.04 && extraCost === 0,
    metrics: readActivity('day26', { threshold, extraCost }).metrics,
  })),
)
const current = shallowRef(grid[1][0])
const freeze = grid[1][0]
</script>

<template>
  <h3>哪一格的优势能熬过额外成本？</h3>
  <p>每行是事前净优势分数的最低门槛，每列是对入选事件额外扣的成本。点格子核对样本数，留意标有「冻结」的主参数。</p>
  <table class="parameter-grid">
    <caption>扣额外成本后总净收益（教学金额）</caption>
    <thead><tr><th scope="col">阈值</th><th v-for="cost in costs" :key="cost" scope="col">{{ cost }} / 次</th></tr></thead>
    <tbody>
      <tr v-for="row in grid" :key="row[0].threshold">
        <th scope="row">{{ row[0].threshold.toFixed(2) }}</th>
        <td v-for="cell in row" :key="cell.extraCost">
          <button
            :aria-label="`阈值 ${cell.threshold.toFixed(2)}，每次额外成本 ${cell.extraCost}`"
            :aria-describedby="`sensitivity-${cell.threshold}-${cell.extraCost}`"
            :aria-pressed="current === cell"
            :class="{ loss: cell.metrics['扣额外成本后总净收益'] < 0, gain: cell.metrics['扣额外成本后总净收益'] > 0 }"
            @click="current = cell"
          >
            <span :id="`sensitivity-${cell.threshold}-${cell.extraCost}`">
              {{ signed(cell.metrics['扣额外成本后总净收益']) }}<span class="cx-sr"> 教学金额{{ cell.frozen ? '，冻结主参数' : '' }}</span>
            </span>
            <small v-if="cell.frozen" aria-hidden="true">冻结</small>
          </button>
        </td>
      </tr>
    </tbody>
  </table>
  <div class="cx-readout">
    <div data-testid="parameter-detail" role="status">
      <small>选中阈值 {{ current.threshold.toFixed(2) }} · 每次再扣 {{ current.extraCost }} · {{ current.metrics['当前纳入事件数'] }} 个事件</small>
      <strong>{{ signed(current.metrics['扣额外成本后总净收益']) }} 教学金额</strong>
    </div>
    <div data-testid="parameter-main">
      <small>冻结阈值 0.04 · {{ freeze.metrics['当前纳入事件数'] }} 个事件</small>
      <strong>{{ signed(freeze.metrics['冻结主参数总净收益']) }} 教学金额</strong>
    </div>
  </div>
  <p class="cx-feedback">试试从 0.08 降到 0.06。多纳入的事件事后净收益为 −8，漂亮的格子可能来自少数事件。修改规则后，安排未来样本重新验证。</p>
</template>

<style scoped>
.parameter-grid {
  display: table;
  width: 100%;
  max-width: 100%;
  table-layout: fixed;
  border-collapse: separate;
  border-spacing: 3px;
  margin: 12px 0 18px;
}
.parameter-grid caption { padding-bottom: 8px; text-align: left; font-size: 13px; }
.parameter-grid :is(th, td) { border: 0; background: transparent; text-align: center; padding: 0; font-size: 13px; }
.parameter-grid tr { border: 0; background: transparent; }
.parameter-grid tbody tr:nth-child(2n) { background: transparent; }
.parameter-grid th:first-child { width: 22%; }
.parameter-grid button {
  display: grid;
  place-content: center;
  width: 100%;
  min-height: 48px;
  padding: 2px;
  font-size: 14px;
}
.parameter-grid button.loss { color: var(--cx-red); }
.parameter-grid button.gain { color: var(--cx-accent); }
.parameter-grid button[aria-pressed=true] { border: 2px solid var(--cx-accent); }
.parameter-grid small { display: block; line-height: 1.15; font-size: 11px; }
</style>
