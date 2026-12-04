import { activities } from '../../activities/index.mjs'

// 图解选用预设情景，沿用自由实验的默认值和计算口径。
export function readActivity(day, overrides = {}) {
  const activity = activities[day]
  const values = { ...Object.fromEntries(activity.controls.map(control => [control.key, control.value])), ...overrides }
  const result = activity.evaluate(values)
  return { values, result, metrics: Object.fromEntries(result.metrics.map(metric => [metric.label, metric.value])) }
}
