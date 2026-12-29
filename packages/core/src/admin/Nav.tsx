import type { ServerProps } from 'payload'
import React from 'react'
import { getModuleState, moduleSettingsSlug } from '../lib/modules'
import { getSite } from '../lib/registry'
import { SideMenu, type MenuEntry } from './client'

/** The side menu, in the order people know from WordPress. Items the user may not open are left out. */
export async function Nav({ payload, user, permissions }: ServerProps) {
  if (!user) return null
  const site = getSite()
  const state = await getModuleState(payload)
  const may = (slug: string, action: 'create' | 'read' | 'update' = 'read') => Boolean((permissions?.collections as Record<string, Record<string, unknown>> | undefined)?.[slug]?.[action])
  const mayGlobal = (slug: string) => Boolean((permissions?.globals as Record<string, Record<string, unknown>> | undefined)?.[slug]?.update)
  const list = (slug: string) => `/admin/collections/${slug}`
  const type = (slug: string, icon: string, plural: string, all: string, add: string, extra: MenuEntry['children'] = []): MenuEntry => ({
    icon, label: plural, href: list(slug),
    children: [{ label: all, href: list(slug) }, ...(may(slug, 'create') ? [{ label: add, href: `${list(slug)}/create` }] : []), ...(extra ?? [])],
  })
  const on = (site.modules ?? []).filter((m) => state[m.slug])

  const entries: MenuEntry[] = [
    { icon: 'dashboard', label: 'לוח בקרה', href: '/admin' },
    type('posts', 'pin', 'פוסטים', 'כל הפוסטים', 'פוסט חדש', may('categories', 'update') ? [{ label: 'קטגוריות', href: list('categories') }] : []),
    { icon: 'media', label: 'מדיה', href: list('media') },
    type('pages', 'page', 'עמודים', 'כל העמודים', 'עמוד חדש'),
    ...(site.content ?? []).map((c) => type(c.slug, 'stack', c.plural, `כל ה${c.plural}`, `${c.singular} חדש`)),
    ...on.flatMap((m) => (m.nav ?? []).map((n) => ({ icon: 'inbox', label: n.label, href: `/admin${n.href}` }))),
    ...(mayGlobal('appearance')
      ? [{ icon: 'brush', label: 'מראה', href: '/admin/globals/appearance', separated: true, children: [{ label: 'עיצוב האתר', href: '/admin/globals/appearance' }, { label: 'תפריטים', href: list('menus') }] }]
      : []),
    ...(mayGlobal('module-state')
      ? [{
          icon: 'plug', label: 'מודולים', href: '/admin/modules',
          children: [{ label: 'מודולים מותקנים', href: '/admin/modules' }, ...on.filter((m) => m.settings?.length).map((m) => ({ label: m.label, href: `/admin/globals/${moduleSettingsSlug(m.slug)}` }))],
        }]
      : []),
    ...(may('users', 'create') ? [{ icon: 'users', label: 'משתמשים', href: list('users') }] : []),
    ...(mayGlobal('settings') ? [{ icon: 'gear', label: 'הגדרות', href: '/admin/globals/settings' }] : []),
  ]
  return <SideMenu entries={entries} />
}
