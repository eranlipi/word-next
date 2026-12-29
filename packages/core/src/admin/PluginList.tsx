'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'
import { api } from './api'
import { useWords } from './useWords'

type Item = { slug: string; label: string; description: string; version: string; author: string; on: boolean; settings: string | null }

export function PluginList({ plugins }: { plugins: Item[] }) {
  const _ = useWords()
  const router = useRouter()
  const [note, setNote] = useState<{ text: string; bad?: boolean } | null>(null)
  const toggle = async (m: Item) => {
    try {
      const state = Object.fromEntries(plugins.map((x) => [x.slug, x.slug === m.slug ? !x.on : x.on]))
      await api('/globals/module-state', { method: 'POST', body: { state } })
      setNote({ text: _(m.on ? '"{name}" is off.' : '"{name}" is on.', { name: m.label }) })
      router.refresh()
    } catch (e) { setNote({ text: (e as Error).message, bad: true }) }
  }
  return (
    <div className="wn-page">
      <div className="wn-head"><h1>{_('Plugins')}</h1></div>
      <p className="wn-hint">{_('Turning a plugin off hides it and keeps its data.')}</p>
      <details className="wn-card wn-addplugin">
        <summary>{_('Add a plugin')}</summary>
        <p>{_('Plugins are code, so they are added in the project and go live with the next deploy. Ask your developer, or run:')}</p>
        <pre dir="ltr"><code>npx wn plugin add word-next-plugin-…</code></pre>
        <p><a href="https://www.npmjs.com/search?q=keywords:word-next-plugin" target="_blank" rel="noreferrer">{_('Find plugins')}</a></p>
      </details>
      {note && <p className="wn-notice" data-bad={note.bad || undefined} role="status">{note.text}</p>}
      <table className="wn-table">
        <thead><tr><th scope="col">{_('Plugin')}</th><th scope="col">{_('Description')}</th></tr></thead>
        <tbody>
          {plugins.length === 0 && <tr><td colSpan={2} className="wn-none">{_('No plugins are installed.')}</td></tr>}
          {plugins.map((m) => (
            <tr key={m.slug} data-on={m.on || undefined}>
              <td><strong className="wn-title">{m.label}</strong>
                <div className="wn-actions wn-actions--show">
                  <button type="button" onClick={() => void toggle(m)}>{m.on ? _('Turn off') : _('Turn on')}</button>
                  {m.on && m.settings && <Link href={m.settings}>{_('Settings')}</Link>}
                </div>
              </td>
              <td>{m.description}{(m.version || m.author) && <p className="wn-hint">{[m.version && _('Version {version}', { version: m.version }), m.author && _('By {name}', { name: m.author })].filter(Boolean).join(' | ')}</p>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
