import type { Endpoint, PayloadRequest } from 'payload'
import { isAdmin } from '../access'
import { getSite } from './registry'
import { explain, findServer, lock, MailError, readMail, saveMail, sendBy, serverMailer, sendMail, smtpWay, unlock, wayToSend, type SavedMail } from './mail'
import { hintFor, PORTS } from './mail-servers'
import { words, type Words } from './words'

const ADDRESS = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]+$/
const clean = (v: unknown, max = 200) => (typeof v === 'string' ? v.replace(/[\r\n]/g, ' ').trim().slice(0, max) : '')

const say = (e: MailError, host: string, _: Words) => {
  const hint = hintFor(host)
  if (e.reason === 'login') return hint === 'app-password' ? _('The password was not accepted. This provider needs an app password, not the password you sign in with.') : hint === 'microsoft' ? _('Microsoft did not accept the sign-in. It blocks this way of sending unless the account\'s administrator allows it (SMTP AUTH). Another email service is usually simpler.') : _('The user name or password was not accepted.')
  if (e.reason === 'connect') return _('The mail server did not answer. The address or port may be wrong, or the hosting company blocks it.')
  if (e.reason === 'certificate') return e.suggest ? _('The mail server calls itself {host}. If your hosting company uses this name, write it as the server and try again.', { host: e.suggest }) : _('The mail server\'s security certificate is not valid, so the password was not sent.')
  if (e.reason === 'notfound') return _('The mail server was not found. Ask whoever gave you the mailbox for its SMTP address, and write it under "Server details".')
  if (e.reason === 'locked') return _('The saved password cannot be read on this server. Enter it again.')
  if (e.reason === 'none') return _('This server cannot send email by itself. Connect a mailbox.')
  return _('The mail server refused the message: {detail}', { detail: e.detail })
}

/** Saves nothing that has not just sent an email successfully. */
async function save(req: PayloadRequest): Promise<Response> {
  const _ = words(req.i18n.language)
  if (!isAdmin(req)) return Response.json({ errors: [{ message: _('You do not have permission to do this.') }] }, { status: 403 })
  const bad = (message: string, extra = {}) => Response.json({ errors: [{ message }], ...extra }, { status: 400 })
  const body = ((await req.json?.().catch(() => null)) ?? {}) as Record<string, unknown>
  const { payload } = req
  const saved = await readMail(payload)
  const notify = clean(body.notify), fromName = clean(body.fromName, 100), from = clean(body.from)
  if (notify && !ADDRESS.test(notify)) return bad(_('Write a full email address.'))
  const to = String((req.user as { email?: string } | null)?.email)
  const test = { to, subject: _('A test email from {site}', { site: getSite().name }), text: _('If you are reading this, the site can send email.') }

  if (process.env.SMTP_HOST) {
    try { await sendMail(payload, test) } catch (e) { return bad(say(explain(e), process.env.SMTP_HOST, _)) }
    await saveMail(payload, { ...saved, notify, fromName })
    return Response.json({ to })
  }
  if (from && !ADDRESS.test(from)) return bad(_('Write a full email address.'))

  if (body.mode === 'server') {
    const next: SavedMail = { mode: 'server', notify, fromName, from }
    if (!serverMailer()) return bad(say(new MailError('none'), '', _))
    try { await sendBy(wayToSend(next, getSite().name), test) } catch (e) { return bad(say(explain(e), '', _)) }
    await saveMail(payload, next)
    await sendMailStatusCleared(payload)
    return Response.json({ to })
  }

  if (!from) return bad(_('Write a full email address.'))
  const user = clean(body.user) || from
  let host = clean(body.host).toLowerCase()
  let port = Number(body.port) || 0
  if (host && !/^[a-z0-9.-]+$/.test(host)) return bad(_('Write only the name of the server, such as mail.example.com.'))
  if (port && !PORTS.includes(port)) return bad(_('The port can be 465, 587, 2525 or 25.'))
  try {
    if (!host) ({ host, port } = await findServer(from))
    port ||= 465
    // The saved password goes only to the server and user it was saved for.
    const same = saved.mode === 'smtp' && saved.host === host && saved.user === user && saved.pass
    const pass = typeof body.pass === 'string' && body.pass ? body.pass.slice(0, 500) : same ? unlock(saved.pass!) : ''
    if (pass === null) throw new MailError('locked')
    if (!pass) return bad(_('Enter the password of the mailbox.'), { host, port })
    // Google shows app passwords in groups of four, and people copy the spaces too.
    const typed = hintFor(host) === 'app-password' && /^([a-z]{4} ){3}[a-z]{4}$/.test(pass) ? pass.replaceAll(' ', '') : pass
    await sendBy(smtpWay({ host, port, user, pass: typed }, from, fromName || getSite().name), test)
    await saveMail(payload, { mode: 'smtp', from, fromName, notify, host, port, user, pass: lock(typed) })
    await sendMailStatusCleared(payload)
    return Response.json({ to, host, port })
  } catch (e) {
    const err = explain(e)
    return bad(say(err, host, _), { host, port: port || undefined, suggest: err.suggest })
  }
}

const sendMailStatusCleared = (payload: PayloadRequest['payload']) => payload.kv.set('word-next-mail-status', {} as never)

export const mailEndpoints: Endpoint[] = [{ path: '/site-mail', method: 'post', handler: save }]
