import { test, expect, FAKE_API } from './fixtures.mjs'

// 共有リンク（/share?i=...&a=1）から、API でサーバーの種類を引いて、共有先の画面へ自動で移ること。
// パラメータは使い方のページ（HowToPage.vue）の例と同じ形。
test('auto-redirects to the Mastodon share page', async ({ page, request }) => {
  const navigation = page.waitForRequest(
    (r) => r.isNavigationRequest() && new URL(r.url()).hostname === 'mastodon.example'
  )
  await page.goto('/share?i=mastodon.example&t=Hello%20AnyPost&s=https://example.com/&v=unlisted&a=1')

  const url = new URL((await navigation).url())
  expect(`${url.origin}${url.pathname}`).toBe('https://mastodon.example/share')
  expect(Object.fromEntries(url.searchParams)).toEqual({
    text: 'Hello AnyPost',
    url: 'https://example.com/',
    visibility: 'unlisted'
  })

  // nginx の /api プロキシが、パスを変えずに API へ渡していること
  const received = await (await request.get(`${FAKE_API}/__requests`)).json()
  expect(received).toContainEqual({ method: 'GET', url: '/api/v2/instances/mastodon.example' })
})

// スマホのキーボードは先頭を大文字にする。サーバー名は大文字・小文字を区別せず、小文字にそろえて
// API に問い合わせ、共有先の URL を作り、記憶すること
test('lowercases a capitalized server name', async ({ page, request }) => {
  const navigation = page.waitForRequest(
    (r) => r.isNavigationRequest() && new URL(r.url()).hostname === 'mastodon.example'
  )
  await page.goto('/share?i=Mastodon.Example&t=Hello&a=1')

  const url = new URL((await navigation).url())
  // 移り先（mastodon.example）は存在せず、遅れて届くエラーの画面が次の goto を割り込むので、すぐに戻る
  await page.goto('/share')
  expect(`${url.origin}${url.pathname}`).toBe('https://mastodon.example/share')
  await expect(page.locator('option', { hasText: 'mastodon.example (previously used)' })).toBeAttached()

  const received = await (await request.get(`${FAKE_API}/__requests`)).json()
  expect(received).toContainEqual({ method: 'GET', url: '/api/v2/instances/mastodon.example' })
  expect(received).not.toContainEqual({ method: 'GET', url: '/api/v2/instances/Mastodon.Example' })
})

// サーバー名の代わりにハンドルやプロフィールの URL を渡されても、ホスト名を取り出して API に問い合わせ、
// 共有先の URL を作り、記憶すること。API はハンドルを受け付けるが、そのまま使うと共有先が
// https://%40alice@mastodon.example/share になる
const SERVER_NAME_FORMS = [
  { name: 'a handle', i: '@alice@mastodon.example' },
  { name: 'a profile URL', i: 'https://mastodon.example/@alice' },
  { name: 'fullwidth characters', i: '＠alice＠ｍａｓｔｏｄｏｎ．ｅｘａｍｐｌｅ' }
]

for (const { name, i } of SERVER_NAME_FORMS) {
  test(`takes the server from ${name}`, async ({ page, request }) => {
    const navigation = page.waitForRequest(
      (r) => r.isNavigationRequest() && new URL(r.url()).hostname === 'mastodon.example'
    )
    await page.goto(`/share?i=${encodeURIComponent(i)}&t=Hello&a=1`)

    const url = new URL((await navigation).url())
    await page.goto('/share')
    expect(url.username).toBe('')
    expect(`${url.origin}${url.pathname}`).toBe('https://mastodon.example/share')
    await expect(page.locator('option', { hasText: 'mastodon.example (previously used)' })).toBeAttached()

    const received = await (await request.get(`${FAKE_API}/__requests`)).json()
    expect(received.filter((r) => r.url.startsWith('/api/v2/instances/') && r.url.includes('alice'))).toEqual([])
  })
}

// ドットの無い別名（bluesky など）は、web で弾かずに API に聞いて、その共有先へ移ること
test('takes a service alias without a dot', async ({ page, request }) => {
  const navigation = page.waitForRequest(
    (r) => r.isNavigationRequest() && new URL(r.url()).hostname === 'bsky.app'
  )
  await page.goto('/share?i=Bluesky&t=Hello&a=1')

  const url = new URL((await navigation).url())
  expect(`${url.origin}${url.pathname}`).toBe('https://bsky.app/intent/compose')

  const received = await (await request.get(`${FAKE_API}/__requests`)).json()
  expect(received).toContainEqual({ method: 'GET', url: '/api/v2/instances/bluesky' })
})

// 別名でないドットの無い名前は、API の unresolvable で「サーバー名が不正」と出すこと
test('shows invalid for a name without a dot that is not an alias', async ({ page }) => {
  await page.goto('/share?i=mastodon&a=1')
  await expect(page.getByText('The server name you entered is invalid.')).toBeVisible()
})

// 入力欄に貼ったハンドルは、フォーカスが外れたらホスト名に書き換えて見せること
test('rewrites a pasted handle to the server name on blur', async ({ page }) => {
  await page.goto('/share')
  const input = page.locator('#instance-name')
  await input.fill('@Alice@Mastodon.Example')
  await input.blur()
  await expect(input).toHaveValue('mastodon.example')
  await expect(page.getByText('Platform Type: mastodon')).toBeVisible()
})

// サーバー名の入力欄で、スマホのキーボードが先頭の大文字化・自動修正をしないこと
test('server name input turns off phone keyboard corrections', async ({ page }) => {
  await page.goto('/share')
  const input = page.locator('#instance-name')
  await expect(input).toHaveAttribute('autocapitalize', 'off')
  await expect(input).toHaveAttribute('autocorrect', 'off')
  await expect(input).toHaveAttribute('spellcheck', 'false')
  await expect(input).toHaveAttribute('inputmode', 'url')
})

// 共有先ごとの URL の組み立て。本文の欄しかない共有先へは、URL を本文の後ろに付けて渡す
const SHARE = 't=Hello%20AnyPost&s=https://example.com/&a=1'
const REDIRECTS = [
  {
    server: 'akkoma.example',
    target: 'https://akkoma.example/',
    params: { message: 'Hello AnyPost https://example.com/' }
  },
  {
    server: 'linkedin.com',
    target: 'https://www.linkedin.com/sharing/share-offsite/',
    params: { url: 'https://example.com/' }
  },
  {
    server: 'bsky.app',
    target: 'https://bsky.app/intent/compose',
    params: { text: 'Hello AnyPost https://example.com/' }
  },
  {
    server: 'wa.me',
    target: 'https://wa.me/',
    params: { text: 'Hello AnyPost https://example.com/' }
  },
  {
    server: 'hubzilla.example',
    target: 'https://hubzilla.example/rpost',
    params: { f: '', body: 'Hello AnyPost', url: 'https://example.com/' }
  },
  {
    server: 'snac.example',
    target: 'https://snac.example/share',
    params: { text: 'Hello AnyPost', url: 'https://example.com/' }
  },
  {
    server: 'piefed.example',
    target: 'https://piefed.example/share',
    params: { url: 'https://example.com/', title: 'Hello AnyPost' }
  },
  {
    server: 'iceshrimp.example',
    target: 'https://iceshrimp.example/share',
    params: { text: 'Hello AnyPost https://example.com/' }
  },
  {
    server: 'tumblr.com',
    target: 'https://www.tumblr.com/widgets/share/tool',
    params: { posttype: 'link', canonicalUrl: 'https://example.com/', caption: 'Hello AnyPost' }
  },
  {
    server: 'taittsuu.com',
    target: 'https://taittsuu.com/share',
    params: { text: 'Hello AnyPost https://example.com/' }
  }
]

for (const { server, target, params } of REDIRECTS) {
  test(`builds the share URL for ${server}`, async ({ page }) => {
    const { hostname } = new URL(target)
    const navigation = page.waitForRequest(
      (r) => r.isNavigationRequest() && new URL(r.url()).hostname === hostname
    )
    await page.goto(`/share?i=${server}&${SHARE}`)

    const url = new URL((await navigation).url())
    expect(`${url.origin}${url.pathname}`).toBe(target)
    expect(Object.fromEntries(url.searchParams)).toEqual(params)
  })
}

// API が種類を返しても、共有先の画面が無いもの（GoToSocial など）は「対応していない」と出すこと
test('shows unsupported for a recognized server without a share page', async ({ page }) => {
  await page.goto('/share?i=gotosocial.example&a=1')
  await expect(page.getByText('This server is not supported.')).toBeVisible()
  await expect(page.getByText('(gotosocial)')).toBeVisible()
})

// API が 404（nodeinfo が無い）を返すサーバーは、遷移せずに「対応していない」と出すこと
test('shows unsupported for an unknown server', async ({ page }) => {
  await page.goto('/share?i=unknown.example&a=1')
  await expect(page.getByText('This server is not supported.')).toBeVisible()
})

// 同じ 404 でも、ドメインが引けない（unresolvable）ときは「サーバー名が不正」と出すこと。
// エラーは HTTP ステータスではなく error.code で見分けている
test('shows invalid for a domain that does not resolve', async ({ page }) => {
  await page.goto('/share?i=unresolvable.example&a=1')
  await expect(page.getByText('The server name you entered is invalid.')).toBeVisible()
})

// 相手のサーバーに届かない（upstream_unavailable, 503）ときは「サービスがダウンしている」と出すこと
test('shows service down when the server cannot be reached', async ({ page }) => {
  await page.goto('/share?i=down.example&a=1')
  await expect(page.getByText('The service is currently down.')).toBeVisible()
})

// 投稿したサーバーを、同意を求めずにブラウザへ記憶し、次に共有画面を開いたとき候補に出すこと
// （Cookie の同意 UI は無い。プライバシーポリシーの「ブラウザ内の保存領域」の lastUsedServer）
test('remembers the last used server without asking', async ({ page }) => {
  const navigation = page.waitForRequest(
    (r) => r.isNavigationRequest() && new URL(r.url()).hostname === 'mastodon.example'
  )
  await page.goto('/share?i=mastodon.example&a=1')
  await navigation

  await page.goto('/share')
  await expect(page.locator('option', { hasText: 'mastodon.example (previously used)' })).toBeAttached()
  await expect(page.getByRole('button', { name: 'Clear server history' })).toBeVisible()
})

// 「対応サービス一覧」はページへ移らずにポップアップで開き、「See more」で対応サービスのページへ移ること
test('shows supported services in a dialog, with a link to the full page', async ({ page }) => {
  await page.goto('/share')
  const opener = page.getByRole('button', { name: 'list of supported services' })
  const dialog = page.getByRole('dialog', { name: 'Supported Services' })

  await opener.click()
  await expect(dialog).toBeVisible()
  await expect(dialog.getByText('Mastodon')).toBeVisible()
  await expect(page).toHaveURL(/\/share$/)

  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()

  await opener.click()
  await dialog.getByRole('link', { name: 'See more' }).click()
  await expect(page).toHaveURL(/\/services$/)
})

// Android の共有メニュー（share_target）から来たとき。アプリによって URL が text に入ってくるので、
// URL を URL の欄へ、残りの文（無ければ title）を本文へ振り分けること
const SHARE_TARGET = [
  {
    name: 'Chrome (title, URL in text)',
    query: 'title=Example%20Page&text=https%3A%2F%2Fexample.com%2Fa',
    text: 'Example Page',
    url: 'https://example.com/a'
  },
  {
    name: 'text with a URL at the end',
    query: 'text=Look%20at%20this%20https%3A%2F%2Fexample.com%2Fb',
    text: 'Look at this',
    url: 'https://example.com/b'
  },
  {
    name: 'url parameter',
    query: 'title=Example%20Page&text=Nice&url=https%3A%2F%2Fexample.com%2Fc',
    text: 'Nice',
    url: 'https://example.com/c'
  }
]

for (const { name, query, text, url } of SHARE_TARGET) {
  test(`fills the form from the share menu: ${name}`, async ({ page }) => {
    await page.goto(`/share?${query}`)
    await expect(page.locator('#post-text')).toHaveValue(text)
    await expect(page.locator('#post-url')).toHaveValue(url)
  })
}
// 「ほかのアプリで共有」は、Web Share API がある端末で本文か URL があるときだけ出て、
// 押すと本文と URL を OS の共有シート（navigator.share）に渡すこと
test('shares the text and URL with other apps via the share sheet', async ({ page }) => {
  await page.addInitScript(() => {
    window.__shared = []
    Navigator.prototype.share = async function (data) { window.__shared.push(data) }
  })
  await page.goto('/share?t=Hello%20AnyPost&s=https://example.com/')
  await page.getByRole('button', { name: 'Share with other apps' }).click()
  expect(await page.evaluate(() => window.__shared)).toEqual([{ text: 'Hello AnyPost', url: 'https://example.com/' }])
})

test('hides "share with other apps" without the Web Share API or anything to share', async ({ page }) => {
  await page.addInitScript(() => { Navigator.prototype.share = async () => {} })
  await page.goto('/share')
  await expect(page.getByRole('button', { name: 'Share with other apps' })).toHaveCount(0)

  await page.addInitScript(() => { delete Navigator.prototype.share })
  await page.goto('/share?t=Hello%20AnyPost')
  await expect(page.locator('#post-text')).toHaveValue('Hello AnyPost')
  await expect(page.getByRole('button', { name: 'Share with other apps' })).toHaveCount(0)
})

// 本文の下に、共有先の上限に対する文字数を出すこと。URL・ハッシュタグも数え方は共有先に合わせ、
// 超えたら赤くする（投稿は止めない）
const LONG_URL = `https://example.com/${'a'.repeat(80)}`

test('counts characters against the server limit, URLs as 23 on Mastodon', async ({ page }) => {
  await page.goto(`/share?i=mastodon.example&t=${'a'.repeat(470)}&s=${encodeURIComponent(LONG_URL)}`)
  const counter = page.getByTestId('character-count')
  // 470 + space + 23
  await expect(counter).toHaveText('494 / 500')
  await expect(counter).not.toHaveClass(/text-red/)

  await page.locator('#post-text').fill('a'.repeat(480))
  await expect(counter).toHaveText('504 / 500')
  await expect(counter).toHaveClass(/text-red/)
  await expect(page.getByRole('button', { name: /Post/ }).first()).toBeEnabled()
})

const COUNTS = [
  // あいう (2 each) + space + URL (23) + space + #foo
  { name: 'X: CJK counts 2, with the hashtags', query: 'i=x.com&t=あいう&h=foo', text: '35 / 280' },
  // Bluesky shortens links, so the URL is not counted
  { name: 'Bluesky: URLs are not counted', query: 'i=bsky.app&t=Hello', text: '5 / 300' },
  // あいう (2 each) + space + the URL at its full length (100)
  { name: 'タイッツー: CJK counts 2, URLs in full', query: 'i=taittsuu.com&t=あいう', text: '107 / 280' }
]

for (const { name, query, text } of COUNTS) {
  test(`counts characters for ${name}`, async ({ page }) => {
    await page.goto(`/share?${query}&s=${encodeURIComponent(LONG_URL)}`)
    await expect(page.getByTestId('character-count')).toHaveText(text)
  })
}

// 上限が分からない・本文が無い共有先では出さないこと
test('shows no character count where there is no limit or no text', async ({ page }) => {
  await page.goto('/share?i=linkedin.com&t=Hello')
  await expect(page.getByText('Platform Type: linkedin')).toBeVisible()
  await expect(page.getByTestId('character-count')).toHaveCount(0)

  await page.goto('/share?i=tumblr.com&t=Hello')
  await expect(page.getByText('Platform Type: tumblr')).toBeVisible()
  await expect(page.getByTestId('character-count')).toHaveCount(0)
})
