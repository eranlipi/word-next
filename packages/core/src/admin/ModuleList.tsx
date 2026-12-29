'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'
import { api } from './api'
import { useWords } from './useWords'

type Item = { slug: string; label: string; description: string; version: string; on: boolean; settings: string | null }

export function ModuleList({ modules }: { modules: Item[] }) {
  const _ = useWords()
  const router = useRouter()
  const [note, setNote] = useState<{ text: string; bad?: boolean } | null>(null)
  const toggle = async (m: Item) => {
    try {
      const state = Object.fromEntries(modules.map((x) => [x.slug, x.slug === m.slug ? !x.on : x.on]))
      await api('/globals/module-state', { method: 'POST', body: { state } })
      setNote({ text: _(m.on ? '"{name}" is off.' : '"{name}" is on.', { name: m.label }) })
      router.refresh()
    } catch (e) { setNote({ text: (e as Error).message, bad: true }) }
  }
  return (
    <div className="wn-page">
      <div className="wn-head"><h1>{_('Modules')}</h1></div>
      <p className="wn-hint">{_('New modules are added in the site\'s code and then appear here. Turning a module off does not delete its data.')}</p>
      {note && <p className="wn-notice" data-bad={note.bad || undefined} role="status">{note.text}</p>}
      <table className="wn-table">
        <thead><tr><th scope="col">{_('Module')}</th><th scope="col">{_('Description')}</th></tr></thead>
        <tbody>
          {modules.length === 0 && <tr><td colSpan={2} className="wn-none">{_('No modules are installed.')}</td></tr>}
          {modules.map((m) => (
            <tr key={m.slug} data-on={m.on || undefined}>
              <td><strong className="wn-title">{m.label}</strong>
                <div className="wn-actions wn-actions--show">
                  <button type="button" onClick={() => void toggle(m)}>{m.on ? _('Turn off') : _('Turn on')}</button>
                  {m.on && m.settings && <Link href={m.settings}>{_('Settings')}</Link>}
                </div>
              </td>
              <td>{m.description}{m.version && <p className="wn-hint">{_('Version {version}', { version: m.version })}</p>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
