import { expect, test } from '@playwright/test'

// Runs on an empty English site created with "--template clinic" and filled with "npm run seed".
test.describe.configure({ mode: 'serial' })
test.use({ locale: 'en-US' })

test('the sentence sends a request that reads as written', async ({ page }) => {
  await page.goto('/')
  let sent: Record<string, string> = {}
  page.on('request', (r) => { if (r.url().includes('/api/form-submissions')) sent = r.postDataJSON() })
  await page.getByRole('button', { name: 'Ask for an appointment' }).click()
  expect(sent).toEqual({})
  await page.getByRole('textbox', { name: 'Name' }).fill('Noa')
  await page.locator('select[name="visit"]').selectOption('a follow-up visit')
  await page.locator('select[name="day"]').selectOption('on Tuesday')
  await page.getByRole('textbox', { name: 'Phone' }).fill('555-0123')
  await page.getByRole('textbox', { name: 'Email' }).fill('noa@example.com')
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/clinic-en.png`, fullPage: true })
  await page.getByRole('button', { name: 'Ask for an appointment' }).click()
  await expect(page.getByRole('status')).toContainText('Your message was sent')
  expect(sent.message).toBe('Hello, my name is Noa. I would like a follow-up visit, preferably on Tuesday in the morning. You can call me at 555-0123 or write to noa@example.com.')
})

test('every page works and fits a phone', async ({ browser }) => {
  const phone = await browser.newPage({ viewport: { width: 360, height: 780 } })
  for (const path of ['/', '/contact', '/blog', '/blog/what-happens-in-a-first-visit']) {
    expect((await phone.goto(path))!.status(), path).toBe(200)
    expect(await phone.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBeLessThanOrEqual(1)
  }
  await phone.goto('/')
  for (const id of ['treatments', 'team', 'visit', 'booking']) await expect(phone.locator(`#${id}`)).toHaveCount(1)
  await phone.close()
})
