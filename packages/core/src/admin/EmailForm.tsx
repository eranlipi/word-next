'use client'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'
import { useWords } from './useWords'

type Props = {
  saved: { mode?: 'server' | 'smtp'; from?: string; fromName?: string; notify?: string; host?: string; port?: number; user?: string }
  hasPassword: boolean; via: 'env' | 'smtp' | 'server' | 'none'; from: string; locked: boolean; serverCan: boolean; host: string; receiver: string; me: string; failedAt: string
}

export function EmailForm({ saved, hasPassword, via, from, locked, serverCan, host, receiver, me, failedAt }: Props) {
  const _ = useWords()
  const router = useRouter()
  const [mode, setMode] = useState<'server' | 'smtp'>(saved.mode ?? (via === 'server' ? 'server' : 'smtp'))
  const [address, setAddress] = useState(saved.from ?? '')
  const [server, setServer] = useState({ host: saved.host ?? '', port: saved.port ? String(saved.port) : '' })
  const [details, setDetails] = useState(false)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<{ text: string; bad?: boolean } | null>(null)
  const fixed = via === 'env'

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const values = Object.fromEntries(new FormData(form))
    // Another address usually has another server, so the old one is looked up again.
    const moved = mode === 'smtp' && address !== saved.from && server.host === (saved.host ?? '')
    setBusy(true)
    setNote({ text: _('Connecting and sending a test. This can take up to half a minute.') })
    const res = await fetch('/api/site-mail', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...values, mode, ...(moved ? { host: '', port: '', user: '' } : {}) }) }).catch(() => null)
    const json = (await res?.json().catch(() => null)) as { to?: string; host?: string; port?: number; errors?: { message: string }[] } | null
    setBusy(false)
    if (json?.host) setServer({ host: json.host, port: String(json.port ?? '') })
    if (res?.ok && json) {
      const password = form.elements.namedItem('pass') as HTMLInputElement | null
      if (password) password.value = ''
      setNote({ text: _('Saved. A test email went out to {address}. Check that it arrived, and look in the spam folder too.', { address: json.to ?? me }) })
      router.refresh()
    } else {
      if (mode === 'smtp') setDetails(true)
      setNote({ text: json?.errors?.[0]?.message ?? _('No connection to the server. Your changes were not saved.'), bad: true })
    }
  }

  const now = via === 'none' ? _('The site is not sending email yet. "Forgot password" and new messages will not reach anyone.') : via === 'server' ? _('The site sends email through its own server, from {address}.', { address: from }) : _('The site sends email through {host}, from {address}.', { host, address: from })
  return (
    <div className="wn-page">
      <div className="wn-head"><h1>{_('Email')}</h1></div>
      {locked && <p className="wn-notice" data-bad>{_('The saved password cannot be read on this server. Enter it again.')}</p>}
      {!note && <p className="wn-notice" data-bad={via === 'none' || undefined}>{now}</p>}
      {!note && failedAt && <p className="wn-notice" data-bad>{_('The last email was not sent ({date}). Send a test to see why.', { date: new Date(failedAt).toLocaleString(_.lang) })}</p>}
      <form className="wn-form wn-mail" onSubmit={submit}>
        {fixed ? <p className="wn-hint">{_('The connection is set on the server, in the SMTP_ variables, so it cannot be changed here.')}</p> : (
          <>
            <fieldset className="wn-mail__ways">
              <legend className="wn-label">{_('How to send')}</legend>
              <label><input type="radio" name="way" checked={mode === 'smtp'} onChange={() => setMode('smtp')} /><span><b>{_('Through a mailbox')}</b><small>{_('Recommended. Email arrives more reliably, because it comes from a real address.')}</small></span></label>
              <label><input type="radio" name="way" checked={mode === 'server'} disabled={!serverCan} onChange={() => setMode('server')} /><span><b>{_('Through this server')}</b><small>{serverCan ? _('No password needed, as in a new WordPress. These emails land in spam more often.') : _('This server cannot send email by itself.')}</small></span></label>
            </fieldset>
            <label>{_('Email address')}<input name="from" type="email" dir="ltr" required={mode === 'smtp'} value={address} placeholder={mode === 'server' ? from : 'office@example.com'} onChange={(e) => setAddress(e.target.value)} />{mode === 'server' && <small>{_('Use an address on the site\'s own domain.')}</small>}</label>
            {mode === 'smtp' && (
              <>
                <label>{_('Password of the mailbox')}<input name="pass" type="password" dir="ltr" autoComplete="new-password" placeholder={hasPassword && !locked ? '••••••••' : ''} />
                  <small>{_('Kept encrypted, and never shown again.')}{hasPassword && !locked && ` ${_('Leave empty to keep the saved one.')}`}</small>
                  <small>{_('Gmail and Google Workspace need an app password:')} <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noreferrer" dir="ltr">myaccount.google.com/apppasswords</a></small>
                </label>
                <details open={details} onToggle={(e) => setDetails(e.currentTarget.open)}>
                  <summary>{_('Server details')}</summary>
                  <p className="wn-hint">{_('Found by themselves for most mailboxes. Fill them in only if that did not work.')}</p>
                  <div className="wn-form">
                    <label>{_('SMTP server')}<input name="host" dir="ltr" value={server.host} placeholder="mail.example.com" onChange={(e) => setServer({ ...server, host: e.target.value })} /></label>
                    <label>{_('Port')}<select name="port" dir="ltr" value={server.port} onChange={(e) => setServer({ ...server, port: e.target.value })}><option value="">{_('Automatic')}</option>{['465', '587', '2525', '25'].map((p) => <option key={p}>{p}</option>)}</select></label>
                    <label>{_('User name')}<input name="user" dir="ltr" autoComplete="off" defaultValue={saved.user && saved.user !== saved.from ? saved.user : ''} /><small>{_('Empty: the email address')}</small></label>
                  </div>
                </details>
              </>
            )}
          </>
        )}
        <label>{_('Name of the sender')}<input name="fromName" maxLength={100} defaultValue={saved.fromName ?? ''} /><small>{_('Empty: the name of the site')}</small></label>
        <label>{_('Send new messages from the site to')}<input name="notify" type="email" dir="ltr" defaultValue={saved.notify ?? ''} placeholder={receiver} /></label>
        {/* Next to the button, where the person is looking. */}
        {note && <p className="wn-notice wn-mail__note" data-bad={note.bad || undefined} role="status">{note.text}</p>}
        <button className="wn-btn" disabled={busy}>{busy ? _('Sending…') : _('Save and send a test')}</button>
        <p className="wn-hint">{_('The test goes to {address}. Nothing is saved if it fails.', { address: me })}</p>
      </form>
    </div>
  )
}
