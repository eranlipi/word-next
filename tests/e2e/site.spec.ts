import { expect, test, type APIRequestContext, type FrameLocator, type Page } from '@playwright/test'
import sharp from 'sharp'
import { fakeSmtp } from '../smtp'

// One story, in order, on an empty database: set up the site, write, publish, and check who may do what.
test.describe.configure({ mode: 'serial' })

// Browsers send Origin with every write. The server refuses signed-in writes without it.
const headers = { Origin: process.env.SITE_URL || 'http://localhost:3000' }
const ADMIN = { email: 'admin@example.com', password: 'correct-horse-1' }
const AUTHOR = { email: 'author@example.com', password: 'correct-horse-2' }
const has = (request: APIRequestContext, path: string, text: string) => async () => (await (await request.get(encodeURI(path))).text()).includes(text)
const shot = async (page: Page, name: string) => { if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${name}.png` }) }

let page: Page
let canvas: FrameLocator
test.beforeAll(async ({ browser }) => {
  page = await browser.newPage()
  page.on('pageerror', (e) => { throw new Error(`Browser error: ${e.message}`) })
  page.on('dialog', (d) => d.accept())
  canvas = page.frameLocator('iframe')
})
test.afterAll(() => page.close())

const saved = (text: string) => expect(page.getByRole('status').filter({ hasText: text })).toBeVisible()
const addBlock = (name: string) => page.locator('.wn-tiles').getByRole('button', { name, exact: false }).first().click()

test('the first visitor to /admin creates the manager', async () => {
  await page.goto('/admin')
  await expect(page).toHaveURL(/create-first-user/)
  await page.locator('input[name="email"]').fill(ADMIN.email)
  await page.locator('input[name="password"]').fill(ADMIN.password)
  await page.locator('input[name="confirm-password"]').fill(ADMIN.password)
  await page.locator('input[name="name"]').fill('ערן')
  // Payload's form refuses a click in the first moments after it appears ("fix invalid fields") and accepts the next one.
  // No person is that fast, so the test clicks again instead of failing.
  const dashboard = page.getByRole('heading', { name: 'לוח בקרה' })
  await expect(async () => {
    if (!(await dashboard.isVisible())) await page.locator('button[type="submit"]').click({ timeout: 1000 })
    await expect(dashboard).toBeVisible({ timeout: 4000 })
  }).toPass({ timeout: 30_000 })
  await expect(page.locator('html')).toHaveAttribute('dir', /rtl/i)
  await expect(page.getByRole('navigation', { name: 'ניהול האתר' }).getByRole('link', { name: 'משתמשים' })).toBeVisible()
  await shot(page, '01-dashboard')
})

test('a page is built from blocks, edited in place and published', async () => {
  await page.goto('/admin/collections/pages/create')
  await page.getByLabel('כותרת', { exact: true }).first().fill('עמוד הבית')
  await addBlock('פתיח')
  await canvas.getByRole('heading', { name: 'הכותרת של העמוד' }).click()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.type('בונים אתרים שקל לנהל')
  await expect(page.getByRole('complementary', { name: 'הגדרות' }).getByLabel('כותרת *')).toHaveValue('בונים אתרים שקל לנהל')
  await page.getByLabel('טקסט הכפתור').fill('דברו איתנו')
  await page.getByLabel('קישור הכפתור').fill('javascript:alert(1)')
  await addBlock('כרטיסים')
  await addBlock('טקסט')
  await canvas.locator('[data-wn-richtext]').click()
  await page.keyboard.type('המחיר מתחיל ב-{{מחיר בסיס}} שקלים.')
  await page.keyboard.press('ControlOrMeta+a')
  await canvas.getByRole('button', { name: 'מודגש' }).dispatchEvent('mousedown')
  await expect(canvas.locator('.tiptap strong')).toBeVisible()
  await shot(page, '02-editor')
  await page.getByRole('button', { name: 'פרסום', exact: true }).click()
  await expect(page).toHaveURL(/pages\/\d+$/)
  // The message must still be there after the editor has moved to the page's own address.
  await page.waitForTimeout(1500)
  await saved('פורסם')
})

test('undo, move, duplicate and remove work on blocks', async () => {
  await page.reload()
  await expect(canvas.locator('.wn-block')).toHaveCount(3)
  await canvas.locator('.wn-block').nth(1).click({ position: { x: 5, y: 5 } })
  await canvas.getByRole('button', { name: 'שכפול' }).click()
  await expect(canvas.locator('.wn-block')).toHaveCount(4)
  await canvas.getByRole('button', { name: 'הזזה למעלה' }).click()
  await canvas.getByRole('button', { name: 'מחיקה' }).click()
  await expect(canvas.locator('.wn-block')).toHaveCount(3)
  await page.getByRole('button', { name: 'ביטול הפעולה האחרונה' }).click()
  await expect(canvas.locator('.wn-block')).toHaveCount(4)
  for (let i = 0; i < 2; i++) await page.getByRole('button', { name: 'ביטול הפעולה האחרונה' }).click()
  await expect(canvas.locator('.wn-block')).toHaveCount(3)
})

test('dragging a block from the list drops it where it was let go', async () => {
  await page.getByRole('button', { name: 'קריאה לפעולה' }).dragTo(page.locator('iframe'), { targetPosition: { x: 300, y: 20 } })
  await expect(canvas.locator('.wn-block').first()).toHaveAttribute('data-block', 'cta')
  await page.getByRole('button', { name: 'ביטול הפעולה האחרונה' }).click()
})

test('settings: home page, name and a shared price', async () => {
  page.once('dialog', () => {})
  await page.goto('/admin/globals/settings')
  await page.locator('#field-siteName').fill('סטודיו לדוגמה')
  await page.locator('#field-homepage input').fill('עמוד')
  await page.locator('.rs__option', { hasText: 'עמוד הבית' }).click()
  await page.getByRole('button', { name: 'ערכים משותפים' }).click()
  await page.getByRole('button', { name: /הוסף/ }).last().click()
  await page.locator('#field-values__0__key').fill('מחיר בסיס')
  await page.locator('#field-values__0__value').fill('1,250')
  await shot(page, '03-settings')
  await page.locator('#action-save').click()
  await expect(page.locator('.payload-toast-container')).toContainText(/עודכן|בהצלחה/)
})

test('visitors see the published page, with safe links and the shared price', async ({ browser }) => {
  const visitor = await browser.newPage()
  await visitor.goto('/')
  await expect(visitor.getByRole('heading', { level: 1 })).toHaveText('בונים אתרים שקל לנהל')
  await expect(visitor.getByText('המחיר מתחיל ב-1,250 שקלים.')).toBeVisible()
  await expect(visitor.getByRole('link', { name: 'דברו איתנו' })).toHaveAttribute('href', '#')
  await expect(visitor).toHaveTitle('סטודיו לדוגמה')
  if (process.env.SHOTS) await visitor.screenshot({ path: `${process.env.SHOTS}/04-site.png`, fullPage: true })
  expect((await visitor.goto('/editor-canvas'))!.status()).toBe(404)
  expect((await visitor.goto('/preview?path=/'))!.status()).toBe(401)
  await visitor.close()
})

test('a changed price reaches the page without a new deploy', async ({ request }) => {
  expect((await page.request.post('/api/globals/settings', { headers, data: { values: [{ key: 'מחיר בסיס', value: '1,400' }] } })).status()).toBe(200)
  await expect.poll(has(request, '/', '1,400')).toBe(true)
})

test('an image is uploaded and used', async () => {
  const image = await sharp({ create: { width: 1800, height: 1200, channels: 3, background: '#3d6b8f' } }).jpeg().toBuffer()
  await page.goto('/admin/collections/media')
  await page.locator('input[type="file"]').setInputFiles({ name: 'office.jpg', mimeType: 'image/jpeg', buffer: image })
  await saved('הועלה')
  await page.getByLabel('טקסט חלופי').fill('המשרד שלנו')
  await page.getByRole('button', { name: 'שמירה' }).click()
  await saved('נשמר')
  await shot(page, '05-media')
  await page.goto('/admin/collections/pages')
  await page.getByRole('link', { name: 'עמוד הבית' }).click()
  await canvas.locator('.wn-block').first().click({ position: { x: 5, y: 5 } })
  await page.getByRole('button', { name: 'בחירה מהמדיה' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'המשרד שלנו' }).click()
  await expect(canvas.getByRole('img', { name: 'המשרד שלנו' })).toBeVisible()
  await shot(page, '06-editor-image')
})

test('a draft of a published page stays hidden from visitors, and preview shows it', async ({ request }) => {
  await page.getByRole('button', { name: 'שמירת טיוטה' }).click()
  await saved('עדיין מוצגת הגרסה שפורסמה')
  expect(await has(request, '/', 'המשרד שלנו')()).toBe(false)
  const [tab] = await Promise.all([page.context().waitForEvent('page'), page.getByRole('button', { name: 'תצוגה מקדימה' }).click()])
  await expect(tab.getByText('תצוגה מקדימה. המבקרים')).toBeVisible()
  await expect(tab.getByRole('img', { name: 'המשרד שלנו' })).toBeVisible()
  await tab.getByRole('link', { name: 'יציאה' }).click()
  await expect(tab.getByText('תצוגה מקדימה. המבקרים')).toHaveCount(0)
  await tab.close()
  await page.getByRole('button', { name: 'עדכון', exact: true }).click()
  await saved('עודכן באתר')
  await expect.poll(has(request, '/', 'המשרד שלנו')).toBe(true)
})

test('a post with a new category appears in the blog and in the latest posts', async ({ request }) => {
  await page.goto('/admin/collections/posts/create')
  await page.getByLabel('כותרת', { exact: true }).first().fill('איך בוחרים ספק אתרים?')
  await page.getByLabel('קטגוריה חדשה').fill('מדריכים')
  await page.getByRole('group', { name: 'קטגוריות' }).getByRole('button', { name: 'הוספה' }).click()
  await expect(page.getByLabel('מדריכים')).toBeChecked()
  await addBlock('פוסטים אחרונים')
  await page.getByRole('button', { name: 'פרסום', exact: true }).click()
  await saved('פורסם')
  await expect(page.getByRole('tab', { name: 'פוסט' })).toBeVisible()
  await expect.poll(has(request, '/blog', 'איך בוחרים ספק אתרים?')).toBe(true)
  expect((await request.get(encodeURI('/blog/איך-בוחרים-ספק-אתרים'))).status()).toBe(200)
  expect(await has(request, '/blog/category/מדריכים', 'איך בוחרים')()).toBe(true)
  expect(await has(request, '/sitemap.xml', encodeURI('/blog/איך-בוחרים-ספק-אתרים'))()).toBe(true)
})

test('list screen: quick edit, bulk trash, restore and search', async () => {
  for (const title of ['פוסט שני', 'פוסט שלישי']) await page.request.post('/api/posts?draft=true', { headers, data: { title, _status: 'draft' } })
  await page.goto('/admin/collections/posts')
  await expect(page.getByRole('row')).toHaveCount(4)
  await expect(page.getByRole('row', { name: /ספק אתרים/ })).toContainText('ערן')
  await page.getByRole('row', { name: /פוסט שני/ }).hover()
  await shot(page, '07-posts')
  await page.getByRole('row', { name: /פוסט שני/ }).getByRole('button', { name: 'עריכה מהירה' }).click()
  await page.locator('.wn-quick').getByLabel('כותרת').fill('פוסט שני, בשם חדש')
  await page.locator('.wn-quick').getByRole('button', { name: 'עדכון' }).click()
  await expect(page.getByRole('link', { name: 'פוסט שני, בשם חדש' })).toBeVisible()
  await page.getByRole('checkbox', { name: 'בחירת פוסט שלישי' }).check()
  await page.getByLabel('פעולות מרובות').selectOption('trash')
  await page.getByRole('button', { name: 'החלה' }).click()
  await saved('בוצעה')
  await page.getByRole('button', { name: /אשפה \(1\)/ }).click()
  await page.getByRole('row', { name: /פוסט שלישי/ }).hover()
  await page.getByRole('button', { name: 'שחזור' }).click()
  await saved('שוחזר')
  await page.goto('/admin/collections/posts?search=בשם')
  await expect(page.getByRole('row')).toHaveCount(2)
})

test('menus lead to pages by their current address', async ({ request }) => {
  const { docs } = await (await page.request.get('/api/posts?depth=0&where[title][like]=ספק')).json()
  const res = await page.request.post('/api/menus', { headers, data: { name: 'ראשי', location: 'header', items: [{ label: 'המדריך', page: { relationTo: 'posts', value: docs[0].id } }, { label: 'בלוג', url: '/blog' }] } })
  expect(res.ok()).toBe(true)
  await expect.poll(has(request, '/blog', 'המדריך')).toBe(true)
  await page.goto('/admin/collections/menus')
  await page.getByRole('link', { name: 'ראשי' }).click()
  await expect(page.locator('#field-name')).toHaveValue('ראשי')
  await shot(page, '08-menu')
})

test('plugins: the contact form collects messages, and disappears when switched off', async ({ browser, request }) => {
  await page.request.post('/api/pages', { headers, data: { title: 'צור קשר', slug: 'contact', _status: 'published', layout: [{ blockType: 'contact-form', title: 'כתבו לנו', consent: 'קראתי ואישרתי' }] } })
  const visitor = await browser.newPage()
  await visitor.goto('/contact')
  await visitor.getByLabel('שם').fill('נועה')
  await visitor.getByLabel('אימייל').fill('noa@example.com')
  await visitor.getByLabel('הודעה').fill('אשמח להצעת מחיר')
  await visitor.getByLabel('קראתי ואישרתי').check()
  await visitor.getByRole('button', { name: 'שליחה' }).click()
  await expect(visitor.getByText('ההודעה נשלחה')).toBeVisible()
  await visitor.close()
  expect((await request.get('/api/form-submissions')).status()).toBe(403)
  expect((await request.post('/api/form-submissions', { data: { name: 'x', email: 'a@b.co', message: 'x', website: 'spam' } })).status()).toBe(400)

  await page.goto('/admin/collections/form-submissions')
  await expect(page.getByRole('row', { name: /נועה/ })).toContainText('noa@example.com')
  await page.goto('/admin/plugins')
  await shot(page, '09-plugins')
  await page.getByRole('row', { name: /טפסים/ }).getByRole('button', { name: 'כיבוי' }).click()
  await saved('כבוי')
  await expect.poll(has(request, '/contact', 'כתבו לנו')).toBe(false)
  expect((await request.post('/api/form-submissions', { data: { name: 'x', email: 'a@b.co', message: 'x' } })).status()).toBe(403)
  await page.getByRole('row', { name: /טפסים/ }).getByRole('button', { name: 'הפעלה' }).click()
  await saved('פעיל')
})

test('email: a mailbox is connected only if it works, and then messages and password resets go out', async ({ browser, request }) => {
  const smtp = await fakeSmtp(2525, 'office@example.com', 'right-pass')
  try {
    await page.goto('/admin/email')
    await expect(page.getByText('האתר עדיין לא שולח מיילים')).toBeVisible()
    await page.locator('input[name=from]').fill('office@example.com')
    await page.getByText('פרטי השרת', { exact: true }).click()
    await page.locator('input[name=host]').fill('localhost')
    await page.locator('select[name=port]').selectOption('2525')
    await page.locator('input[name=pass]').fill('wrong-pass')
    await page.getByRole('button', { name: 'שמירה ושליחת' }).click()
    await saved('לא התקבלו')
    await page.reload()
    await expect(page.getByText('האתר עדיין לא שולח מיילים')).toBeVisible()

    await page.locator('input[name=from]').fill('office@example.com')
    await page.getByText('פרטי השרת', { exact: true }).click()
    await page.locator('input[name=host]').fill('localhost')
    await page.locator('select[name=port]').selectOption('2525')
    await page.locator('input[name=pass]').fill('right-pass')
    await page.locator('input[name=notify]').fill('owner@example.com')
    await page.getByRole('button', { name: 'שמירה ושליחת' }).click()
    await saved('נשמר. מייל ניסיון')
    expect(smtp.read()).toHaveLength(1)
    expect(smtp.read()[0]).toContain(`To: ${ADMIN.email}`)
    await shot(page, '10-email')

    await page.setViewportSize({ width: 390, height: 1150 })
    await page.goto('/admin/email')
    await shot(page, '11-email-phone')
    await page.setViewportSize({ width: 1280, height: 720 })

    // The password never comes back to the browser, and does not follow the settings to another server.
    await page.reload()
    await expect(page.getByText('דרך localhost')).toBeVisible()
    expect(await page.content()).not.toContain('right-pass')
    const elsewhere = await page.request.post('/api/site-mail', { headers, data: { mode: 'smtp', from: 'office@example.com', host: '127.0.0.1', port: 2525 } })
    expect(elsewhere.status()).toBe(400)
    expect(await elsewhere.text()).toContain('צריך להזין את הסיסמה')
    expect((await request.post('/api/site-mail', { headers, data: { mode: 'server' } })).status()).toBe(403)
    expect((await request.get('/api/payload-kv')).ok()).toBe(false)

    const visitor = await browser.newPage()
    await visitor.goto('/contact')
    await visitor.getByLabel('שם').fill('נועה')
    await visitor.getByLabel('אימייל').fill('noa@example.com')
    await visitor.getByLabel('הודעה').fill('מתי אתם פתוחים?')
    await visitor.getByLabel('קראתי ואישרתי').check()
    await visitor.getByRole('button', { name: 'שליחה' }).click()
    await expect(visitor.getByText('ההודעה נשלחה')).toBeVisible()
    await visitor.close()
    await expect.poll(() => smtp.read().length).toBe(2)
    expect(smtp.read()[1]).toContain('To: owner@example.com')
    expect(smtp.read()[1]).toContain('Reply-To: noa@example.com')
    expect(smtp.read()[1]).toContain('פנייה חדשה מהאתר: נועה')
    expect(smtp.read()[1]).toContain('מתי אתם פתוחים?')

    const forgot = (email: string) => request.post('/api/users/forgot-password', { headers, data: { email } })
    const [real, none] = [await forgot(ADMIN.email), await forgot('nobody@example.com')]
    expect([real.status(), await real.text()]).toEqual([none.status(), await none.text()])
    expect(smtp.read()).toHaveLength(3)
    expect(smtp.read()[2]).toMatch(/\/admin\/reset\/[0-9a-f]{20,}/)
    expect(smtp.read()[2]).toContain('dir="rtl"')
  } finally { smtp.close() }

  // With the mailbox gone, a visitor's message is still kept, and the manager is told.
  const sent = await request.post('/api/form-submissions', { data: { name: 'דן', email: 'dan@example.com', message: 'שלום' } })
  expect(sent.status()).toBe(201)
  await expect(async () => { await page.goto('/admin/email'); await expect(page.getByText('המייל האחרון לא נשלח')).toBeVisible({ timeout: 1500 }) }).toPass()
})

test('an author writes drafts but cannot publish, edit others or manage the site', async ({ browser }) => {
  expect((await page.request.post('/api/users', { headers, data: { ...AUTHOR, name: 'כותבת', role: 'author' } })).ok()).toBe(true)
  const context = await browser.newContext()
  const author = await context.newPage()
  await author.goto('/admin/login')
  await author.locator('input[name="email"]').fill(AUTHOR.email)
  await author.locator('input[name="password"]').fill(AUTHOR.password)
  await author.locator('button[type="submit"]').click()
  await expect(author.getByRole('heading', { name: 'לוח בקרה' })).toBeVisible()
  const nav = author.getByRole('navigation', { name: 'ניהול האתר' })
  await expect(nav.getByRole('link', { name: 'פוסטים', exact: true })).toBeVisible()
  await expect(nav.getByRole('link', { name: 'הגדרות' })).toHaveCount(0)
  await author.goto('/admin/collections/posts/create')
  await expect(author.getByRole('button', { name: 'פרסום', exact: true })).toHaveCount(0)

  const api = author.request
  const mine = await (await api.post('/api/posts?draft=true', { headers, data: { title: 'טיוטה שלי', _status: 'draft' } })).json()
  expect((await api.patch(`/api/posts/${mine.doc.id}`, { headers, data: { _status: 'published' } })).status()).toBe(403)
  const { docs } = await (await api.get('/api/posts?depth=0&where[title][like]=ספק', { headers })).json()
  expect((await api.patch(`/api/posts/${docs[0].id}`, { headers, data: { title: 'שונה' } })).status()).toBe(403)
  expect((await api.post('/api/globals/settings', { headers, data: { siteName: 'פרוץ' } })).status()).toBe(403)
  const me = await (await api.get('/api/users/me', { headers })).json()
  await api.patch(`/api/users/${me.user.id}`, { headers, data: { role: 'admin' } })
  expect((await (await api.get('/api/users/me', { headers })).json()).user.role).toBe('author')
  expect((await api.post('/api/pages?draft=true', { headers, data: { title: 'עמוד', _status: 'draft' } })).status()).toBe(403)
  await context.close()
})

test('an older version can be brought back', async () => {
  const { docs } = await (await page.request.get('/api/pages?depth=0&where[title][like]=בית', { headers })).json()
  const id = docs[0].id
  await page.goto(`/admin/collections/pages/${id}/versions`)
  await page.locator('table a').last().click()
  await page.getByRole('button', { name: /שחזר|שחזור/ }).first().click()
  await page.getByRole('dialog').getByRole('button', { name: /אישור|אשר|שחזר/ }).last().click()
  await expect(page).toHaveURL(new RegExp(`pages/${id}$`))
  await expect(canvas.locator('.wn-block').first()).toBeVisible()
  await expect(canvas.getByRole('img', { name: 'המשרד שלנו' })).toHaveCount(0)
})

test('the WhatsApp button appears once it is on and has a number', async ({ request }) => {
  expect(await has(request, '/', 'wa.me')()).toBe(false)
  await page.request.post('/api/globals/module-state', { headers, data: { state: { forms: true, whatsapp: true } } })
  await page.request.post('/api/globals/module-whatsapp', { headers, data: { phone: '050-1234567' } })
  await expect.poll(has(request, '/', 'https://wa.me/972501234567')).toBe(true)
})

test('admin and site fit a phone', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, storageState: await page.context().storageState() })
  const phone = await context.newPage()
  for (const [path, name] of [['/', '10-phone-site'], ['/admin', '11-phone-admin'], ['/admin/collections/posts', '12-phone-posts'], ['/contact', '13-phone-contact']]) {
    await phone.goto(path)
    const overflow = await phone.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow, path).toBeLessThanOrEqual(1)
    await shot(phone, name)
  }
  await phone.goto('/admin')
  await phone.getByRole('button', { name: /תפריט/ }).first().click()
  await expect(phone.getByRole('navigation', { name: 'ניהול האתר' }).getByRole('link', { name: 'מדיה' })).toBeVisible()
  await context.close()
})

test('the admin opens in the language of the site, whatever the browser prefers', async ({ browser }) => {
  const context = await browser.newContext({ locale: 'en-US' })
  const visitor = await context.newPage()
  await visitor.goto('/admin/login')
  await expect(visitor.locator('html')).toHaveAttribute('lang', 'he')
  await context.close()
})

test('a signed-in write from another site is refused', async () => {
  const res = await page.request.post('/api/globals/settings', { headers: { Origin: 'https://evil.example' }, data: { siteName: 'פרוץ' } })
  expect(res.status()).toBe(403)
})

test('the public API gives away no drafts, users or settings', async ({ request }) => {
  const posts = await (await request.get('/api/posts?limit=50&depth=2')).json()
  expect(posts.docs.length).toBeGreaterThan(0)
  expect(posts.docs.every((d: { _status: string }) => d._status === 'published')).toBe(true)
  expect(JSON.stringify(posts)).not.toContain(ADMIN.email)
  const drafts = await (await request.get('/api/posts?draft=true&limit=50')).json()
  expect(JSON.stringify(drafts)).not.toContain('טיוטה שלי')
  for (const path of ['/api/users', '/api/globals/settings', '/api/menus', '/api/posts/versions']) expect((await request.get(path)).status(), path).toBe(403)
  expect((await request.get('/preview?path=//evil.example')).status()).toBe(401)
})
