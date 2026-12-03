import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import CourseLab from './components/CourseLab.vue'
import LessonQuiz from './components/LessonQuiz.vue'
import LessonProgress from './components/LessonProgress.vue'
import CourseHome from './components/CourseHome.vue'
import ResourceLink from './components/ResourceLink.vue'
import './style.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('CourseLab', CourseLab)
    app.component('LessonQuiz', LessonQuiz)
    app.component('LessonProgress', LessonProgress)
    app.component('CourseHome', CourseHome)
    app.component('ResourceLink', ResourceLink)
  }
} satisfies Theme
