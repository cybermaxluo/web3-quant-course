import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import CourseLab from './components/CourseLab.vue'
import ConceptExplorer from './components/ConceptExplorer.vue'
import LessonQuiz from './components/LessonQuiz.vue'
import LessonProgress from './components/LessonProgress.vue'
import CourseHome from './components/CourseHome.vue'
import ResourceLink from './components/ResourceLink.vue'
import CourseLayout from './components/CourseLayout.vue'
import './style.css'
import './explorations.css'

export default {
  extends: DefaultTheme,
  Layout: CourseLayout,
  enhanceApp({ app }) {
    app.component('CourseLab', CourseLab)
    app.component('ConceptExplorer', ConceptExplorer)
    app.component('LessonQuiz', LessonQuiz)
    app.component('LessonProgress', LessonProgress)
    app.component('CourseHome', CourseHome)
    app.component('ResourceLink', ResourceLink)
  }
} satisfies Theme
