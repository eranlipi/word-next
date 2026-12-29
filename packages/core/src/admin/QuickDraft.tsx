'use client'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'
import { api } from './api'
import { newId } from '../lib/blocks'

export function QuickDraft() {
  const router = useRouter()
  const [note, setNote] = useState<{ text: string; bad?: boolean } | null>(null)
  return (
    <form className="wn-form" onSubmit={async (e) => {
      e.preventDefault()
      const form = e.currentTarget
      const f = new FormData(form)
      const body = String(f.get('body') ?? '').trim()
      const content = body.split(/\n+/).filter(Boolean).map((text) => ({ type: 'paragraph', content: [{ type: 'text', text }] }))
      try {
        await api('/posts?draft=true&depth=0', { method: 'POST', body: { title: f.get('title'), _status: 'draft', layout: content.length ? [{ id: newId(), blockType: 'text', content: { type: 'doc', content } }] : [] } })
        form.reset()
        setNote({ text: 'הטיוטה נשמרה.' })
        router.refresh()
      } catch (err) { setNote({ text: (err as Error).message, bad: true }) }
    }}>
      <label>כותרת<input name="title" required /></label>
      <label>מה בראש שלך?<textarea name="body" rows={3} /></label>
      <button className="wn-btn wn-btn--outline">שמירת טיוטה</button>
      {note && <p className="wn-notice" data-bad={note.bad || undefined} role="status">{note.text}</p>}
    </form>
  )
}
