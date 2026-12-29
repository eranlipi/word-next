import crypto from 'node:crypto'
import fs from 'node:fs'
import type { EmailAdapter, Payload } from 'payload'
// @ts-ignore: nodemailer has no types of its own.
import nodemailer from 'nodemailer'
import { getSite } from './registry'
import { possibleServers, type Server } from './mail-servers'

/** What is kept in the database. The password is encrypted with PAYLOAD_SECRET and never leaves the server. */
export type SavedMail = { mode?: 'server' | 'smtp'; from?: string; fromName?: string; notify?: string; host?: string; port?: number; user?: string; pass?: string }
export type Message = { to?: string; subject?: string; text?: string; html?: string; replyTo?: string }
type Way = { via: 'env' | 'smtp' | 'server' | 'none'; options?: Record<string, unknown>; from: string; fromName: string; notify?: string; problem?: 'locked' }
type Mailer = { sendMail: (m: Record<string, unknown>) => Promise<unknown>; verify: () => Promise<unknown>; close: () => void }

const KEY = 'word-next-mail'
const STATUS = 'word-next-mail-status'
const secretKey = () => Buffer.from(crypto.hkdfSync('sha256', process.env.PAYLOAD_SECRET ?? '', '', 'word-next mail', 32))

export const lock = (text: string) => {
  const iv = crypto.randomBytes(12)
  const c = crypto.createCipheriv('aes-256-gcm', secretKey(), iv)
  const body = Buffer.concat([c.update(text, 'utf8'), c.final()])
  return Buffer.concat([iv, c.getAuthTag(), body]).toString('base64')
}
/** null when PAYLOAD_SECRET is not the one the password was saved with, such as after a move to another server. */
export const unlock = (locked: string): string | null => {
  try {
    const all = Buffer.from(locked, 'base64')
    const d = crypto.createDecipheriv('aes-256-gcm', secretKey(), all.subarray(0, 12), { authTagLength: 16 })
    d.setAuthTag(all.subarray(12, 28))
    return Buffer.concat([d.update(all.subarray(28)), d.final()]).toString('utf8')
  } catch { return null }
}

export const readMail = async (payload: Payload) => ((await payload.kv.get(KEY)) ?? {}) as SavedMail
export const saveMail = async (payload: Payload, value: SavedMail) => { await payload.kv.set(KEY, value as never) }
export const lastFailure = async (payload: Payload) => ((await payload.kv.get(STATUS)) ?? null) as { at?: string; reason?: Reason } | null
const remember = async (payload: Payload, reason?: Reason) => {
  // Written only when something changed, so sending mail does not write to the database every time.
  const before = await lastFailure(payload)
  if ((before?.reason ?? null) !== (reason ?? null)) await payload.kv.set(STATUS, (reason ? { at: new Date().toISOString(), reason } : {}) as never)
}

/** The program that sends mail on the server itself. PHP, and so WordPress, uses the same one. */
export const serverMailer = () => [process.env.SENDMAIL_PATH, '/usr/sbin/sendmail', '/usr/lib/sendmail'].find((p) => p && fs.existsSync(p))

const siteHost = () => { try { return new URL(process.env.SITE_URL ?? '').hostname.replace(/^www\./, '') } catch { return '' } }
/** On a developer's computer nothing is sent by accident. */
export const isPublic = (host = siteHost()) => host.includes('.') && !/^[\d.]+$/.test(host)

const smtp = (s: Server & { user?: string; pass?: string }) => ({
  host: s.host, port: s.port, secure: s.port === 465,
  // Without encryption the password would travel in the open. Only a mail server on this same computer may skip it.
  requireTLS: s.port !== 465 && !['localhost', '127.0.0.1'].includes(s.host),
  auth: s.user ? { user: s.user, pass: s.pass ?? '' } : undefined,
  connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 20_000, dnsTimeout: 8000,
})

/** How this site sends mail now: the host's variables first, then the Email screen, then the server itself. */
export function wayToSend(saved: SavedMail, siteName: string): Way {
  const fromName = saved.fromName || siteName
  const notify = saved.notify
  if (process.env.SMTP_HOST) {
    const { SMTP_HOST: host, SMTP_PORT, SMTP_USER: user, SMTP_PASS: pass, SMTP_FROM } = process.env
    return { via: 'env', options: smtp({ host, port: Number(SMTP_PORT || 587), user, pass }), from: SMTP_FROM || (user?.includes('@') ? user : `no-reply@${siteHost()}`), fromName, notify }
  }
  if (saved.mode === 'smtp' && saved.host) {
    const pass = saved.pass ? unlock(saved.pass) : ''
    const from = saved.from ?? ''
    return pass === null ? { via: 'none', from, fromName, notify, problem: 'locked' } : { via: 'smtp', options: smtp({ host: saved.host, port: saved.port ?? 465, user: saved.user, pass }), from, fromName, notify }
  }
  const program = serverMailer()
  const from = (saved.mode === 'server' && saved.from) || `no-reply@${siteHost() || 'localhost'}`
  if (program && isPublic()) return { via: 'server', options: { sendmail: true, newline: 'unix', path: program }, from, fromName, notify }
  return { via: 'none', from, fromName, notify }
}

const siteNameOf = async (payload: Payload) => String(((await payload.findGlobal({ slug: 'settings' as never, overrideAccess: true, depth: 0 })) as { siteName?: string }).siteName || getSite().name)
export const currentWay = async (payload: Payload) => wayToSend(await readMail(payload), await siteNameOf(payload))

export type Reason = 'none' | 'login' | 'connect' | 'certificate' | 'refused' | 'locked' | 'notfound'
export class MailError extends Error {
  constructor(public reason: Reason, public detail = '', public suggest?: string) { super(`Email was not sent: ${reason}${detail ? ` (${detail})` : ''}`) }
}
export const explain = (e: unknown): MailError => {
  if (e instanceof MailError) return e
  const err = e as { code?: string; message?: string; response?: string; responseCode?: number; cert?: { subject?: { CN?: string | string[] } } }
  const detail = String(err.response || err.message || '').slice(0, 300)
  if (err.code === 'ERR_TLS_CERT_ALTNAME_INVALID' || /altnames/i.test(detail)) {
    const cn = [err.cert?.subject?.CN].flat()[0]
    return new MailError('certificate', detail, cn && !cn.startsWith('*') ? cn : undefined)
  }
  if (/certificate|CERT_/i.test(`${err.code} ${detail}`)) return new MailError('certificate', detail)
  if (err.code === 'EAUTH' || [530, 534, 535].includes(err.responseCode ?? 0)) return new MailError('login', detail)
  if (['ETIMEDOUT', 'ESOCKET', 'ECONNECTION', 'ECONNREFUSED', 'EDNS', 'ENOTFOUND', 'ETLS'].includes(err.code ?? '') && !err.responseCode) return new MailError('connect', detail)
  return new MailError('refused', detail)
}

const open = (options: Record<string, unknown>) => (nodemailer as { createTransport: (o: unknown) => Mailer }).createTransport({ ...options, disableFileAccess: true, disableUrlAccess: true })

export async function sendBy(way: Way, message: Message) {
  if (!way.options) throw new MailError(way.problem ?? 'none')
  const mailer = open(way.options)
  try {
    const html = message.html && `<div dir="${getSite().dir ?? 'ltr'}">${message.html}</div>`
    await mailer.sendMail({ ...message, html, from: { name: way.fromName, address: way.from } })
  } catch (e) { throw explain(e) } finally { mailer.close() }
}

/** Sends an email from the site. Without "to" it goes to whoever receives the site's messages. */
export async function sendMail(payload: Payload, message: Message) {
  try {
    const way = await currentWay(payload)
    const to = message.to || way.notify || (await defaultReceiver(payload))
    if (!to) throw new MailError('none', 'no receiver')
    await sendBy(way, { ...message, to })
    await remember(payload)
  } catch (e) {
    const err = explain(e)
    await remember(payload, err.reason).catch(() => {})
    throw err
  }
}

/** The address from Settings, or the first manager's. */
export async function defaultReceiver(payload: Payload): Promise<string | undefined> {
  const settings = (await payload.findGlobal({ slug: 'settings' as never, overrideAccess: true, depth: 0 })) as { email?: string }
  if (settings.email) return settings.email
  const { docs } = await payload.find({ collection: 'users' as never, where: { role: { equals: 'admin' } }, sort: 'createdAt', limit: 1, depth: 0, overrideAccess: true })
  return (docs[0] as { email?: string } | undefined)?.email
}

/** Payload's own emails, such as "forgot password", leave through the same door. */
export const mailAdapter = (name: string): EmailAdapter => ({ payload }) => ({
  name: 'word-next',
  defaultFromAddress: `no-reply@${siteHost() || 'localhost'}`,
  defaultFromName: name,
  sendEmail: async (m) => {
    try {
      await sendMail(payload, { to: String(m.to ?? ''), subject: m.subject, html: m.html ? String(m.html) : undefined, text: m.text ? String(m.text) : undefined })
    } catch (e) {
      // Not passed on: the sign-in screen would then tell a stranger which addresses have a user.
      payload.logger.error({ msg: (e as Error).message })
    }
  },
})

/** Finds the server of an address by asking the internet who runs it, and which of the usual names answers. */
export async function findServer(address: string): Promise<Server> {
  const list = await possibleServers(address)
  if (list.length === 1) return list[0]
  const tries = list.map(async (s) => {
    const mailer = open(smtp(s))
    try { await mailer.verify(); return s } catch (e) { return explain(e) } finally { mailer.close() }
  })
  const results = await Promise.all(tries)
  const works = results.find((r): r is Server => !(r instanceof MailError))
  if (works) return works
  throw results.find((r) => r instanceof MailError && r.suggest) ?? new MailError('notfound')
}

export const smtpWay = (s: Server & { user: string; pass: string }, from: string, fromName: string): Way => ({ via: 'smtp', options: smtp(s), from, fromName })
