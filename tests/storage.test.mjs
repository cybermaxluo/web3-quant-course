import test from 'node:test'
import assert from 'node:assert/strict'
import { readRecord, writeRecord, sanitizeValues, sanitizeAnswers } from '../docs/.vitepress/theme/state.mjs'

test('禁用或损坏的存储不阻断学习', () => {
  const blocked = { getItem() { throw Error('blocked') }, setItem() { throw Error('blocked') } }
  assert.deepEqual(readRecord(blocked, 'x'), {})
  assert.equal(writeRecord(blocked, 'x', { done: true }), false)
  for (const bad of ['{', 'null', '7', '[]']) assert.deepEqual(readRecord({ getItem: () => bad }, 'x'), {})
})
test('读取合法记录并保存；非法滑块值回退默认值', () => {
  const memory = new Map()
  const storage = { getItem: key => memory.get(key), setItem: (key, value) => memory.set(key, value) }
  assert.equal(writeRecord(storage, 'a', { p: 56 }), true)
  assert.deepEqual(readRecord(storage, 'a'), { p: 56 })
  const controls = [{ key: 'p', min: 0, max: 100, value: 56 }]
  assert.deepEqual(sanitizeValues(controls, { p: 80 }), { p: 80 })
  for (const p of [NaN, Infinity, -1, 101, '80', null]) assert.deepEqual(sanitizeValues(controls, { p }), { p: 56 })
})
test('答题恢复只接受各题范围内的整数索引', () => {
  const quiz = [{ options: ['a','b','c'] }, { options: ['a','b','c','d'] }]
  assert.deepEqual(sanitizeAnswers(quiz, { 0: 2, 1: 3 }), { 0: 2, 1: 3 })
  assert.deepEqual(sanitizeAnswers(quiz, { 0: 0.5, 1: 7 }), {})
})
test('损坏记录不能将整数计数滑块恢复为分数', () => {
  const controls = [{ key: 'count', min: 0, max: 10, step: 1, value: 4 }]
  assert.deepEqual(sanitizeValues(controls, { count: 3.5 }), { count: 4 })
  assert.deepEqual(sanitizeValues(controls, { count: 3 }), { count: 3 })
})
