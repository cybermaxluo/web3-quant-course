<script setup>
import { computed, ref } from 'vue'
import { bayesEvidence } from '../../activities/explorations.mjs'
import { number } from './format.mjs'
const prior = ref(1), filtered = ref(false), guess = ref(null), source = ref('one')
const counts = computed(() => bayesEvidence({ prior: prior.value, sensitivity: 90, falsePositive: 5, evidenceCount: 1 }))
const second = computed(() => bayesEvidence({ prior: prior.value, sensitivity: 90, falsePositive: 5, evidenceCount: source.value === 'independent' ? 2 : 1 }))
function changePrior(value) { prior.value = value; guess.value = null; source.value = 'one' }
</script>

<template>
  <p class="cx-kicker">换一个分母 / 从人群到告警</p>
  <h3>检测器能抓住 90% 的异常，告警就有 90% 可信吗？</h3>
  <p>10,000 个样本，异常只占 {{ prior }}%。异常时有 90% 会告警，正常时有 5% 也会误报。先选你认为的“告警后异常概率”。</p>
  <div class="cx-actions"><button :aria-pressed="guess === 90" @click="guess = 90">90%</button><button :aria-pressed="guess === 'posterior'" @click="guess = 'posterior'">{{ number(counts.posterior * 100) }}%</button></div>
  <div class="cx-feedback" role="status"><template v-if="guess !== null">{{ guess === 'posterior' ? '判断对了。' : '90% 用的是异常样本作分母。' }}告警后异常概率为 {{ number(counts.posterior * 100) }}%，分母要换成所有发出告警的样本。</template><template v-else>先判断，再沿下面两条路径数一遍。两个百分比的问题方向不同。</template></div>
  <div class="cx-actions"><button :aria-pressed="prior === 1" @click="changePrior(1)">1% 基础发生率</button><button :aria-pressed="prior === 10" @click="changePrior(10)">10% 基础发生率</button></div>
  <p class="cx-small">两组框用于分类，框面积不表示样本数；比较数量请看标注和下方比例条。</p>
  <div class="cx-pools">
    <div class="cx-pool"><span>真实异常</span><strong>{{ number(counts.abnormal) }} 个</strong><span class="cx-small">× 90% 检出率 ↓</span><div class="cx-alarm"><span>真告警</span><strong class="cx-positive">{{ number(counts.trueCount) }} 个</strong></div><p class="cx-small" :class="{ 'cx-omitted': filtered }">未告警 {{ number(counts.abnormal - counts.trueCount) }} 个</p></div>
    <div class="cx-pool"><span>真实正常</span><strong>{{ number(counts.normal) }} 个</strong><span class="cx-small">× 5% 误报率 ↓</span><div class="cx-alarm false"><span>误告警</span><strong class="cx-negative">{{ number(counts.falseCount) }} 个</strong></div><p class="cx-small" :class="{ 'cx-omitted': filtered }">未告警 {{ number(counts.normal - counts.falseCount) }} 个</p></div>
  </div>
  <div class="cx-actions"><button class="cx-primary" :aria-pressed="filtered" @click="filtered = !filtered">{{ filtered ? '回看全部样本' : '只看发出告警的样本' }}</button></div>
  <div v-if="filtered" data-testid="alarm-result">
    <p>只留下 <strong>{{ number(counts.trueCount + counts.falseCount) }} 个告警</strong>。其中 {{ number(counts.trueCount) }} 个真的异常，其余 {{ number(counts.falseCount) }} 个是误报。</p>
    <div class="cx-proportion" role="img" :aria-label="`告警中真实异常占${number(counts.posterior * 100)}%，其余为误报`"><span :style="{ width: `${counts.posterior * 100}%` }" /></div>
    <div class="cx-legend"><span><i class="cx-swatch" />真告警 {{ number(counts.posterior * 100) }}%</span><span><i class="cx-swatch red" />误告警 {{ number((1 - counts.posterior) * 100) }}%</span></div>
    <div class="cx-equation"><span>真告警 / 全部告警</span><strong>{{ number(counts.trueCount) }} / {{ number(counts.trueCount + counts.falseCount) }} = {{ number(counts.posterior * 100) }}%</strong></div>
    <p class="cx-small">基础率从 1% 换成 10%，检测性能不变，但人群组成改变，后验会从 15.38% 变成 66.67%。</p>
  </div>
  <h4>再来一条“相同证据”，能继续提高概率吗？</h4>
  <div class="cx-actions"><button :aria-pressed="source === 'repeat'" @click="source = 'repeat'">同一告警被转载</button><button :aria-pressed="source === 'independent'" @click="source = 'independent'">第二次条件独立检测</button></div>
  <div class="cx-feedback" data-testid="source-result">
    <template v-if="source === 'one'">先选来源关系，看看第二条信息能否增加证据。</template>
    <template v-else-if="source === 'repeat'">同一告警 → 两个转载页面 → 仍是一条来源。概率保持 {{ number(second.posterior * 100) }}%。网址多了，不等于新增观察。</template>
    <template v-else>第二次检测也为阳性时，后验为 {{ number(second.posterior * 100) }}%。这里额外假设：在异常和正常两种状态下，两次检测都条件独立，且性能相同。不能仅凭“来自两个平台”采用这个假设。</template>
  </div>
</template>
