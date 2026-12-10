import { test, expect } from './fixtures.mjs'

// 直接開いても nginx の SPA 設定（try_files）で index.html が返り、Vue が描画まで進むこと。
// 開いただけでは外（別のドメイン）へリクエストを出さないこと（フォントも同梱した Inter を自分のドメインから読む）。
// プライバシーポリシーにそう書いてある。Cloudflare がエッジで差し込むもの（Web Analytics など）は
// イメージには無いので、ここでは確かめられない（Cloudflare 側で切ってある前提）
const PAGES = ['/', '/share', '/privacy', '/howto', '/services', '/contact']

for (const path of PAGES) {
  test(`${path} renders`, async ({ page, baseURL }) => {
    const external = []
    page.on('request', (req) => {
      if (new URL(req.url()).origin !== new URL(baseURL).origin) external.push(req.url())
    })
    const res = await page.goto(path)
    expect(res.status()).toBe(200)
    await expect(page.locator('#app main')).not.toBeEmpty()
    await page.waitForLoadState('networkidle')
    const interLoaded = await page.evaluate(async () => {
      await document.fonts.ready
      return [...document.fonts].some((f) => f.family.replace(/["']/g, '') === 'Inter Variable' && f.status === 'loaded')
    })
    expect(interLoaded, 'Inter is loaded').toBe(true)
    expect(external, 'requests to other origins').toEqual([])
  })
}

// RUM のビーコンは index.html に直接書いてあり、本番では手前のルーティングがコレクタへ回す。
// ルートの無いここでは nginx が 404 を返す（SPA の index.html が返らない）
test('RUM beacon is in <head> and /_n-rum/ is 404 without the route', async ({ page, request }) => {
  await page.goto('/')
  await expect(page.locator('head script[src="/_n-rum/beacon.js"][async]')).toHaveCount(1)

  for (const path of ['beacon.js', 'web-vitals.js', 'rum-config.json', 'collect']) {
    const res = await request.get(`/_n-rum/${path}`)
    expect(res.status(), path).toBe(404)
  }
})

// 以前の Cookie 同意 UI と Google Analytics の残り（cookieConsent と _ga* の Cookie）を起動時に消すこと
test('clears leftovers of the old consent UI and Google Analytics', async ({ page, context, baseURL }) => {
  const { hostname } = new URL(baseURL)
  await context.addCookies([
    { name: '_ga', value: 'GA1.1.1.1', domain: hostname, path: '/' },
    { name: '_ga_PQ2HSYKKQF', value: 'GS1.1.1', domain: hostname, path: '/' }
  ])
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('seeded')) {
      sessionStorage.setItem('seeded', '1')
      localStorage.setItem('cookieConsent', 'accepted')
    }
  })

  await page.goto('/')
  await expect(page.locator('#app main')).not.toBeEmpty()
  expect(await page.evaluate(() => localStorage.getItem('cookieConsent'))).toBeNull()
  expect(await context.cookies()).toEqual([])
})

// 旧 /license は対応サービスのページの「ライセンス・帰属表示」へ移した。古いリンクで開いても辿り着けること
test('/license redirects to the license section of /services', async ({ page }) => {
  const res = await page.goto('/license')
  expect(res.status()).toBe(200)
  await expect(page).toHaveURL(/\/services#license$/)
  await expect(page.locator('#license')).toBeVisible()
})

// 使い方のページに、iPhone・iPad 向けのショートカット（iCloud のリンク）への案内があること。
// リンクを開くまでは iCloud へリクエストを出さない（上の「外へリクエストを出さない」と両立する）
test('howto links to the iOS shortcut', async ({ page }) => {
  await page.goto('/howto#ios')
  const link = page.getByRole('link', { name: 'Add the Shortcut' })
  await expect(link).toHaveAttribute('href', /^https:\/\/www\.icloud\.com\/shortcuts\/[0-9a-f]{32}$/)
  await expect(link).toHaveAttribute('target', '_blank')
})

// PWA の manifest が manifest の型で返り、Android の共有メニューに出るための share_target を持つこと。
// index.html から参照しているアイコン・OG 画像が実在すること（以前はファイルが無く 404 だった）
test('manifest and icons are served', async ({ page, request }) => {
  const res = await request.get('/manifest.webmanifest')
  expect(res.status()).toBe(200)
  expect(res.headers()['content-type']).toContain('application/manifest+json')
  const manifest = await res.json()
  expect(manifest.share_target).toEqual({
    action: '/share',
    method: 'GET',
    enctype: 'application/x-www-form-urlencoded',
    params: { title: 'title', text: 'text', url: 'url' }
  })

  await page.goto('/')
  const head = await page.evaluate(() => [
    ...[...document.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"], link[rel="manifest"]')].map((l) => l.getAttribute('href')),
    ...[...document.querySelectorAll('meta[property="og:image"], meta[name="twitter:image"]')].map((m) => new URL(m.content).pathname)
  ])
  const paths = [...new Set([...head, ...manifest.icons.map((i) => i.src)])]
  expect(paths.length).toBeGreaterThanOrEqual(7)
  for (const path of paths) {
    const r = await request.get(path)
    expect(r.status(), path).toBe(200)
  }
})

// 言語のプルダウンの矢印は、プルダウンの中に収まる。フッターでは列の幅いっぱいの箱に入るので、
// 箱の右端に置くとはみ出していた
test('the language menus keep their arrows inside', async ({ page }) => {
  await page.goto('/')
  for (const where of ['header', 'footer']) {
    const select = await page.locator(`${where} select`).boundingBox()
    const arrow = await page.locator(`${where} select + div svg`).boundingBox()
    expect(arrow.x + arrow.width, where).toBeLessThanOrEqual(select.x + select.width)
  }
})
