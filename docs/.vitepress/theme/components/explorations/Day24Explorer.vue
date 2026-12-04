<script setup>
import { computed, ref } from 'vue'
import { readActivity } from './activity.mjs'
import { number } from './format.mjs'

const materials = [
  { id: 'B', label: '新闻转述 B' },
  { id: 'C', label: 'AI 摘要 C' },
  { id: 'D', label: '媒体转载 D' },
]
const tracked = ref([])
const activity = computed(() => readActivity('day24', { copies: 1 + tracked.value.length }))
function trace(id) {
  tracked.value = tracked.value.includes(id) ? tracked.value.filter(item => item !== id) : [...tracked.value, id]
}
</script>

<template>
  <h3>几篇材料，究竟有几个来源？</h3>
  <p>点击一篇转述，沿着引用找到原公告。此处的似然比表示证据在事件发生与未发生两种条件下出现的相对可能性，教学设为 3 倍，先验设为 40%。</p>
  <div class="source-tree" data-testid="source-tree">
    <div class="source-root"><strong>原公告 A</strong><span>10:00 发布 · 计划审议</span></div>
    <div class="source-branches">
      <div v-for="article in materials" :key="article.id" class="source-branch" :class="{ traced: tracked.includes(article.id) }">
        <span class="source-link" aria-hidden="true" />
        <button :aria-pressed="tracked.includes(article.id)" @click="trace(article.id)">{{ article.label }}</button>
        <small>{{ tracked.includes(article.id) ? '回到原公告 A' : '来源待追溯' }}</small>
      </div>
    </div>
    <div class="source-count" aria-live="polite">{{ activity.values.copies }} 篇材料 → {{ activity.metrics['独立原始来源数量'] }} 个原始来源</div>
  </div>
  <div class="cx-readout" data-testid="source-update" role="status">
    <div><small>按原始来源只更新一次</small><strong>{{ number(activity.metrics['一次证据更新后概率']) }}%</strong></div>
    <div><small>错误地按篇数重复更新</small><strong>{{ number(activity.metrics['错误重复更新后概率']) }}%</strong></div>
  </div>
  <p class="cx-feedback">这里用给定似然比演示去重。假设材料发布后立即收到并处理完成，公开时间等于首次可得时间。正文的预测截点是 10:15，10:20 发布的转述 B 已超出截点，原公告也只支持「计划审议」。</p>
</template>

<style scoped>
.source-tree { margin: 16px 0; text-align: center; font-size: 13px; }
.source-root {
  display: grid;
  gap: 4px;
  padding: 10px;
  border: 1px solid var(--cx-line);
  border-radius: 8px;
  background: var(--cx-soft);
}
.source-branches { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.source-branch { display: grid; grid-template-rows: auto 1fr auto; gap: 4px; }
.source-branch button { padding-inline: 6px; }
.source-link { border-left: 2px dashed var(--cx-line); margin: 0 auto; height: 16px; width: 0; }
.traced .source-link { border-left: 2px solid var(--cx-accent); }
.source-count { margin-top: 10px; font-weight: 650; }
</style>
