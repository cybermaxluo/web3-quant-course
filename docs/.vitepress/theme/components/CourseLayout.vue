<script setup>
import DefaultTheme from 'vitepress/theme'
import AuthorCredit from './AuthorCredit.vue'
</script>
<template>
  <DefaultTheme.Layout>
    <template #doc-before><AuthorCredit /></template>
  </DefaultTheme.Layout>
</template>
