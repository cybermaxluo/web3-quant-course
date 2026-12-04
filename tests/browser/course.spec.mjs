import { test, expect } from '@playwright/test'
import { activities } from '../../docs/.vitepress/theme/activities/index.mjs'

test('脚本尚未加载时禁用交互，初始化后首次操作立即生效', async ({ page }) => {
  let releaseScripts
  const scriptsReady = new Promise(resolve => { releaseScripts = resolve })
  await page.route('**/*.js', async route => {
    await scriptsReady
    await route.continue()
  })
  try {
    await page.goto('lessons/day04.html', { waitUntil: 'commit' })
    const slider = page.locator('.course-lab input[type=range]').first()
    const answer = page.locator('.lesson-quiz fieldset').first().locator('input').nth(activities.day04.quiz[0].answer)
    const progress = page.getByRole('button', { name: '标记本课已完成' })
    const explorer = page.locator('.concept-explorer')
    const reconcile = explorer.getByRole('button', { name: '按账面金额直接对账' })
    await expect(slider).toBeVisible()
    await expect(slider).toBeDisabled()
    await expect(answer).toBeDisabled()
    await expect(progress).toBeDisabled()
    await expect(page.getByRole('button', { name: '重置实验' })).toBeDisabled()
    await expect(page.getByRole('button', { name: '重新作答' })).toBeDisabled()
    await expect(reconcile).toBeDisabled()
    await expect(explorer.getByRole('button', { name: '重置图解' })).toBeDisabled()
    releaseScripts()
    await expect(slider).toBeEnabled()
    await reconcile.click()
    await expect(explorer.locator('[role=status]')).toContainText('两张账均为 +13 U')
    const before = await page.locator('.lab-metrics').innerText()
    await slider.press('ArrowRight')
    await expect(page.locator('.lab-metrics')).not.toHaveText(before)
    await answer.check()
    await expect(page.locator('.quiz-feedback').first()).toContainText('回答正确')
    await progress.click()
    await expect(page.getByRole('button', { name: '取消完成标记' })).toHaveAttribute('aria-pressed', 'true')
  } finally {
    releaseScripts()
  }
})

test('盈亏平衡实验显示零，不把舍入误差显示成负零', async ({ page }) => {
  await page.goto('lessons/day08.html')
  await page.getByRole('slider', { name: '实际买入均价', exact: false }).focus()
  for (let step = 0; step < 3; step++) await page.getByRole('slider', { name: '实际买入均价', exact: false }).press('ArrowRight')
  await expect(page.locator('.lab-metrics')).toContainText('56.00')
  await expect(page.locator('.lab-metrics')).not.toContainText('-0.00')
  await expect(page.locator('.lab-chart')).not.toContainText('-0.00')
})

for (const width of [390, 1440]) {
  for (let day = 1; day <= 30; day++) {
    const id = `day${String(day).padStart(2,'0')}`
    test(`${id} ${width}px 页面、实验和三题反馈`, async ({ page }) => {
      const errors = []
      page.on('pageerror', error => errors.push(error.message))
      await page.setViewportSize({ width, height: 900 })
      await page.goto(`lessons/${id}.html`)
      if ([12, 21].includes(day)) {
        await expect(page.locator('.course-lab')).not.toBeVisible()
        await page.getByText('展开自由实验（含完整结果）', { exact: true }).click()
      }
      await expect(page.locator('.course-lab')).toBeVisible()
      const explorer = page.locator('.concept-explorer')
      await expect(explorer).toBeVisible()
      await expect(explorer.locator('fieldset')).toBeEnabled()
      await expect(explorer.getByRole('heading', { level: 3 })).toHaveCount(1)
      await expect(page.locator('.lesson-quiz fieldset')).toHaveCount(3)
      const slider = page.locator('.course-lab input[type=range]').first()
      await slider.focus()
      await slider.press('ArrowRight')
      await expect(page.locator('.lab-metrics')).not.toContainText(/NaN|Infinity/)
      for (let i = 0; i < 3; i++) {
        await page.locator('.lesson-quiz fieldset').nth(i).locator('input').nth(activities[id].quiz[i].answer).check()
        await expect(page.locator('.lesson-quiz fieldset').nth(i).locator('.quiz-feedback')).toContainText('回答正确')
      }
      await expect(page.locator('.quiz-heading')).toContainText('当前答对 3/3')
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
      expect(overflow).toBe(false)
      expect(errors).toEqual([])
    })
  }
}

test('实验、答题和完成记录在刷新及课程往返后保留', async ({ page }) => {
  await page.goto('lessons/day08.html')
  const slider = page.locator('.course-lab input[type=range]').first()
  const initial = Number(await slider.inputValue())
  await slider.focus()
  await slider.press('ArrowRight')
  const changed = await slider.inputValue()
  expect(Number(changed)).not.toBe(initial)
  await page.locator('.lesson-quiz fieldset').first().locator('input').first().check()
  await page.getByRole('button', { name: '标记本课已完成' }).click()
  await page.reload()
  await expect(slider).toHaveValue(changed)
  await expect(page.locator('.lesson-quiz fieldset').first().locator('input').first()).toBeChecked()
  await expect(page.getByRole('button', { name: '取消完成标记' })).toHaveAttribute('aria-pressed','true')
  await page.goto('')
  await expect(page.locator('.home-progress')).toContainText('1/30')
  await page.goto('lessons/day09.html')
  await page.goto('lessons/day08.html')
  await expect(slider).toHaveValue(changed)
})

test('拒绝本地存储时仍可操作实验和作答', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked') } }))
  await page.goto('lessons/day08.html')
  await page.locator('.course-lab input').first().press('ArrowRight')
  await page.locator('.lesson-quiz fieldset').first().locator('input').first().check()
  await expect(page.locator('.quiz-feedback').first()).toBeVisible()
  await expect(page.locator('.course-lab .storage-note')).toBeVisible()
})

test('手机关闭目录后隐藏链接不可获得键盘焦点', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('lessons/day08.html')
  await page.getByRole('button', { name: '课程目录' }).click()
  await expect(page.locator('.VPSidebar')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.VPSidebar')).not.toBeVisible()
  for (let i = 0; i < 16; i++) {
    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => Boolean(document.activeElement?.closest('.VPSidebar')))).toBe(false)
  }
})

test('搜索中文课程并打开结果', async ({ page }) => {
  await page.goto('')
  await page.getByRole('button', { name: '搜索课程' }).click()
  await page.locator('#localsearch-input').fill('贝叶斯')
  const result = page.locator('.VPLocalSearchBox a').filter({ hasText: '贝叶斯' }).first()
  await expect(result).toBeVisible()
  await result.click()
  await expect(page).toHaveURL(/day09/)
})

test('中文词语可匹配标题中间的回撤', async ({ page }) => {
  await page.goto('')
  await page.getByRole('button', { name: '搜索课程' }).click()
  await page.locator('#localsearch-input').fill('回撤')
  await expect(page.locator('.VPLocalSearchBox a').filter({ hasText: '收益、复利与回撤' }).first()).toBeVisible()
  await page.locator('#localsearch-input').fill('数学期望')
  await expect(page.locator('.VPLocalSearchBox a[href*="day08"]').first()).toBeVisible()
  await page.locator('#localsearch-input').fill('回本所需涨幅')
  await expect(page.locator('.VPLocalSearchBox a[href*="day01"]').first()).toBeVisible()
})

test('320px 与暗色模式仍可阅读并操作', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
  await page.goto('lessons/day30.html')
  await expect(page.locator('html')).toHaveClass(/dark/)
  await page.locator('.course-lab input').first().press('ArrowRight')
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)).toBe(false)
})

test('站内导航和本课锚点保持已有实验状态', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('lessons/day08.html')
  const slider = page.locator('.course-lab input').first()
  await slider.focus()
  await slider.press('ArrowRight')
  const value = await slider.inputValue()
  await page.locator('.VPDocAsideOutline a').filter({ hasText: '先猜' }).click()
  await expect(slider).toHaveValue(value)
  await page.locator('.VPSidebar a').filter({ hasText: '09 贝叶斯' }).click()
  await expect(page.locator('h1')).toContainText('贝叶斯')
  await page.locator('.VPSidebar a').filter({ hasText: '08 概率' }).click()
  await expect(slider).toHaveValue(value)
})

test('下载链接指向实际 Python 文件和 Markdown 模板', async ({ page, request }) => {
  await page.goto('resources.html')
  for (const path of ['exercises/day08.py', 'templates/research-report.md']) {
    const href = await page.locator(`a[download][href$="${path}"]`).getAttribute('href')
    const response = await request.get(href)
    expect(response.status()).toBe(200)
    expect(await response.text()).not.toContain('<!DOCTYPE html>')
  }
})
