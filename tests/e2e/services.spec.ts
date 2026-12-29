import { expect, test, type Page } from '@playwright/test'

// Runs on an empty English site created with "--template services" and filled with "npm run seed".
test.describe.configure({ mode: 'serial' })
test.use({ locale: 'en-US' })
const shot = async (page: Page, name: string, fullPage = true) => { if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${name}.png`, fullPage }) }
const headers = { Origin: process.env.SITE_URL || 'http://localhost:3000' }

test('the phone number is the main thing on the page, and every anchor in the menu exists', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.hero .call')).toHaveAttribute('href', 'tel:5550100')
  await expect(page.locator('.problems li')).toHaveCount(5)
  await expect(page.locator('.problems-note')).not.toContainText('{{')
  for (const href of await page.locator('.site-header .menu a').evaluateAll((links) => links.map((a) => a.getAttribute('href')!))) {
    if (href.startsWith('/#')) await expect(page.locator(href.slice(1))).toHaveCount(1)
    else expect((await page.request.get(href)).status(), href).toBe(200)
  }
  await shot(page, 'services-en')
})

test('it fits a phone, with the number fixed at the bottom', async ({ browser }) => {
  const phone = await browser.newPage({ viewport: { width: 360, height: 780 } })
  for (const path of ['/', '/contact', '/blog', '/blog/what-to-do-about-a-leak-until-we-arrive']) {
    const res = await phone.goto(path)
    expect(res!.status(), path).toBe(200)
    expect(await phone.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBeLessThanOrEqual(1)
    await expect(phone.locator('.call-bar')).toBeInViewport()
  }
  await phone.goto('/')
  await shot(phone, 'services-en-phone', false)
  await phone.close()
})

test('an editor changes a price on the page, and a new phone number reaches the site', async ({ page, request }) => {
  await page.goto('/admin')
  await expect(page).toHaveURL(/create-first-user/)
  for (const [name, value] of [['email', 'a@example.com'], ['password', 'correct-horse-1'], ['confirm-password', 'correct-horse-1'], ['name', 'Dana']]) await page.locator(`input[name="${name}"]`).fill(value)
  const dashboard = page.getByRole('heading', { name: 'Dashboard' })
  await expect(async () => {
    if (!(await dashboard.isVisible())) await page.locator('button[type="submit"]').click({ timeout: 1000 })
    await expect(dashboard).toBeVisible({ timeout: 4000 })
  }).toPass({ timeout: 30_000 })
  await page.goto('/admin/collections/pages')
  await page.getByRole('link', { name: 'Home', exact: true }).click()
  const canvas = page.frameLocator('iframe')
  await expect(canvas.locator('.hero .call')).toHaveText('555-0100')
  await shot(page, 'services-en-editor', false)
  await canvas.locator('.problems strong').first().click()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.type('from $85')
  await page.getByRole('button', { name: 'Update', exact: true }).click()
  await expect(page.getByRole('status').filter({ hasText: 'updated on the site' })).toBeVisible()
  await expect.poll(async () => (await request.get('/')).text()).toContain('from $85')
  expect((await page.request.post('/api/globals/settings', { headers, data: { phone: '555-0199' } })).ok()).toBe(true)
  await expect.poll(async () => (await request.get('/')).text()).toContain('tel:5550199')
})
