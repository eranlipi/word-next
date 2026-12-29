'use client'
import React, { useState } from 'react'
import { strings } from '@/theme/strings'

const t = strings.form

export function ContactForm({ consent }: { consent?: string }) {
  const [state, setState] = useState<'idle' | 'sending' | 'ok' | 'error'>('idle')
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setState('sending')
    const body = { ...Object.fromEntries(new FormData(e.currentTarget)), page: window.location.pathname, consent: consent || undefined }
    const res = await fetch('/api/form-submissions?depth=0', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null)
    setState(res?.ok ? 'ok' : 'error')
  }
  if (state === 'ok') return <p className="lead" role="status">{t.ok}</p>
  return (
    <form className="contact-form" onSubmit={submit}>
      <label>{t.name}<input name="name" required maxLength={120} autoComplete="name" /></label>
      <label>{t.email}<input name="email" type="email" required maxLength={200} autoComplete="email" dir="ltr" /></label>
      <label>{t.phone}<input name="phone" type="tel" maxLength={40} autoComplete="tel" dir="ltr" /></label>
      <label>{t.message}<textarea name="message" rows={5} required maxLength={5000} /></label>
      <label className="trap" aria-hidden="true">{t.trap}<input name="website" tabIndex={-1} autoComplete="off" /></label>
      {consent && <label className="consent"><input type="checkbox" required />{consent}</label>}
      <button className="button" disabled={state === 'sending'}>{state === 'sending' ? t.sending : t.send}</button>
      {state === 'error' && <p role="alert">{t.error}</p>}
    </form>
  )
}
