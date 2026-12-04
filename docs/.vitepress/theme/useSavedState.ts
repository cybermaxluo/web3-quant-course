import { ref, watch, onMounted } from 'vue'
import { readRecord, writeRecord } from './state.mjs'

export function useSavedState(key: () => string, normalize: (value: Record<string, unknown>) => Record<string, any>) {
  const state = ref(normalize({}))
  const ready = ref(false)
  const canSave = ref(true)
  let storage: Storage | undefined
  const restore = () => { state.value = normalize(readRecord(storage, key())) }
  onMounted(() => {
    try { storage = window.localStorage } catch { canSave.value = false }
    restore()
    ready.value = true
    canSave.value = writeRecord(storage, key(), state.value)
  })
  watch(key, restore)
  watch(state, value => {
    if (ready.value) canSave.value = writeRecord(storage, key(), value)
  }, { deep: true })
  return { state, ready, canSave, reset: () => { state.value = normalize({}) } }
}
