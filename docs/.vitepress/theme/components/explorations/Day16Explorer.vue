<script setup>
import { computed, ref, watch } from 'vue'
import { readActivity } from './activity.mjs'

const decisionMinute = ref(4)
const revisionReceived = ref(8)
const processDelay = ref(0)
const selected = ref(null)
const choices = [{ version: 1, label: '使用初版' }, { version: 2, label: '使用修订版' }, { version: 0, label: '记录为缺失' }]
const activity = computed(() => readActivity('day16', {
  decisionMinute: decisionMinute.value,
  revisionReceived: revisionReceived.value,
  processDelay: processDelay.value,
}))
const rows = computed(() => [
  { name: '初版', published: 2, received: 3, available: activity.value.metrics['初版完成可得时刻'] },
  { name: '修订版', published: 7, received: revisionReceived.value, available: activity.value.metrics['修订完成可得时刻'] },
])
const availableVersion = computed(() => activity.value.metrics['可用版本'] === '无' ? 0 : activity.value.metrics['可用版本'])
const availableValue = computed(() => activity.value.metrics['可用指标值'])
const time = minute => '10:' + String(minute).padStart(2, '0')

watch([decisionMinute, revisionReceived, processDelay], () => { selected.value = null })
</script>

<template>
  <h3>重放预测时，系统当时能读到哪一版？</h3>
  <p>两条版本记录都描述 UTC 10:00 的同一指标。把决策线移到要重放的时刻，再判断系统可用的最新版本。</p>
  <div class="cx-controls">
    <label>决策时刻（UTC）
      <select v-model.number="decisionMinute">
        <option v-for="minute in [1, 4, 9, 12, 14]" :key="minute" :value="minute">{{ time(minute) }}</option>
      </select>
    </label>
    <label>修订版收到时刻（UTC）
      <select v-model.number="revisionReceived">
        <option v-for="minute in [8, 12]" :key="minute" :value="minute">{{ time(minute) }}</option>
      </select>
    </label>
    <label>收到后的处理耗时
      <select v-model.number="processDelay">
        <option :value="0">0 分钟</option><option :value="2">2 分钟</option>
      </select>
    </label>
  </div>
  <figure class="timeline">
    <figcaption class="cx-legend"><span>空心圆：发布</span><span>方块：收到</span><span>菱形：处理完成</span><span>虚线：你选的决策时刻 {{ time(decisionMinute) }}</span></figcaption>
    <div class="cx-timeline-axis" aria-hidden="true"><span>10:00</span><span>10:07</span><span>10:14</span></div>
    <div v-for="row in rows" :key="row.name" class="timeline-row">
      <div class="cx-book-label">
        <strong>{{ row.name }}</strong>
        <span>发布 {{ time(row.published) }} · 收到 {{ time(row.received) }} · 完成 {{ time(row.available) }}</span>
      </div>
      <div class="version-track" aria-hidden="true">
        <span class="decision-line" :style="{ left: (decisionMinute / 14 * 100) + '%' }" />
        <span class="published mark" :style="{ left: (row.published / 14 * 100) + '%' }" />
        <span class="received mark" :style="{ left: (row.received / 14 * 100) + '%' }" />
        <span class="complete mark" :style="{ left: (row.available / 14 * 100) + '%' }" />
      </div>
    </div>
  </figure>
  <div class="cx-actions" role="group" aria-label="选择预测可用版本">
    <button v-for="choice in choices" :key="choice.version" :aria-pressed="selected === choice.version" @click="selected = choice.version">{{ choice.label }}</button>
  </div>
  <div class="cx-feedback" role="status">
    <template v-if="selected === null">只选择处理完成时刻不晚于决策时刻的最新版本。若都来不及完成，记录缺失。</template>
    <template v-else>
      {{ selected === availableVersion ? '判断正确' : '重新核对可得时刻' }}，<template v-if="availableVersion">应使用{{ availableVersion === 1 ? '初版' : '修订版' }} {{ availableValue }}（指标值）。</template><template v-else>尚不可得，应记录为缺失。</template>
    </template>
  </div>
  <p class="cx-small">光是对外发布还不能用于自己的预测。图中约定同刻先完成处理、再作决策。</p>
</template>

<style scoped>
.timeline { margin: 18px 0; }
.timeline-row { border-top: 1px solid var(--cx-line); padding: 8px 0; }
.timeline .cx-timeline-axis { margin: 10px 8px 5px; }
.version-track { position: relative; height: 30px; margin: 2px 8px 0; border-bottom: 1px solid var(--cx-line); }
.version-track .mark { position: absolute; width: 9px; height: 9px; }
.published { top: 3px; background: var(--cx-paper); border: 2px solid var(--cx-ink); border-radius: 50%; transform: translateX(-50%); }
.received { top: 12px; background: var(--cx-blue); transform: translateX(-50%); }
.complete { top: 20px; background: var(--cx-accent); transform: translateX(-50%) rotate(45deg); }
.decision-line { position: absolute; top: 0; bottom: 0; border-left: 2px dashed var(--cx-ink); }
</style>
