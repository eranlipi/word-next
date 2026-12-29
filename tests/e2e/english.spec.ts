import { expect, test, type FrameLocator, type Page } from '@playwright/test'

// Runs on an empty site created with "--lang en". The Hebrew story in site.spec.ts covers the features; this one covers the language.
test.describe.configure({ mode: 'serial' })
test.use({ locale: 'en-US' })

const ADMIN = { email: 'admin@example.com', password: 'correct-horse-1' }
const headers = { Origin: process.env.SITE_URL || 'http://localhost:3000' }
const shot = async (page: Page, name: string) => { if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${name}.png` }) }

let page: Page
let canvas: FrameLocator
test.beforeAll(async ({ browser }) => {
  page = await browser.newPage({ locale: 'en-US' })
  page.on('pageerror', (e) => { throw new Error(`Browser error: ${e.message}`) })
  page.on('dialog', (d) => d.accept())
  canvas = page.frameLocator('iframe')
})
test.afterAll(() => page.close())

/** Hebrew letters anywhere on the screen, including labels only screen readers get. The language switch itself is allowed. */
const hebrewOn = (p: Page) => p.evaluate(() => {
  const found: string[] = []
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('[lang="he"], script, style')) continue
    const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent)
    for (const text of [...own, ...['aria-label', 'title', 'placeholder', 'value'].map((a) => el.getAttribute(a))]) if (text && /[\u05d0-\u05ea]/.test(text)) found.push(text.trim())
  }
  return found
})

test('the first manager signs up in English, left to right', async () => {
  await page.goto('/admin')
  await expect(page).toHaveURL(/create-first-user/)
  for (const [name, value] of [['email', ADMIN.email], ['password', ADMIN.password], ['confirm-password', ADMIN.password], ['name', 'Dana']]) await page.locator(`input[name="${name}"]`).fill(value)
  expect(await hebrewOn(page)).toEqual([])
  const dashboard = page.getByRole('heading', { name: 'Dashboard' })
  await expect(async () => {
    if (!(await dashboard.isVisible())) await page.locator('button[type="submit"]').click({ timeout: 1000 })
    await expect(dashboard).toBeVisible({ timeout: 4000 })
  }).toPass({ timeout: 30_000 })
  await expect(page.locator('html')).toHaveAttribute('dir', /ltr/i)
  await shot(page, 'en-01-dashboard')
})

test('a page is built and published, with English sample text', async ({ request }) => {
  await page.goto('/admin/collections/pages/create')
  await page.getByLabel('Title', { exact: true }).first().fill('About us')
  await page.locator('.wn-tiles').getByRole('button', { name: 'Hero' }).click()
  await canvas.getByRole('heading', { name: 'The headline of the page' }).click()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.type('Sites that are easy to run')
  await page.getByLabel('Search blocks').fill('CARD')
  await page.locator('.wn-tiles').getByRole('button', { name: 'Cards' }).click()
  await page.getByLabel('Search blocks').fill('')
  await canvas.getByRole('heading', { name: 'Second card' }).click()
  expect(await hebrewOn(page)).toEqual([])
  expect(await canvas.locator('body').innerText()).not.toMatch(/[א-ת]/)
  await shot(page, 'en-02-editor')
  await page.getByRole('button', { name: 'Publish', exact: true }).click()
  await expect(page).toHaveURL(/pages\/\d+$/)
  await expect(page.getByRole('status').filter({ hasText: 'Page published.' })).toBeVisible()
  await expect.poll(async () => (await request.get('/about-us')).text()).toContain('Sites that are easy to run')
  expect(await (await request.get('/about-us')).text()).toMatch(/<html[^>]*lang="en"[^>]*dir="ltr"/)
})

test('no screen of the admin has Hebrew left in it', async () => {
  await page.request.post('/api/posts?draft=true', { headers, data: { title: 'A draft', _status: 'draft' } })
  await page.request.post('/api/globals/module-state', { headers, data: { state: { forms: true, whatsapp: true } } })
  const list = ['posts', 'pages', 'media', 'categories', 'menus', 'users', 'form-submissions'].map((c) => `/admin/collections/${c}`)
  for (const path of ['/admin', ...list, '/admin/collections/menus/create', '/admin/collections/users/create', '/admin/collections/categories/create', '/admin/collections/posts/create', '/admin/globals/settings', '/admin/globals/appearance', '/admin/globals/module-whatsapp', '/admin/plugins', '/admin/collections/pages/1/versions', '/admin/account']) {
    await page.goto(path)
    await expect(page.locator('h1, .wn-editor__title, .doc-header__title').first()).toBeVisible()
    expect(await hebrewOn(page), path).toEqual([])
  }
  await page.goto('/admin/globals/settings')
  await expect(page.locator('#field-siteName')).toHaveValue('My site')
  await page.goto('/admin/collections/posts')
  await expect(page.getByRole('heading', { name: 'Posts' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Add post' })).toBeVisible()
  await shot(page, 'en-03-posts')
})

test('errors from the server are in English', async () => {
  const res = await page.request.post('/api/users', { headers, data: { email: 'x@example.com', password: 'short', name: 'X', role: 'author' } })
  expect(res.status()).toBe(400)
  expect(await res.text()).toContain('at least 10 characters')
})

test('one person switches the admin to Hebrew; the site stays in English', async ({ request, browser }) => {
  await page.goto('/admin')
  await page.getByText('Hello, Dana').click()
  await page.getByRole('button', { name: 'עברית' }).click()
  await expect(page.getByRole('heading', { name: 'לוח בקרה' })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('dir', /rtl/i)
  await page.goto('/admin/collections/pages/create')
  await page.locator('.wn-tiles').getByRole('button', { name: 'פתיח' }).click()
  // The admin is in Hebrew, but new content follows the site.
  await expect(canvas.getByRole('heading', { name: 'The headline of the page' })).toBeVisible()
  await shot(page, 'en-04-hebrew-admin')
  expect(await (await request.get('/about-us')).text()).toMatch(/<html[^>]*lang="en"/)
  const other = await browser.newPage({ locale: 'he-IL' })
  await other.goto('/admin/login')
  await expect(other.locator('html')).toHaveAttribute('lang', 'en')
  await other.close()
  await page.goto('/admin')
  await page.getByText('שלום, Dana').click()
  await page.getByRole('button', { name: 'English' }).click()
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()
})
