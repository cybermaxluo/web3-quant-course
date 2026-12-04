<script setup>
import { computed } from 'vue'
import { activities } from '../activities/index.mjs'
import { sanitizeAnswers } from '../state.mjs'
import { useSavedState } from '../useSavedState'
const props = defineProps({ day: { type: String, required: true } })
const quiz = computed(() => activities[props.day].quiz)
const { state: answers, ready, canSave, reset } = useSavedState(() => `wq:v1:quiz:${props.day}`, saved => sanitizeAnswers(quiz.value, saved))
const count = computed(() => Object.keys(answers.value).length)
const correct = computed(() => quiz.value.filter((q,i) => answers.value[i] === q.answer).length)
</script>
<template>
  <section class="lesson-quiz" :aria-label="`${day} 即时反馈测验`">
    <div class="quiz-heading"><p>已答 {{ count }}/3 · 当前答对 {{ correct }}/3</p><button class="text-button" :disabled="!ready" @click="reset">重新作答</button></div>
    <p v-if="!ready" role="status">正在准备答题，请稍候。</p>
    <fieldset v-for="(q, index) in quiz" :key="`${day}-${index}`" :disabled="!ready">
      <legend>{{ index + 1 }}. {{ q.question }}</legend>
      <label v-for="(option, i) in q.options" :key="i" class="quiz-option" :class="{selected: answers[index] === i}">
        <input v-model="answers[index]" type="radio" :name="`${day}-q${index}`" :value="i"><span>{{ option }}</span>
      </label>
      <div v-if="answers[index] !== undefined" class="quiz-feedback" role="status">
        <strong>{{ answers[index] === q.answer ? '回答正确' : '再想一想' }}</strong>
        <p>{{ q.explanation }}</p>
      </div>
    </fieldset>
    <p v-if="!canSave" class="storage-note">答题记录仅在当前页面有效，浏览器未允许保存。</p>
  </section>
</template>
