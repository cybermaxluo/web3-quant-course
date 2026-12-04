import { test, expect } from '@playwright/test'

test('全部自由实验的图表标签与读数完整留在画布内', async ({ page }) => {
  test.setTimeout(180_000)
  const clipped = []
  for (let day = 1; day <= 30; day++) {
    const id = `day${String(day).padStart(2, '0')}`
    await page.goto(`lessons/${id}.html`)
    if ([12, 21].includes(day)) await page.getByText('展开自由实验（含完整结果）', { exact: true }).click()
    await expect(page.locator('.course-lab')).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    const outside = await page.locator('.lab-chart svg').evaluateAll(charts => charts.flatMap(svg => {
      const width = svg.viewBox.baseVal.width
      return [...svg.querySelectorAll('text')].flatMap(text => {
        const bounds = text.getBBox()
        return bounds.x < -1 || bounds.x + bounds.width > width + 1
          ? [{ label: text.textContent, left: bounds.x, right: bounds.x + bounds.width, width }]
          : []
      })
    }))
    clipped.push(...outside.map(item => ({ day: id, ...item })))
  }
  expect(clipped).toEqual([])
})
