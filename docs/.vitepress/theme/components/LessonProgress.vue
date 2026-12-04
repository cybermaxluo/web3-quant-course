<script setup>
import { computed } from 'vue'
import { useSavedState } from '../useSavedState'
const props = defineProps({ day: { type: String, required: true } })
const { state, ready, canSave } = useSavedState(() => 'wq:v1:progress', saved => Object.fromEntries(Object.entries(saved).filter(([key, value]) => /^day(0[1-9]|[12]\d|30)$/.test(key) && value === true)))
const done = computed(() => state.value[props.day] === true)
const toggle = () => { if (done.value) delete state.value[props.day]; else state.value[props.day] = true }
</script>
<template>
  <aside class="lesson-progress">
    <div><strong>{{ done ? '已完成本课' : '把今天的发现留在学习日志里' }}</strong><p>完成手算、实验和订正后，再标记进度。记录保存在本浏览器。</p></div>
    <button class="course-button" :disabled="!ready" :aria-pressed="done" @click="toggle">{{ done ? '取消完成标记' : '标记本课已完成' }}</button>
    <p v-if="!canSave" class="storage-note">浏览器未允许保存；刷新后不会保留完成标记。</p>
  </aside>
</template>
