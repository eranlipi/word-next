import type { ServerProps } from 'payload'
import Link from 'next/link'
import React from 'react'
import { shortDate } from './api'
import { getSite } from '../lib/registry'
import { QuickDraft } from './QuickDraft'

/** The first screen after signing in: what is on the site, what changed, and a quick draft. */
export async function Dashboard({ payload, user }: ServerProps) {
  if (!user) return null
  const site = getSite()
  const types = [{ slug: 'posts', plural: 'פוסטים' }, { slug: 'pages', plural: 'עמודים' }, ...(site.content ?? [])]
  const base = { user, overrideAccess: false } as const
  const counts = await Promise.all(types.map(async (t) => ({ ...t, n: (await payload.count({ collection: t.slug as never, ...base })).totalDocs })))
  const files = (await payload.count({ collection: 'media' as never, ...base })).totalDocs
  const recent = (await Promise.all(types.map(async (t) => (await payload.find({ collection: t.slug as never, ...base, draft: true, sort: '-updatedAt', limit: 6, depth: 0 })).docs.map((d) => ({ ...(d as unknown as { id: number; title?: string; updatedAt: string; _status?: string }), type: t.slug })))))
    .flat().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  const settings = (await payload.findGlobal({ slug: 'settings' as never, depth: 0 })) as { homepage?: unknown; siteName?: string }
  const admin = (user as { role?: string }).role === 'admin'
  const steps = [
    { done: Boolean(settings.siteName && settings.siteName !== 'האתר שלי'), text: 'לתת שם לאתר', href: '/admin/globals/settings' },
    { done: Boolean(settings.homepage), text: 'ליצור עמוד בית ולבחור אותו בהגדרות', href: '/admin/collections/pages/create' },
    { done: (await payload.count({ collection: 'menus' as never, ...base })).totalDocs > 0, text: 'לבנות תפריט עליון', href: '/admin/collections/menus/create' },
  ]
  const drafts = recent.filter((d) => d._status !== 'published').slice(0, 5)

  return (
    <div className="wn-page">
      <div className="wn-head"><h1>לוח בקרה</h1></div>
      <div className="wn-dash">
        {admin && steps.some((s) => !s.done) && (
          <section className="wn-card wn-card--wide">
            <h2>צעדים ראשונים</h2>
            <ul className="wn-steps">{steps.map((s) => <li key={s.href} data-done={s.done || undefined}>{s.done ? <span>{s.text}</span> : <Link href={s.href}>{s.text}</Link>}</li>)}</ul>
          </section>
        )}
        <section className="wn-card">
          <h2>במבט מהיר</h2>
          <ul className="wn-glance">
            {counts.map((c) => <li key={c.slug}><Link href={`/admin/collections/${c.slug}`}><b>{c.n}</b> {c.plural}</Link></li>)}
            <li><Link href="/admin/collections/media"><b>{files}</b> קבצי מדיה</Link></li>
          </ul>
        </section>
        <section className="wn-card">
          <h2>טיוטה מהירה</h2>
          <QuickDraft />
          {drafts.length > 0 && <><h3>הטיוטות האחרונות</h3><ul className="wn-recent">{drafts.map((d) => <li key={`${d.type}-${d.id}`}><Link href={`/admin/collections/${d.type}/${d.id}`}>{d.title || 'ללא כותרת'}</Link></li>)}</ul></>}
        </section>
        <section className="wn-card">
          <h2>פעילות אחרונה</h2>
          {recent.length ? (
            <ul className="wn-recent">{recent.slice(0, 8).map((d) => <li key={`${d.type}-${d.id}`}><time>{shortDate(d.updatedAt)}</time><Link href={`/admin/collections/${d.type}/${d.id}`}>{d.title || 'ללא כותרת'}</Link></li>)}</ul>
          ) : <p className="wn-hint">עוד לא נכתב כאן כלום.</p>}
        </section>
      </div>
    </div>
  )
}
