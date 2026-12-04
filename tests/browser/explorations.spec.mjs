import { test, expect } from '@playwright/test'

test('第三课逐档累计，限价与深度不足明确保留未成交', async ({ page }) => {
  await page.goto('lessons/day03.html')
  const lab = page.locator('.concept-explorer')
  const next = lab.getByRole('button', { name: '处理下一档' })
  await expect(next).toBeEnabled()
  await expect(lab.getByTestId('book-total')).toContainText('0 U')
  for (const cost of ['50 U', '152 U', '205 U']) {
    await next.click()
    await expect(lab.getByTestId('book-total')).toContainText(cost)
  }
  await expect(lab.getByTestId('book-total')).toContainText('0.5125')
  await expect(lab.getByTestId('book-depth-2')).toContainText('已拿 100 份，剩余 200 份')
  await lab.getByLabel('最高接受价格').selectOption('0.51')
  await expect(lab.getByTestId('book-total')).toContainText('0 U')
  for (let i = 0; i < 3; i++) await next.click()
  await expect(lab.getByTestId('book-total')).toContainText('已成交 300 份')
  await expect(lab.getByTestId('book-total')).toContainText('尚未成交 100 份')
  await lab.getByLabel('希望买入数量').selectOption('700')
  await lab.getByLabel('最高接受价格').selectOption('0.53')
  for (let i = 0; i < 3; i++) await next.click()
  await expect(lab.getByTestId('book-total')).toContainText('311 U')
  await expect(lab.getByTestId('book-total')).toContainText('尚未成交 100 份')
})

test('第八课页尾下一步将键盘焦点带到新场景', async ({ page }) => {
  await page.goto('lessons/day08.html')
  const lab = page.locator('.concept-explorer')
  for (const [next, heading, control] of [
    ['下一步：看钱去哪', '先付 53 U，接下来只有两条路。', '事件发生'],
    ['下一步：拆开期望', '期望 +3 U，是怎么来的？', '列出两种利润'],
    ['下一步：找打平点', '最多出多少钱，期望刚好为零？', '每份买价'],
  ]) {
    await lab.getByRole('button', { name: next, exact: true }).press('Enter')
    await expect(lab.getByRole('heading', { name: heading, exact: true })).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(lab.getByRole(control === '每份买价' ? 'slider' : 'button', { name: control, exact: true })).toBeFocused()
  }
})

test('第八课四步揭示、打平与换题不沿用旧答案', async ({ page }) => {
  await page.goto('lessons/day08.html')
  const lab = page.locator('.concept-explorer')
  await lab.getByRole('button', { name: '期望为正', exact: true }).click()
  await expect(lab.locator('.cx-feedback[role=status]')).toContainText('−11 U')
  await lab.getByRole('button', { name: '02 看钱去哪' }).click()
  await lab.getByRole('button', { name: '事件不发生', exact: true }).click()
  await expect(lab.locator('.cx-feedback[role=status]')).toContainText('净亏 53')
  await lab.getByRole('button', { name: '03 拆开期望' }).click()
  await lab.getByRole('button', { name: '乘上各自概率' }).click()
  await expect(lab.getByTestId('weighted-result')).toContainText('26.32')
  await lab.getByRole('button', { name: '把两项加起来' }).click()
  await expect(lab.getByTestId('weighted-result')).toContainText('+3 U')
  await lab.getByRole('button', { name: '04 找打平点' }).click()
  const price = lab.getByRole('slider', { name: '每份买价' })
  for (let i = 0; i < 3; i++) await price.press('ArrowRight')
  await lab.getByRole('button', { name: '检查我的价格' }).click()
  await expect(lab.locator('.cx-feedback[role=status]')).toContainText('找到了：0.55 U')
  await lab.getByRole('button', { name: '换一组数字' }).click()
  await expect(lab.locator('.cx-feedback[role=status]')).not.toContainText('找到了')
  for (let i = 0; i < 6; i++) await price.press('ArrowRight')
  await lab.getByRole('button', { name: '检查我的价格' }).click()
  await expect(lab.locator('.cx-feedback[role=status]')).toContainText('找到了：0.58 U')
  await lab.getByRole('button', { name: '重置图解' }).click()
  await expect(lab.getByRole('button', { name: '期望为正', exact: true })).toHaveAttribute('aria-pressed', 'false')
})

test('第九课筛选告警、更换基础率与来源依赖', async ({ page }) => {
  await page.goto('lessons/day09.html')
  const lab = page.locator('.concept-explorer')
  await lab.getByRole('button', { name: '90%', exact: true }).click()
  await expect(lab.locator('.cx-feedback[role=status]')).toContainText('15.38%')
  await lab.getByRole('button', { name: '只看发出告警的样本' }).click()
  await expect(lab.getByTestId('alarm-result')).toContainText('90 / 585')
  await lab.getByRole('button', { name: '10% 基础发生率' }).click()
  await expect(lab.getByTestId('alarm-result')).toContainText('66.67%')
  await lab.getByRole('button', { name: '1% 基础发生率', exact: true }).click()
  await lab.getByRole('button', { name: '同一告警被转载' }).click()
  await expect(lab.getByTestId('source-result')).toContainText('15.38%')
  await lab.getByRole('button', { name: '第二次条件独立检测' }).click()
  await expect(lab.getByTestId('source-result')).toContainText(/76\.60?%/)
})

test('第十七课逐条选择训练名单，改变条件须重新判断', async ({ page }) => {
  await page.goto('lessons/day17.html')
  const lab = page.locator('.concept-explorer')
  for (const id of ['A', 'C', 'D']) await lab.getByLabel(`选择事件 ${id}`, { exact: true }).check()
  await lab.getByRole('button', { name: '检查训练名单' }).click()
  await expect(lab.locator('.cx-feedback[role=status]')).toContainText('名单正确：A、C、D')
  await lab.getByLabel('前置间隔').selectOption('2')
  await expect(lab.locator('.cx-feedback[role=status]')).not.toContainText('名单正确')
  for (const id of ['A', 'C']) await lab.getByLabel(`选择事件 ${id}`, { exact: true }).check()
  await lab.getByRole('button', { name: '检查训练名单' }).click()
  await expect(lab.locator('.cx-feedback[role=status]')).toContainText('名单正确：A、C')
  await expect(lab.getByTestId('timeline-D')).toContainText('落在前置间隔内')
  await lab.getByLabel('拟合发生在第几天开始前').selectOption('10')
  await lab.getByLabel('前置间隔').selectOption('0')
  for (const id of ['A', 'B', 'C', 'D', 'E']) await lab.getByLabel(`选择事件 ${id}`, { exact: true }).check()
  await lab.getByRole('button', { name: '检查训练名单' }).click()
  await expect(lab.locator('.cx-feedback[role=status]')).toContainText('名单正确：A、B、C、D、E')
})

for (let lesson = 1; lesson <= 30; lesson++) {
  const day = `day${String(lesson).padStart(2, '0')}`
  test(`${day} 图解在 320px 暗色下无页面溢出`, async ({ page }) => {
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.setViewportSize({ width: 320, height: 850 })
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
    await page.goto(`lessons/${day}.html`)
    await expect(page.locator('.concept-explorer')).toBeVisible()
    await expect(page.locator('.concept-explorer fieldset')).toBeEnabled()
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)).toBe(false)
    expect(errors).toEqual([])
  })
}
