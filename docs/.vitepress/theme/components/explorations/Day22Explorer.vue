<script setup>
import { computed, nextTick, ref } from 'vue'
import { readActivity } from './activity.mjs'
import { number } from './format.mjs'

const records = [
  { id: 'E1', bucket: 'pairs', fact: '已结算，保留预测时的同刻基线，证据按时公开。', detail: '模型 0.70 · 市场 0.60 · 结果 1' },
  { id: 'E2', bucket: 'pairs', fact: '已结算，保留预测时的同刻基线，证据按时公开。', detail: '模型 0.40 · 市场 0.50 · 结果 0' },
  { id: 'E3', bucket: 'pairs', fact: '已结算，保留预测时的同刻基线，证据按时公开。', detail: '模型 0.60 · 市场 0.55 · 结果 1' },
  { id: 'E4', bucket: 'pairs', fact: '已结算，保留预测时的同刻基线，证据按时公开。', detail: '模型 0.30 · 市场 0.35 · 结果 0' },
  { id: 'E5', bucket: 'pending', fact: '有同刻基线，结果尚未结算。', detail: '结果字段为空' },
  { id: 'E6', bucket: 'missing', fact: '已结算，只找到了预测截点之后的市场价格。', detail: '截点市场基线为空' },
  { id: 'E7', bucket: 'invalid', fact: '已结算，有同刻基线，但预测使用了截点之后才公开的证据。', detail: '额外的未来信息教学样例' },
]
const buckets = [
  { key: 'pairs', label: '有效配对', why: '已结算，两份预测同刻，证据在截点前已公开。' },
  { key: 'pending', label: '待结算', why: '结果尚未结算，待结算记录的结果留空。' },
  { key: 'missing', label: '缺同刻基线', why: '较晚的市场价格无法充当预测当时的比较基线。' },
  { key: 'invalid', label: '未来信息无效', why: '结算已完成，但迟到的证据让这条预测失去评分资格。' },
]
const counts = ref({ pairs: 0, pending: 0, missing: 0, invalid: 0 })
const progress = ref(0)
const current = computed(() => records[progress.value])
const activity = computed(() => readActivity('day22', counts.value).metrics)
const feedback = ref('')
const recordHeading = ref(null)

async function fileRecord(bucket) {
  const destination = buckets.find(item => item.key === current.value.bucket)
  if (bucket.key !== destination.key) {
    feedback.value = `这条暂未入账。${destination.why}`
    return
  }
  feedback.value = `${current.value.id} 已归入「${bucket.label}」。${bucket.why}`
  counts.value[bucket.key]++
  progress.value++
  await nextTick()
  recordHeading.value?.focus()
}
</script>

<template>
  <h3>这条预测该进入哪一本账？</h3>
  <p>七条记录等待分类。给每条登记选一个去向，下方先统计已归档的部分；全部归档后才是整批结果。主要评分只比较有结算、有同刻基线、且未用未来信息的记录。</p>
  <div class="log-card">
    <h4 ref="recordHeading" tabindex="-1">{{ current ? `当前记录 ${current.id}` : '七条记录均已归档' }}</h4>
    <p v-if="current">{{ current.fact }} <small>{{ current.detail }}</small></p>
    <span class="cx-small" data-testid="log-progress">已归档 {{ progress }} / {{ records.length }} 条</span>
  </div>
  <div class="log-buckets" aria-label="入账去向">
    <div v-for="bucket in buckets" :key="bucket.key" class="log-bucket">
      <button :disabled="!current" @click="fileRecord(bucket)">{{ bucket.label }}</button>
      <span aria-live="polite">{{ counts[bucket.key] }} 条</span>
    </div>
  </div>
  <div class="cx-readout" data-testid="log-totals">
    <div><small>已归档记录覆盖率</small><strong>{{ progress ? `${counts.pairs} / ${activity['总登记数']} = ${number(activity['全部登记覆盖率'])}%` : '尚无已归档记录' }}</strong></div>
    <div><small>已归档且已结算的可评分率</small><strong>{{ activity['已结算数'] ? `${counts.pairs} / ${activity['已结算数']} = ${number(activity['已结算可评分率'])}%` : '尚无已归档的结算事件' }}</strong></div>
    <div><small>模型 Brier</small><strong>{{ counts.pairs ? activity['模型 Brier'].toFixed(5) : '尚无有效配对' }}</strong></div>
  </div>
  <div class="cx-feedback" data-testid="log-feedback" role="status">{{ feedback || '选择当前记录的去向，再核对分母变化。' }}</div>
</template>

<style scoped>
.log-card {
  padding: 12px 14px;
  border: 1px solid var(--cx-line);
  border-left: 3px solid var(--cx-accent);
  border-radius: 8px;
}
.log-card h4 { margin: 0; }
.log-card small { display: block; }
.log-buckets {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 105px), 1fr));
  gap: 8px;
  margin: 14px 0;
}
.log-bucket {
  display: grid;
  grid-template-rows: 1fr auto;
  gap: 4px;
  text-align: center;
  font-size: 13px;
}
.log-bucket button { width: 100%; padding-inline: 8px; }
</style>
