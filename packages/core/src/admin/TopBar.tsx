import type { ServerProps } from 'payload'
import React from 'react'
import { getPluginState, liveContent } from '../lib/plugins'
import { getSite } from '../lib/registry'
import { say, words } from '../lib/words'
import { LanguageLinks, LogoutLink } from './client'

/** The dark bar at the top of every admin screen. */
export async function TopBar({ user, payload, i18n }: ServerProps) {
  if (!user) return null
  const _ = words(i18n.language)
  const u = user as unknown as { id: number; name?: string; email?: string; role?: string }
  const settings = (await payload.findGlobal({ slug: 'settings' as never })) as { siteName?: string }
  const site = getSite()
  const types = [
    { slug: 'posts', label: _('Post') },
    ...(u.role === 'author' ? [] : [{ slug: 'pages', label: _('Page') }]),
    ...liveContent(site, await getPluginState(payload)).map((c) => ({ slug: c.slug, label: say(c.singular, i18n.language) })),
    { slug: 'media', label: _('Media file') },
  ]
  return (
    <header className="wn-bar">
      <a href="/" target="_blank" rel="noreferrer" className="wn-bar__site" title={_('View site')}>⌂ {settings.siteName || site.name}</a>
      <details className="wn-bar__menu">
        <summary>+ {_('New')}</summary>
        <div>
          {types.map((t) => <a key={t.slug} href={t.slug === 'media' ? '/admin/collections/media' : `/admin/collections/${t.slug}/create`}>{t.label}</a>)}
        </div>
      </details>
      <span className="wn-bar__space" />
      <details className="wn-bar__menu wn-bar__menu--end">
        <summary>{_('Hello, {name}', { name: u.name || u.email || '' })}</summary>
        <div>
          <a href={`/admin/collections/users/${u.id}`}>{_('My profile')}</a>
          <LanguageLinks />
          <LogoutLink />
        </div>
      </details>
    </header>
  )
}
