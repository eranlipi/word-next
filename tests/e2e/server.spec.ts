import { expect, test } from '@playwright/test'

// Runs against a packed site with SETUP_CODE=ci-setup-code. scripts/test-server.sh starts it.
const headers = { Origin: process.env.SITE_URL || 'http://localhost:3000' }

test('only the setup link opens the first registration, and an edit reaches the page', async ({ page }) => {
  await page.goto('/admin')
  await expect(page.getByRole('heading', { name: 'האתר מחכה למנהל שלו' })).toBeVisible()
  await expect(page.locator('input')).toHaveCount(0)

  await page.goto('/admin?setup=wrong')
  await expect(page.getByRole('heading', { name: 'האתר מחכה למנהל שלו' })).toBeVisible()

  await page.goto('/admin?setup=ci-setup-code')
  await expect(page).toHaveURL(/create-first-user/)
  await page.locator('input[name="email"]').fill('admin@example.com')
  await page.locator('input[name="password"]').fill('correct-horse-1')
  await page.locator('input[name="confirm-password"]').fill('correct-horse-1')
  await page.locator('input[name="name"]').fill('ערן')
  // Whoever registers here becomes the manager, so there is no role to choose.
  await expect(page.locator('.wn-role')).toBeHidden()
  const dashboard = page.getByRole('heading', { name: 'לוח בקרה' })
  await expect(async () => {
    if (!(await dashboard.isVisible())) await page.locator('button[type="submit"]').click({ timeout: 1000 })
    await expect(dashboard).toBeVisible({ timeout: 4000 })
  }).toPass({ timeout: 30_000 })
  const me = await (await page.request.get('/api/users/me', { headers })).json()
  expect(me.user.role).toBe('admin')

  // The role is there for the people the manager adds.
  await page.goto('/admin/collections/users/create')
  await expect(page.locator('.wn-role')).toBeVisible()

  const made = await page.request.post('/api/pages', { headers, data: { title: 'נשמר בשרת', slug: 'kept', _status: 'published', layout: [] } })
  expect(made.status(), await made.text()).toBe(201)
  await expect(async () => expect((await page.request.get('/kept')).status()).toBe(200)).toPass()
})
