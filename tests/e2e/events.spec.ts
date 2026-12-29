import { expect, test, type APIRequestContext, type Page } from '@playwright/test'

// Runs on an empty English site with the events plugin installed by scripts/test-plugin.sh. It starts turned off, as in WordPress.
test.describe.configure({ mode: 'serial' })
test.use({ locale: 'en-US' })
const headers = { Origin: process.env.SITE_URL || 'http://localhost:3000' }
const shot = async (page: Page, name: string) => { if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${name}.png`, fullPage: true }) }
const text = (request: APIRequestContext, path: string) => async () => (await request.get(path)).text()
const status = (request: APIRequestContext, path: string) => async () => (await request.get(path)).status()

let page: Page
let id = 0
test.beforeAll(async ({ browser }) => {
  page = await browser.newPage({ locale: 'en-US' })
  page.on('dialog', (d) => d.accept())
})
test.afterAll(() => page.close())

test('an installed plugin is off, and invisible, until a manager turns it on', async ({ request }) => {
  await page.goto('/admin')
  await expect(page).toHaveURL(/create-first-user/)
  for (const [name, value] of [['email', 'a@example.com'], ['password', 'correct-horse-1'], ['confirm-password', 'correct-horse-1'], ['name', 'Dana']]) await page.locator(`input[name="${name}"]`).fill(value)
  const dashboard = page.getByRole('heading', { name: 'Dashboard' })
  await expect(async () => {
    if (!(await dashboard.isVisible())) await page.locator('button[type="submit"]').click({ timeout: 1000 })
    await expect(dashboard).toBeVisible({ timeout: 4000 })
  }).toPass({ timeout: 30_000 })
  const nav = page.getByRole('navigation', { name: 'Site management' })
  await expect(nav.getByRole('link', { name: 'Events' })).toHaveCount(0)
  expect(await status(request, '/events')()).toBe(404)
  expect(await status(request, '/api/events')()).toBe(403)
  expect(await status(request, '/api/plugins/events/calendar/1')()).toBe(404)
  await page.goto('/admin/plugins')
  const row = page.getByRole('row', { name: /Events with a date/ })
  await expect(row).toContainText('By word-next')
  await row.getByRole('button', { name: 'Turn on' }).click()
  await expect(page.locator('.wn-notice')).toContainText('"Events" is on.')
  await expect(nav.getByRole('link', { name: 'Events' }).first()).toBeVisible()
  await shot(page, 'plugins-en')
  await expect.poll(status(request, '/events')).toBe(200)
})

test('an event is written in the editor, with a time, and gets its own page', async ({ request }) => {
  const start = new Date(Date.now() + 5 * 86_400_000)
  start.setHours(18, 30, 0, 0)
  const local = new Date(start.getTime() - start.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
  await page.goto('/admin/collections/events/create')
  await page.getByLabel('Title', { exact: true }).first().fill('Open evening')
  await page.getByLabel('Starts').fill(local)
  await page.getByLabel('Place').fill('Main hall; second floor')
  await page.getByLabel('Sign-up link').fill('https://example.com/join')
  await page.locator('.wn-tiles').getByRole('button', { name: 'Text' }).click()
  await page.frameLocator('iframe').locator('[data-wn-richtext]').click()
  await page.keyboard.type('Bring a friend.')
  await shot(page, 'events-editor-en')
  await page.getByRole('button', { name: 'Publish', exact: true }).click()
  await expect(page).toHaveURL(/events\/\d+$/)
  id = Number(page.url().match(/(\d+)$/)![1])
  const saved = await (await page.request.get(`/api/events/${id}`)).json()
  expect(saved.startsAt).toBe(start.toISOString())
  await expect.poll(status(request, '/events/open-evening')).toBe(200)
  const visitor = await page.context().browser()!.newPage()
  await visitor.goto('/events/open-evening')
  await expect(visitor.getByText('Main hall; second floor')).toBeVisible()
  await expect(visitor.getByText('Bring a friend.')).toBeVisible()
  await expect(visitor.getByRole('link', { name: 'Sign up' })).toHaveAttribute('href', 'https://example.com/join')
  await shot(visitor, 'event-en')
  await visitor.goto('/events')
  await expect(visitor.getByRole('heading', { name: 'Open evening' })).toBeVisible()
  await visitor.close()
  expect(await text(request, '/sitemap.xml')()).toContain('/events/open-evening')
})

test('the calendar file is valid and gives away no drafts', async ({ request }) => {
  const res = await request.get(`/api/plugins/events/calendar/${id}`)
  expect(res.headers()['content-type']).toContain('text/calendar')
  const body = await res.text()
  expect(body).toContain('SUMMARY:Open evening\r\n')
  expect(body).toContain('LOCATION:Main hall\\; second floor\r\n')
  const draft = await (await page.request.post('/api/events?draft=true', { headers, data: { title: 'Secret', startsAt: new Date().toISOString(), _status: 'draft' } })).json()
  expect(await status(request, `/api/plugins/events/calendar/${draft.doc.id}`)()).toBe(404)
  expect(await status(request, '/api/plugins/events/calendar/x')()).toBe(404)
})

test('the block shows only what is coming', async ({ request }) => {
  await page.request.post('/api/events', { headers, data: { title: 'Last year', startsAt: '2020-01-01T10:00:00.000Z', _status: 'published' } })
  await page.request.post('/api/pages', { headers, data: { title: 'What is on', _status: 'published', layout: [{ blockType: 'upcoming-events', title: 'Soon', count: 5 }] } })
  await expect.poll(text(request, '/what-is-on')).toContain('Open evening')
  expect(await text(request, '/what-is-on')()).not.toContain('Last year')
  expect(await text(request, '/events')()).toContain('Last year')
})

test('settings are for managers only: an author cannot read them', async ({ browser }) => {
  expect((await page.request.post('/api/globals/module-events', { headers, data: { signUpLabel: 'Save my seat' } })).ok()).toBe(true)
  await page.request.post('/api/users', { headers, data: { email: 'b@example.com', password: 'correct-horse-2', name: 'Avi', role: 'author' } })
  const context = await browser.newContext()
  expect((await context.request.post('/api/users/login', { headers, data: { email: 'b@example.com', password: 'correct-horse-2' } })).ok()).toBe(true)
  expect((await context.request.get('/api/globals/module-events', { headers })).status()).toBe(403)
  await context.close()
  await expect.poll(text(page.request, '/events/open-evening')).toContain('Save my seat')
})

test('turned off again, everything disappears and nothing is lost', async ({ request }) => {
  const set = (events: boolean) => page.request.post('/api/globals/module-state', { headers, data: { state: { forms: true, whatsapp: false, events } } })
  await set(false)
  await expect.poll(status(request, '/events/open-evening')).toBe(404)
  await expect.poll(text(request, '/what-is-on')).not.toContain('Open evening')
  expect(await text(request, '/sitemap.xml')()).not.toContain('/events')
  expect(await status(request, '/api/events')()).toBe(403)
  await set(true)
  await expect.poll(status(request, '/events/open-evening')).toBe(200)
})
