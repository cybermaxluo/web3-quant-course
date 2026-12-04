<script setup>
import { ref, onMounted } from 'vue'
import OrderBookExplorer from './explorations/OrderBookExplorer.vue'
import ExpectationExplorer from './explorations/ExpectationExplorer.vue'
import BayesExplorer from './explorations/BayesExplorer.vue'
import TimelineExplorer from './explorations/TimelineExplorer.vue'

defineProps({ day: { type: String, required: true } })
const lessonModules = import.meta.glob('./explorations/Day*Explorer.vue', { eager: true, import: 'default' })
const components = {
  ...Object.fromEntries(Object.entries(lessonModules).map(([path, component]) => [`day${path.match(/Day(\d{2})Explorer/)[1]}`, component])),
  day03: OrderBookExplorer, day08: ExpectationExplorer, day09: BayesExplorer, day17: TimelineExplorer,
}
const ready = ref(false)
const revision = ref(0)
onMounted(() => { ready.value = true })
</script>

<template>
  <section class="concept-explorer" :aria-labelledby="`${day}-explore-title`">
    <div class="cx-header"><span :id="`${day}-explore-title`">图解探索 · {{ day.slice(3) }} / 30</span><button :disabled="!ready" @click="revision++">重置图解</button></div>
    <p v-if="!ready" role="status">正在准备图解，请稍候。</p>
    <fieldset class="cx-body" :disabled="!ready">
      <legend class="cx-sr">本课图解交互</legend>
      <component :is="components[day]" :key="`${day}-${revision}`" />
    </fieldset>
    <p class="cx-footer">完成图解后，在下方自由实验中改变更多参数，核对你的判断。</p>
  </section>
</template>
