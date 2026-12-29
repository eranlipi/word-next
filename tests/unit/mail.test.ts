import assert from 'node:assert/strict'
import { test } from 'node:test'
import { explain, lock, unlock, wayToSend } from '../../packages/core/src/lib/mail'
import { possibleServers } from '../../packages/core/src/lib/mail-servers'

const look = (mx: string[], srv: Record<string, { host: string; port: number }[]> = {}) => ({ mx: async () => mx, srv: async (d: string) => srv[d] ?? [] })

test('the mail server is found by who receives the mail of the domain', async () => {
  const first = async (address: string, mx: string[] = []) => (await possibleServers(address, look(mx)))[0].host
  assert.equal(await first('a@gmail.com'), 'smtp.gmail.com')
  assert.equal(await first('a@client.co.il', ['aspmx.l.google.com']), 'smtp.gmail.com')
  assert.equal(await first('a@client.co.il', ['mx1.hostinger.com']), 'smtp.hostinger.com')
  assert.equal(await first('a@client.co.il', ['client-co-il.mail.protection.outlook.com']), 'smtp.office365.com')
  // A name that only looks like a known one is not trusted with a password.
  assert.equal(await first('a@evil-google.com', ['mx.notgoogle.com']), 'mail.evil-google.com')
})

test('unknown domains: what they publish comes first, then the usual names on the same domain only', async () => {
  const list = await possibleServers('a@client.co.il', look(['mx.other.net'], { '_submissions._tcp.client.co.il': [{ host: 'out.host.net', port: 465 }, { host: 'x.net', port: 22 }] }))
  assert.deepEqual(list[0], { host: 'out.host.net', port: 465 })
  assert.ok(list.slice(1).every((s) => s.host.endsWith('.client.co.il')))
  assert.ok(!list.some((s) => s.port === 22))
})

test('a saved password can be read only with the same secret', () => {
  process.env.PAYLOAD_SECRET = 'one'
  const kept = lock('סיסמה 123')
  assert.ok(!kept.includes('123'))
  assert.equal(unlock(kept), 'סיסמה 123')
  process.env.PAYLOAD_SECRET = 'two'
  assert.equal(unlock(kept), null)
  assert.equal(wayToSend({ mode: 'smtp', from: 'a@b.co', host: 'mail.b.co', user: 'a@b.co', pass: kept }, 'Site').problem, 'locked')
})

test('the host\'s variables win over the screen, and a developer\'s computer sends nothing', () => {
  process.env.PAYLOAD_SECRET = 'one'
  const saved = { mode: 'smtp' as const, from: 'a@b.co', host: 'mail.b.co', port: 587, user: 'a@b.co', pass: lock('x') }
  assert.equal(wayToSend(saved, 'Site').via, 'smtp')
  assert.equal((wayToSend(saved, 'Site').options as { requireTLS: boolean }).requireTLS, true)
  process.env.SMTP_HOST = 'smtp.env.com'
  assert.equal(wayToSend(saved, 'Site').via, 'env')
  delete process.env.SMTP_HOST
  process.env.SITE_URL = 'http://localhost:3000'
  process.env.SENDMAIL_PATH = process.execPath
  assert.equal(wayToSend({}, 'Site').via, 'none')
  process.env.SITE_URL = 'https://www.client.co.il'
  assert.deepEqual([wayToSend({}, 'Site').via, wayToSend({}, 'Site').from], ['server', 'no-reply@client.co.il'])
})

test('failures are told apart', () => {
  assert.equal(explain({ code: 'EAUTH', responseCode: 535 }).reason, 'login')
  assert.equal(explain({ code: 'ESOCKET', message: 'connect ECONNREFUSED' }).reason, 'connect')
  const cert = explain({ code: 'ESOCKET', message: "Hostname/IP does not match certificate's altnames", cert: { subject: { CN: 'server12.host.com' } } })
  assert.deepEqual([cert.reason, cert.suggest], ['certificate', 'server12.host.com'])
  assert.equal(explain({ code: 'EENVELOPE', responseCode: 550, response: '550 no' }).reason, 'refused')
})
