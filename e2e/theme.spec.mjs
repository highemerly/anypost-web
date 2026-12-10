import { test, expect } from './fixtures.mjs'

// 表示テーマ（ライト / ダーク / システム設定に従う）。既定は OS の設定に従い、選んだものは localStorage に残る。
// 最初の適用は <head> のスクリプトがする（Vue より前。一瞬ライトで描画されてからダークに変わらないように）
const html = (page) => page.locator('html')
const themeColor = (page) => page.locator('meta[name="theme-color"]')
const radio = (page, name) => page.getByRole('radiogroup', { name: 'Theme' }).getByRole('radio', { name })

test.describe('with the OS in dark mode', () => {
  test.use({ colorScheme: 'dark' })

  test('follows the OS by default, before Vue starts', async ({ page }) => {
    // Vue の JS を止めても、<head> のスクリプトだけでダークになっていること
    await page.route('**/assets/*.js', (route) => route.abort())
    await page.goto('/')
    await expect(html(page)).toHaveClass(/\bdark\b/)
    await expect(themeColor(page)).toHaveAttribute('content', '#111827')
  })

  test('light overrides the OS, and stays after a reload', async ({ page }) => {
    await page.goto('/')
    await expect(radio(page, 'Use system setting')).toHaveAttribute('aria-checked', 'true')

    await radio(page, 'Light').click()
    await expect(html(page)).not.toHaveClass(/\bdark\b/)
    await expect(radio(page, 'Light')).toHaveAttribute('aria-checked', 'true')

    await page.reload()
    await expect(html(page)).not.toHaveClass(/\bdark\b/)
    await expect(themeColor(page)).toHaveAttribute('content', '#ffffff')
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('light')
  })
})

test('dark overrides the OS in light mode', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')
  await expect(html(page)).not.toHaveClass(/\bdark\b/)

  await radio(page, 'Dark').click()
  await expect(html(page)).toHaveClass(/\bdark\b/)
  await expect(themeColor(page)).toHaveAttribute('content', '#111827')

  // システム設定に戻すと、OS の変化に追従する
  await radio(page, 'Use system setting').click()
  await expect(html(page)).not.toHaveClass(/\bdark\b/)
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(html(page)).toHaveClass(/\bdark\b/)
})
