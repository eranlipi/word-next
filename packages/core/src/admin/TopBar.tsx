import type { ServerProps } from 'payload'
import React from 'react'
import { getSite } from '../lib/registry'
import { LogoutLink } from './client'

/** The dark bar at the top of every admin screen. */
export async function TopBar({ user, payload }: ServerProps) {
  if (!user) return null
  const u = user as unknown as { id: number; name?: string; email?: string; role?: string }
  const settings = (await payload.findGlobal({ slug: 'settings' as never })) as { siteName?: string }
  const site = getSite()
  const types = [
    { slug: 'posts', label: 'פוסט' },
    ...(u.role === 'author' ? [] : [{ slug: 'pages', label: 'עמוד' }]),
    ...(site.content ?? []).map((c) => ({ slug: c.slug, label: c.singular })),
    { slug: 'media', label: 'קובץ מדיה' },
  ]
  return (
    <header className="wn-bar">
      <a href="/" target="_blank" rel="noreferrer" className="wn-bar__site" title="לצפייה באתר">⌂ {settings.siteName || site.name}</a>
      <details className="wn-bar__menu">
        <summary>+ חדש</summary>
        <div>
          {types.map((t) => <a key={t.slug} href={t.slug === 'media' ? '/admin/collections/media' : `/admin/collections/${t.slug}/create`}>{t.label}</a>)}
        </div>
      </details>
      <span className="wn-bar__space" />
      <details className="wn-bar__menu wn-bar__menu--end">
        <summary>שלום, {u.name || u.email}</summary>
        <div>
          <a href={`/admin/collections/users/${u.id}`}>הפרופיל שלי</a>
          <LogoutLink />
        </div>
      </details>
    </header>
  )
}
