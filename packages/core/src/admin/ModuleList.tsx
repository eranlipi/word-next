'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'
import { api } from './api'

type Item = { slug: string; label: string; description: string; version: string; on: boolean; settings: string | null }

export function ModuleList({ modules }: { modules: Item[] }) {
  const router = useRouter()
  const [note, setNote] = useState<{ text: string; bad?: boolean } | null>(null)
  const toggle = async (m: Item) => {
    try {
      const state = Object.fromEntries(modules.map((x) => [x.slug, x.slug === m.slug ? !x.on : x.on]))
      await api('/globals/module-state', { method: 'POST', body: { state } })
      setNote({ text: `"${m.label}" ${m.on ? 'כבוי' : 'פעיל'}.` })
      router.refresh()
    } catch (e) { setNote({ text: (e as Error).message, bad: true }) }
  }
  return (
    <div className="wn-page">
      <div className="wn-head"><h1>מודולים</h1></div>
      <p className="wn-hint">מודול חדש מתווסף דרך הקוד של האתר, ואז מופיע כאן. כיבוי לא מוחק את הנתונים שלו.</p>
      {note && <p className="wn-notice" data-bad={note.bad || undefined} role="status">{note.text}</p>}
      <table className="wn-table">
        <thead><tr><th scope="col">מודול</th><th scope="col">תיאור</th></tr></thead>
        <tbody>
          {modules.length === 0 && <tr><td colSpan={2} className="wn-none">לא מותקנים מודולים.</td></tr>}
          {modules.map((m) => (
            <tr key={m.slug} data-on={m.on || undefined}>
              <td><strong className="wn-title">{m.label}</strong>
                <div className="wn-actions wn-actions--show">
                  <button type="button" onClick={() => void toggle(m)}>{m.on ? 'כיבוי' : 'הפעלה'}</button>
                  {m.on && m.settings && <Link href={m.settings}>הגדרות</Link>}
                </div>
              </td>
              <td>{m.description}{m.version && <p className="wn-hint">גרסה {m.version}</p>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
