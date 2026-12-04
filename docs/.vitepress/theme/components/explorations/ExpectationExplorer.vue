<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { binaryContract } from '../../activities/explorations.mjs'
import { number, signed } from './format.mjs'
const scene = ref(0), guess = ref(null), branch = ref('yes'), calculation = ref(0)
const price = ref(52), probability = ref(56), fee = ref(1), checked = ref(false)
const steps = ['先做判断', '看钱去哪', '拆开期望', '找打平点']
const base = binaryContract({ probability: 56, price: 0.52, fee: 0.01, quantity: 100 })
const outcome = computed(() => binaryContract({ probability: probability.value, price: price.value / 100, fee: fee.value / 100, quantity: 100 }))
const target = computed(() => probability.value - fee.value)
const sceneTitle = ref(null)
async function goToStep(index) {
  scene.value = index
  await nextTick()
  sceneTitle.value?.focus()
}
watch(price, () => { checked.value = false })
function changeCase() {
  probability.value = probability.value === 56 ? 60 : 56
  fee.value = probability.value === 60 ? 2 : 1
  price.value = 52
  checked.value = false
}
const x = q => 48 + (q - 20) / 70 * 280
const y = value => 118 - value * 1.8
</script>

<template>
  <nav class="cx-steps" aria-label="期望图解步骤"><button v-for="(title, index) in steps" :key="title" :aria-current="scene === index ? 'step' : undefined" @click="goToStep(index)"><span>0{{ index + 1 }}</span> {{ title }}</button></nav>
  <template v-if="scene === 0">
    <p class="cx-kicker">01 / 先留下你的判断</p>
    <h3 ref="sceneTitle" tabindex="-1">80% 会发生，这笔交易值得买吗？</h3>
    <p>一份 Yes 合约，事件发生时兑付 1 U，否则为 0。现在每份售价 0.90 U，每份另收 0.01 U 费用。买 100 份。</p>
    <div class="cx-readout"><span><small>你估计的发生概率</small><strong>80%</strong></span><span><small>每份买入价格</small><strong>0.90 U</strong></span></div>
    <div class="cx-grid" role="img" aria-label="100个格子中80个为发生权重，20个为不发生权重"><i v-for="n in 100" :key="n" :class="{ active: n <= 80 }" /></div>
    <p class="cx-small">紫色 80 格 + 浅色 20 格 = 概率权重。一次交易只会走向一个结局。</p>
    <div class="cx-equation"><span>买价 90 + 总费用 1</span><strong>共支出 91 U</strong></div>
    <div class="cx-actions"><button :aria-pressed="guess === 'positive'" @click="guess = 'positive'">期望为正</button><button :aria-pressed="guess === 'negative'" @click="guess = 'negative'">期望为负</button></div>
    <div class="cx-feedback" role="status"><template v-if="guess"><strong>{{ guess === 'negative' ? '判断对了。' : '胜率很高，但买得太贵。' }}期望是 −11 U。</strong><br>发生赚 9，不发生亏 91。<br>80% × 9 + 20% × (−91) = −11 U。</template><template v-else>先选一个答案，再揭晓账本。这里比较的是期望利润，不是发生概率本身。</template></div>
  </template>
  <template v-else-if="scene === 1">
    <p class="cx-kicker">02 / 跟着钱走</p>
    <h3 ref="sceneTitle" tabindex="-1">先付 53 U，接下来只有两条路。</h3>
    <p>换一笔交易：每份买价 0.52 U、每份费用 0.01 U，仍买 100 份。点击不同结局，看回款怎样变成净利润。</p>
    <div class="cx-actions"><button :aria-pressed="branch === 'yes'" @click="branch = 'yes'">事件发生</button><button :aria-pressed="branch === 'no'" @click="branch = 'no'">事件不发生</button></div>
    <div class="cx-flow" role="img" aria-label="先付53 U；发生时兑付100，净赚47；不发生兑付0，净亏53。">
      <div class="cx-flow-origin">现在付出 <strong>53 U</strong><br><small>买价 52 U + 总费用 1 U</small><br>↓ 两种可能的结局 ↓</div>
      <div class="cx-flow-branch" :class="{ selected: branch === 'yes' }"><span>事件发生</span><strong>收回 100 U</strong><span>↓ 减去投入 53</span><strong class="cx-positive">+47 U</strong></div>
      <div class="cx-flow-branch loss" :class="{ selected: branch === 'no' }"><span>事件不发生</span><strong>收回 0 U</strong><span>↓ 减去投入 53</span><strong class="cx-negative">−53 U</strong></div>
    </div>
    <div class="cx-feedback" role="status">{{ branch === 'yes' ? '收回 100，净赚 47。' : '收回 0，净亏 53。' }}两个结局都要减去同一笔 53 U。兑付金额与净利润是两个数字。</div>
  </template>
  <template v-else-if="scene === 2">
    <p class="cx-kicker">03 / 一步步计算</p>
    <h3 ref="sceneTitle" tabindex="-1">期望 +3 U，是怎么来的？</h3>
    <p>沿用买价 0.52、费用 0.01、100 份。现在加入发生概率 56%，不发生概率就是 44%。</p>
    <div class="cx-proportion" role="img" aria-label="发生权重56%，不发生权重44%"><span style="width:56%" /></div>
    <div class="cx-legend"><span><i class="cx-swatch" />发生 56%</span><span><i class="cx-swatch red" />不发生 44%</span></div>
    <div class="cx-actions"><button :aria-pressed="calculation === 0" @click="calculation = 0">列出两种利润</button><button :aria-pressed="calculation === 1" @click="calculation = 1">乘上各自概率</button><button :aria-pressed="calculation === 2" @click="calculation = 2">把两项加起来</button></div>
    <div data-testid="weighted-result">
      <div class="cx-equation"><span>事件发生</span><strong class="cx-positive">{{ calculation === 0 ? '+47 U' : '56% × 47 = +26.32 U' }}</strong></div>
      <div class="cx-equation"><span>事件不发生</span><strong class="cx-negative">{{ calculation === 0 ? '−53 U' : '44% × (−53) = −23.32 U' }}</strong></div>
      <div v-if="calculation === 2" class="cx-equation"><span>26.32 − 23.32</span><strong class="cx-positive">期望 {{ signed(base.expected) }} U</strong></div>
    </div>
    <div class="cx-feedback" role="status">{{ ['先列出一次结算到底会赚或亏多少钱。', '概率是两个分支的权重。26.32 和 −23.32 是加权项，不是实际结算金额。', '期望 +3 U 是模型下的加权平均。一次结算仍然只能是 +47 或 −53 U。'][calculation] }}</div>
  </template>
  <template v-else>
    <p class="cx-kicker">04 / 换你来做</p>
    <h3 ref="sceneTitle" tabindex="-1">最多出多少钱，期望刚好为零？</h3>
    <p>发生概率 <strong>{{ probability }}%</strong>，每份费用 <strong>{{ (fee / 100).toFixed(2) }} U</strong>。买 100 份。移动买价，让蓝点落在零期望线上。</p>
    <label class="cx-price-label" for="expectation-price">每份买价 <output>{{ (price / 100).toFixed(2) }} U</output></label>
    <input id="expectation-price" v-model.number="price" type="range" min="20" max="90" step="1" :aria-valuetext="`${(price / 100).toFixed(2)} U`">
    <svg class="cx-chart" viewBox="0 0 360 250" role="img" :aria-label="`买价${price / 100} U，100份合约期望${signed(outcome.expected)} U。横轴买价，纵轴期望。`">
      <path d="M48 28V205H336" fill="none" stroke="var(--cx-line)" />
      <line x1="48" x2="336" :y1="y(0)" :y2="y(0)" stroke="var(--cx-line)" stroke-dasharray="4 4" />
      <text x="48" y="18">期望 / U</text>
      <text v-for="v in [-40, -20, 0, 20, 40]" :key="v" x="38" :y="y(v) + 6" text-anchor="end">{{ signed(v) }}</text>
      <text v-for="v in [20, 40, 60, 90]" :key="v" :x="x(v)" y="226" text-anchor="middle">{{ (v / 100).toFixed(2) }}</text>
      <text x="185" y="249" text-anchor="middle">每份买价 / U</text>
      <line :x1="x(20)" :y1="y(probability - fee - 20)" :x2="x(90)" :y2="y(probability - fee - 90)" stroke="var(--cx-accent)" stroke-width="3" />
      <line :x1="x(price)" :x2="x(price)" :y1="y(outcome.expected)" y2="205" stroke="var(--cx-blue)" stroke-dasharray="3 4" />
      <circle :cx="x(price)" :cy="y(outcome.expected)" r="6" fill="var(--cx-blue)" />
    </svg>
    <div class="cx-readout"><span><small>总投入</small><strong>{{ number(outcome.cost) }} U</strong></span><span><small>当前期望</small><strong :class="outcome.expected < 0 ? 'cx-negative' : 'cx-positive'">{{ signed(outcome.expected) }} U</strong></span></div>
    <div class="cx-actions"><button class="cx-primary" @click="checked = true">检查我的价格</button><button @click="changeCase">换一组数字</button></div>
    <div class="cx-feedback" role="status">
      <template v-if="!checked">目标：找到期望不为负时的最高买价。零线上方为正，下方为负。方向键可微调 0.01 U。</template>
      <template v-else-if="price === target">找到了：{{ (target / 100).toFixed(2) }} U。最高非负期望买价 = {{ (probability / 100).toFixed(2) }} − {{ (fee / 100).toFixed(2) }}。打平指期望为零，一次交易仍然可能亏损。</template>
      <template v-else-if="price < target">还可以再提高一点。现在仍有正期望，题目要找的是“最高”买价。</template>
      <template v-else>买贵了，期望已经转负。把买价往下调，直到蓝点落在零期望线上。</template>
    </div>
  </template>
  <div class="cx-actions"><button v-if="scene > 0" @click="goToStep(scene - 1)">上一步</button><button v-if="scene < 3" class="cx-primary" @click="goToStep(scene + 1)">下一步：{{ steps[scene + 1] }}</button></div>
  <p class="cx-small">U 为记账单位。假设持有至结算，发生每份兑付 1 U，否则 0；不计折现与结算争议。</p>
</template>
