<script setup>
import { computed } from 'vue'
import { withBase } from 'vitepress'
import course from '../../course.json'
import { useSavedState } from '../useSavedState'
import AuthorCredit from './AuthorCredit.vue'
const { state: progress } = useSavedState(() => 'wq:v1:progress', saved => Object.fromEntries(Object.entries(saved).filter(([key, value]) => course.some(item => item.day === key) && value === true)))
const complete = computed(() => Object.keys(progress.value).length)
const next = computed(() => course.find(item => !progress.value[item.day]) || course[29])
const weeks = [
  { title: '读懂一笔交易', label: '第一周 · Day 01—07', start: 1, end: 7, goal: '从资金流出发，算清收益、成本与风险。', output: '一份交易成本表与风险清单' },
  { title: '用概率思考', label: '第二周 · Day 08—14', start: 8, end: 14, goal: '把直觉变成概率，识别样本误差与过拟合。', output: '一份预测评分与研究假设' },
  { title: '做可信的回测', label: '第三周 · Day 15—21', start: 15, end: 21, goal: '尊重数据时间，区分信号、成交和账面利润。', output: '一份冻结研究设计与现金账' },
  { title: '交付可复核研究', label: '第四周 · Day 22—30', start: 22, end: 30, goal: '记录前向预测，做压力测试，写出证据边界。', output: '一个可以交给别人复算的研究包' }
]
</script>
<template>
  <main class="course-home">
    <section class="home-hero">
      <div class="eyebrow">WEB3 · 预测市场 · 开源课程</div>
      <h1>先理解风险，<br><span>再研究量化。</span></h1>
      <AuthorCredit />
      <p class="home-lead">30 天，把金融、概率和回测连成一条学习路径。每一课，都从一个可以亲手改变的实验开始。</p>
      <div class="home-actions"><a class="course-button" :href="withBase(`/lessons/${next.day}.html`)">{{ complete ? '继续学习' : '开始第一课' }}</a><a class="secondary-button" :href="withBase('/lessons/day08.html')">先体验预测市场实验</a></div>
      <p class="home-meta">每天 3—4 小时 · 无需交易账户 · 浏览器实验零安装</p>
      <p class="home-start"><a :href="withBase('/start.html')">第一次接触金融、公式或代码？先读零基础准备页 →</a></p>
      <div class="home-progress" v-if="complete"><span>你的学习记录：已完成 {{ complete }}/30 课</span><progress :value="complete" max="30" aria-label="课程完成进度" /></div>
    </section>
    <section class="home-stats" aria-label="课程内容"><div><strong>30</strong><span>完整课程</span></div><div><strong>30</strong><span>浏览器实验</span></div><div><strong>90</strong><span>即时反馈题</span></div><div><strong>26</strong><span>Python 实验</span></div></section>
    <section class="home-intro"><h2>从“看好”，到“能解释为什么”。</h2><p>适合愿意补齐金融与统计基础的技术学习者，也欢迎从零开始的读者。先观察，再计算；编程练习可以稍后完成。一个月的目标，是建立研究方法并交付可复核的结果。</p><ol class="learning-steps"><li>先做判断</li><li>调整参数</li><li>解释结果</li><li>手算与小测</li></ol></section>
    <section class="home-weeks" aria-label="四周学习路线">
      <article v-for="week in weeks" :key="week.start" class="week-card">
        <p class="eyebrow">{{ week.label }}</p><h2>{{ week.title }}</h2><p>{{ week.goal }}</p>
        <ul><li v-for="lesson in course.filter(item => item.number >= week.start && item.number <= week.end)" :key="lesson.day"><a :href="withBase(`/lessons/${lesson.day}.html`)"><span class="day-number">{{ String(lesson.number).padStart(2, '0') }}</span><span>{{ lesson.title }}</span><span v-if="progress[lesson.day]" class="done-mark" aria-label="已完成">✓</span></a></li></ul>
        <p class="week-output">本周产物：{{ week.output }}</p>
      </article>
    </section>
    <section class="home-ending"><h2>能复算，也能诚实地说“不知道”。</h2><p>所有实验使用明确标注的教学数字。课程不承诺收益，也不把一次模拟盈利当作策略有效的证据。你将学会审查数据、成本和结论，逐步建立自己的研究工具。</p><a :href="withBase('/roadmap.html')">查看学习安排与结课标准</a></section>
  </main>
</template>
