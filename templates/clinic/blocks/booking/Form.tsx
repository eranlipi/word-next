'use client'
import React, { useState } from 'react'
import { editable } from '@word-next/core/render'
import { strings } from '@/theme/strings'

type Props = { sentence?: string; visits?: string; days?: string; times?: string; button?: string; note?: string; consent?: string }
const PARTS = ['name', 'visit', 'day', 'time', 'phone', 'email'] as const
const REQUIRED = ['name', 'phone', 'email'] as const
const lines = (text?: string) => (text ?? '').split('\n').map((x) => x.trim()).filter(Boolean)

/** One sentence with blanks. What is sent is the finished sentence, so it reads the same way on the Messages screen. */
export function BookingForm({ sentence = '', visits, days, times, button, note, consent }: Props) {
  const [state, setState] = useState<'idle' | 'sending' | 'ok' | 'error'>('idle')
  // If someone deleted a blank the clinic cannot do without, it is added at the end.
  const text = sentence + REQUIRED.filter((p) => !sentence.includes(`{${p}}`)).map((p) => ` {${p}}`).join('')
  const pieces = text.split(/\{(\w+)\}/)
  const options: Record<string, string[]> = { visit: lines(visits), day: lines(days), time: lines(times) }

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    setState('sending')
    const message = pieces.map((p, i) => (i % 2 ? (f[p] ?? '') : p)).join('')
    const body = { name: f.name, email: f.email, phone: f.phone, website: f.website, message, page: window.location.pathname, consent: consent || undefined }
    const res = await fetch('/api/form-submissions?depth=0', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null)
    setState(res?.ok ? 'ok' : 'error')
  }
  if (state === 'ok') return <p className="booking-sentence" role="status">{strings.form.ok}</p>

  const seen = new Set<string>()
  return (
    <form onSubmit={submit}>
      <p className="booking-sentence">
        {pieces.map((piece, i) => {
          // A comma or period stays on the line of the blank before it.
          if (i % 2 === 0) return <React.Fragment key={i}>{i ? piece.replace(/^[.,;:!?]+/, '') : piece}</React.Fragment>
          const mark = pieces[i + 1].match(/^[.,;:!?]+/)?.[0]
          const known = (PARTS as readonly string[]).includes(piece)
          if (!known || seen.has(piece)) return null
          seen.add(piece)
          // The words before a blank say what goes in it, for screen readers too.
          const label = pieces[i - 1].trim().replace(/^[.,]\s*/, '') || piece
          if (piece in options) {
            if (!options[piece].length) return null
            return <span key={i} className="blank"><select name={piece} aria-label={label}>{options[piece].map((o) => <option key={o}>{o}</option>)}</select>{mark}</span>
          }
          const kind = { name: { type: 'text', autoComplete: 'name', placeholder: strings.form.name }, phone: { type: 'tel', autoComplete: 'tel', placeholder: strings.form.phone }, email: { type: 'email', autoComplete: 'email', placeholder: strings.form.email } }[piece as 'name' | 'phone' | 'email']
          return <span key={i} className="blank"><input name={piece} required maxLength={piece === 'phone' ? 40 : 120} aria-label={kind.placeholder} {...kind} />{mark}</span>
        })}
      </p>
      <label className="trap" aria-hidden="true">{strings.form.trap}<input name="website" tabIndex={-1} autoComplete="off" /></label>
      {consent && <label className="booking-consent"><input type="checkbox" required />{consent}</label>}
      <div className="booking-end">
        <button className="button" disabled={state === 'sending'}>{state === 'sending' ? strings.form.sending : button}</button>
        {note && <p {...editable('note')}>{note}</p>}
      </div>
      {state === 'error' && <p role="alert">{strings.form.error}</p>}
    </form>
  )
}
