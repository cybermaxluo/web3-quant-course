<script setup>
import { withBase } from 'vitepress'
defineProps({ path: { type: String, required: true }, text: { type: String, required: true } })
</script>
<template><a :href="withBase(path)" download>{{ text }}</a></template>
