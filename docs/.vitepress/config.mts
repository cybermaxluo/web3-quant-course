import { defineConfig } from 'vitepress'
import course from './course.json'

const groups = [
  { text: '第一周 · 读懂交易', start: 1, end: 7 },
  { text: '第二周 · 用概率思考', start: 8, end: 14 },
  { text: '第三周 · 做可信回测', start: 15, end: 21 },
  { text: '第四周 · 交付研究', start: 22, end: 30 }
]
export default defineConfig({
  lang: 'zh-CN',
  title: '量化入门实验课',
  description: '30 天学习 Web3 与预测市场量化：金融、概率、回测与可复核研究。',
  base: '/web3-quant-course/',
  appearance: true,
  cleanUrls: false,
  head: [['meta', { name: 'theme-color', content: '#6353bd' }], ['meta', { name: 'author', content: 'Max Luo' }]],
  themeConfig: {
    nav: [{ text: '学习路线', link: '/roadmap' }, { text: '术语与公式', link: '/glossary' }, { text: '实验与模板', link: '/resources' }],
    sidebar: [
      { text: '从这里开始', items: [{ text: '课程介绍', link: '/' }, { text: '零基础先读', link: '/start' }, { text: '怎样学完 30 天', link: '/roadmap' }] },
      ...groups.map(group => ({ text: group.text, collapsed: false, items: course.filter(item => item.number >= group.start && item.number <= group.end).map(item => ({ text: `${String(item.number).padStart(2, '0')} ${item.title}`, link: `/lessons/${item.day}` })) })),
      { text: '查阅与贡献', items: [{ text: '术语与公式', link: '/glossary' }, { text: '实验与模板', link: '/resources' }, { text: '资料来源', link: '/sources' }, { text: '作者与开源许可', link: '/about' }, { text: '模拟学员实作', link: '/walkthrough' }, { text: '参与贡献', link: '/contributing' }] }
    ],
    socialLinks: [{ icon: 'github', link: 'https://github.com/cybermaxluo/web3-quant-course' }],
    editLink: { pattern: 'https://github.com/cybermaxluo/web3-quant-course/edit/main/docs/:path', text: '改进本页' },
    search: { provider: 'local', options: {
      miniSearch: { options: { tokenize: (text) => Array.from(new Intl.Segmenter('zh-CN', { granularity: 'word' }).segment(text)).filter(part => part.isWordLike).map(part => part.segment) } },
      locales: { root: { translations: {
      button: { buttonText: '搜索课程', buttonAriaLabel: '搜索课程' },
      modal: { displayDetails: '显示详情', resetButtonTitle: '重置搜索', backButtonTitle: '关闭搜索', noResultsText: '没有找到相关内容', footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' } }
    } } } } },
    outline: { label: '本课导航', level: 2 },
    sidebarMenuLabel: '课程目录', returnToTopLabel: '返回顶部',
    darkModeSwitchLabel: '切换深浅色', lightModeSwitchTitle: '切换浅色模式', darkModeSwitchTitle: '切换深色模式',
    docFooter: { prev: '上一课', next: '下一课' },
    footer: { message: '原创代码 MIT · 原创课程 CC BY 4.0', copyright: 'Copyright © 2026 Max Luo and contributors' }
  }
})
