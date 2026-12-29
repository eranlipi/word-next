import type { ServerProps } from 'payload'
import React from 'react'
import { getPluginState, liveContent, pluginSettingsSlug } from '../lib/plugins'
import { getSite } from '../lib/registry'
import { say, words } from '../lib/words'
import { SideMenu, type MenuEntry } from './client'

/** The side menu, in the order people know from WordPress. Items the user may not open are left out. */
export async function Nav({ payload, user, permissions, i18n }: ServerProps) {
  if (!user) return null
  const _ = words(i18n.language)
  const site = getSite()
  const state = await getPluginState(payload)
  const may = (slug: string, action: 'create' | 'read' | 'update' = 'read') => Boolean((permissions?.collections as Record<string, Record<string, unknown>> | undefined)?.[slug]?.[action])
  const mayGlobal = (slug: string) => Boolean((permissions?.globals as Record<string, Record<string, unknown>> | undefined)?.[slug]?.update)
  const list = (slug: string) => `/admin/collections/${slug}`
  const type = (slug: string, icon: string, singular: string, plural: string, extra: MenuEntry['children'] = []): MenuEntry => ({
    icon, label: plural, href: list(slug),
    children: [{ label: _('All {plural}', { plural }), href: list(slug) }, ...(may(slug, 'create') ? [{ label: _('New {singular}', { singular }), href: `${list(slug)}/create` }] : []), ...(extra ?? [])],
  })
  const on = (site.plugins ?? []).filter((m) => state[m.slug])

  const entries: MenuEntry[] = [
    { icon: 'dashboard', label: _('Dashboard'), href: '/admin' },
    type('posts', 'pin', _('Post'), _('Posts'), may('categories', 'update') ? [{ label: _('Categories'), href: list('categories') }] : []),
    { icon: 'media', label: _('Media'), href: list('media') },
    type('pages', 'page', _('Page'), _('Pages')),
    ...liveContent(site, state).map((c) => type(c.slug, 'stack', say(c.singular, i18n.language), say(c.plural, i18n.language))),
    ...on.flatMap((m) => (m.nav ?? []).map((n) => ({ icon: 'inbox', label: say(n.label, i18n.language), href: `/admin${n.href}` }))),
    ...(mayGlobal('appearance')
      ? [{ icon: 'brush', label: _('Appearance'), href: '/admin/globals/appearance', separated: true, children: [{ label: _('Site design'), href: '/admin/globals/appearance' }, { label: _('Menus'), href: list('menus') }] }]
      : []),
    ...(mayGlobal('module-state')
      ? [{
          icon: 'plug', label: _('Plugins'), href: '/admin/plugins',
          children: [{ label: _('Installed plugins'), href: '/admin/plugins' }, ...on.filter((m) => m.settings?.length).map((m) => ({ label: say(m.label, i18n.language), href: `/admin/globals/${pluginSettingsSlug(m.slug)}` }))],
        }]
      : []),
    ...(may('users', 'create') ? [{ icon: 'users', label: _('Users'), href: list('users') }] : []),
    ...(mayGlobal('settings') ? [{ icon: 'gear', label: _('Settings'), href: '/admin/globals/settings', children: [{ label: _('General'), href: '/admin/globals/settings' }, { label: _('Email'), href: '/admin/email' }] }] : []),
  ]
  return <SideMenu entries={entries} />
}
