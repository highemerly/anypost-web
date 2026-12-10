import { test, expect } from './fixtures.mjs'

// 使い方のページ。「ページを共有する」「サイトにボタンを置く」のタブで分け、各タブの方法は1行ずつの一覧。
// スマホでも、最初の画面にタブとそのタブの方法が全部入ること
const SHARE_ROWS = ['iOS Shortcut', 'Android share menu', 'Bookmarklet']
const EMBED_ROWS = ['Use a ready-made button', 'Make your own button']

const row = (page, name) => page.getByRole('button', { name: new RegExp(`^${name.replace(/[/]/g, '\\/')}`) })

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true })

  test('every method fits in the first screen', async ({ page }) => {
    await page.goto('/howto')
    for (const name of SHARE_ROWS) await expect(row(page, name)).toBeInViewport({ ratio: 1 })

    await page.getByRole('tab', { name: 'Add a button to your site' }).click()
    for (const name of EMBED_ROWS) await expect(row(page, name)).toBeInViewport({ ratio: 1 })
  })
})

test('a row opens its details, one at a time, and the hash follows', async ({ page }) => {
  await page.goto('/howto')
  await expect(page.getByRole('tab', { name: 'Share a page' })).toHaveAttribute('aria-selected', 'true')

  await row(page, 'Android share menu').click()
  await expect(row(page, 'Android share menu')).toHaveAttribute('aria-expanded', 'true')
  await expect(page).toHaveURL(/#android$/)

  await row(page, 'Bookmarklet').click()
  await expect(row(page, 'Android share menu')).toHaveAttribute('aria-expanded', 'false')
  await expect(page.locator('#bookmarklet-code')).toBeVisible()
  await expect(page).toHaveURL(/#bookmarklet$/)
})

test('a hash opens that tab and method', async ({ page }) => {
  await page.goto('/howto#link')
  await expect(page.getByRole('tab', { name: 'Add a button to your site' })).toHaveAttribute('aria-selected', 'true')
  await expect(row(page, 'Make your own button')).toHaveAttribute('aria-expanded', 'true')
  await expect(page.getByRole('cell', { name: 'mastodon.social' })).toBeVisible()
})

// ページを共有する方法は、手順を「インストール手順（事前準備）」と「共有する手順」に分けて書く
for (const key of ['ios', 'android', 'bookmarklet']) {
  test(`${key} splits its steps into setup and sharing`, async ({ page }) => {
    await page.goto(`/howto#${key}`)
    const detail = page.locator(`#detail-${key}`)
    await expect(detail.getByRole('heading', { level: 3 })).toHaveText(['1 Install (one-time setup)', '2 How to share'])
    await expect(detail.locator('ol > li').first()).toBeVisible()
  })
}

// 「そのまま使う」の行は置かず、下の「Try It Now」ボタンの横で、貼り付けて試せることを伝える
test('the try-it button says you can paste a URL or text', async ({ page }) => {
  await page.goto('/howto')
  await expect(page.getByText('No setup needed: paste a URL or some text and give it a try.')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Try It Now' })).toHaveAttribute('href', '/share')
})

// 対応サービスは、タブの説明文の中の「Mastodon や Misskey など」から、共有ページと同じポップアップで見られる（ページは移らない）
test('the supported services open in a dialog', async ({ page }) => {
  await page.goto('/howto')
  await page.getByRole('link', { name: 'Mastodon, Misskey and more' }).click()
  const dialog = page.getByRole('dialog', { name: 'Supported Services' })
  await expect(dialog.getByText('Mastodon')).toBeVisible()
  await expect(page).toHaveURL(/\/howto$/)
})

// 標準ボタンのデザイン。「一般」「投稿先（文字）」「投稿先（ロゴ）」の組に分けて、この順に並ぶ
test('the ready-made buttons come in three groups, in this order', async ({ page }) => {
  await page.goto('/howto#button')
  await expect(page.getByRole('radio').locator('p.font-medium')).toHaveText([
    'Blue',
    'Orange Glow',
    'Compact',
    'Blue Motion',
    'White',
    'Black',
    'Pink Parade'
  ])
})

// 文字の入るボタンは、文字を変えられる。初めから画面の言語の「Share」（アイコンつきは「Share!」）が入っている。
// HTML として貼られるのでエスケープする
test('the text on a button can be changed', async ({ page }) => {
  await page.goto('/howto#button')
  const code = page.locator('#button-code')
  const label = page.getByLabel('Button text')
  await expect(label).toHaveValue('Share')
  await expect(code).toHaveValue(/>Share<\/div>/)

  await page.getByRole('radio').filter({ hasText: 'Compact' }).click()
  await label.fill('シェア <b>')
  await expect(code).toHaveValue(/>シェア &lt;b&gt;<\/span>/)

  // the icon buttons have their own text
  await page.getByRole('radio').filter({ hasText: 'White' }).click()
  await expect(label).toHaveValue('Share!')
  await expect(code).toHaveValue(/>Share!<\/div>/)

  // the icon bar has no text
  await page.getByRole('radio').filter({ hasText: 'Pink Parade' }).click()
  await expect(label).toBeHidden()
})

// 日本語の画面では、ボタンの文字の既定も日本語になる
test.describe('in Japanese', () => {
  test.use({ locale: 'ja-JP' })

  test('the buttons say シェア', async ({ page }) => {
    await page.goto('/howto#button')
    await expect(page.getByLabel('ボタンの文字')).toHaveValue('シェア')
    await expect(page.locator('#button-code')).toHaveValue(/font-size: 20px;[^>]*>.*>シェア<\/div>/)
    await page.getByRole('radio').filter({ hasText: 'ホワイト' }).click()
    await expect(page.locator('#button-code')).toHaveValue(/>シェア！<\/div>/)
  })
})

// アイコンのボタンは、表示するアイコンを選べる。押した順に足され、もう一度押すと外れる
test('the icon bar shows the icons you pick', async ({ page }) => {
  await page.goto('/howto#button')
  await page.getByRole('radio').filter({ hasText: 'Pink Parade' }).click()
  const code = page.locator('#button-code')
  await expect(code).toHaveValue(/M18\.244 2\.25/)

  await page.getByRole('button', { name: 'LINE', exact: true }).click()
  await page.getByRole('button', { name: 'X', exact: true }).click()
  await expect(page.getByRole('button', { name: 'LINE', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('button', { name: 'X', exact: true })).toHaveAttribute('aria-pressed', 'false')
  await expect(code).toHaveValue(/M19\.365 9\.863/)
  await expect(code).not.toHaveValue(/M18\.244 2\.25/)
})

// 作者名の表示が要るロゴ（Misskey・Lemmy・Pleroma）は、選んだときだけコードの先頭にコメントで入る。
// 色を変えられない Facebook・WhatsApp は既定に入れない。ロゴの組には商標の注意書きがある
test('the logo buttons credit the logos that need it', async ({ page }) => {
  await page.goto('/howto#button')
  await expect(page.getByText('The logos are trademarks of their services.')).toBeVisible()
  await expect(page.getByRole('link', { name: 'License & Attribution', exact: true })).toHaveAttribute('href', '/services#license')

  await page.getByRole('radio').filter({ hasText: 'Pink Parade' }).click()
  const code = page.locator('#button-code')
  await expect(code).toHaveValue(/^<!-- Misskey logo by Misskey Project, CC BY-SA 4\.0 \(https:\/\/creativecommons\.org\/licenses\/by-sa\/4\.0\/\) -->\n<div/)
  for (const name of ['Facebook', 'WhatsApp']) {
    await expect(page.getByRole('button', { name, exact: true })).toHaveAttribute('aria-pressed', 'false')
  }

  await page.getByRole('button', { name: 'Misskey', exact: true }).click()
  await expect(code).not.toHaveValue(/<!--/)
  await page.getByRole('button', { name: 'Lemmy', exact: true }).click()
  await expect(code).toHaveValue(/^<!-- Lemmy logo by Andy Cuccaro, CC BY-SA 4\.0/)
})

// ブックマークレットは1つ。サーバー名を入れると、そのサーバーへ自動で進む形（i=...&a=1）になる
test('the bookmarklet adds the server only when one is entered', async ({ page }) => {
  await page.goto('/howto#bookmarklet')
  const code = page.locator('#bookmarklet-code')
  await expect(code).toHaveValue(/\/share\?s='\+encodeURIComponent\(location\.href\)\+'&t='\+encodeURIComponent\(document\.title\), ''/)
  await expect(code).not.toHaveValue(/&i=/)

  await page.locator('#server-input').fill('Mastodon.Social')
  await expect(code).toHaveValue(/encodeURIComponent\(document\.title\)\+'&i=mastodon\.social&a=1', ''/)
})

// いま使っている端末の方法に「おすすめ」が付く（並び順は変えない）
const DEVICES = [
  ['iPhone', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1', 'iOS Shortcut'],
  ['Android', 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36', 'Android share menu'],
  ['a PC', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36', 'Bookmarklet']
]

for (const [device, userAgent, name] of DEVICES) {
  test.describe(`on ${device}`, () => {
    test.use({ userAgent })

    test(`recommends "${name}"`, async ({ page }) => {
      await page.goto('/howto')
      await expect(row(page, name)).toContainText('Recommended')
      await expect(page.getByText('Recommended', { exact: true })).toHaveCount(1)
    })
  })
}
