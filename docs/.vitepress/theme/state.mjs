// 存储只用于本机学习记录；不可用时，课程仍能正常运行。
export function readRecord(storage, key) {
  try {
    const value = JSON.parse(storage?.getItem(key) ?? '{}')
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  } catch { return {} }
}
export function writeRecord(storage, key, value) {
  try { if (!storage) return false; storage.setItem(key, JSON.stringify(value)); return true }
  catch { return false }
}
export function sanitizeValues(controls, saved) {
  return Object.fromEntries(controls.map(control => {
    const value = saved?.[control.key]
    const steps = (value - control.min) / (control.step || 1)
    const aligned = Math.abs(steps - Math.round(steps)) < 1e-7
    return [control.key, Number.isFinite(value) && value >= control.min && value <= control.max && aligned ? value : control.value]
  }))
}
export function sanitizeAnswers(quiz, saved) {
  return Object.fromEntries(quiz.flatMap((question, i) => {
    const answer = saved?.[i]
    return Number.isInteger(answer) && answer >= 0 && answer < question.options.length ? [[i, answer]] : []
  }))
}
