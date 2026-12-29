import { DefaultTemplate } from '@payloadcms/next/templates'
import type { AdminViewServerProps } from 'payload'
import { redirect } from 'next/navigation'
import React from 'react'
import { isAdmin } from '../access'
import { getPluginState, pluginSettingsSlug } from '../lib/plugins'
import { getSite } from '../lib/registry'
import { say } from '../lib/words'
import { PluginList } from './PluginList'

export async function PluginsView({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { req, permissions, visibleEntities, locale } = initPageResult
  if (!isAdmin(req)) redirect('/admin')
  const state = await getPluginState(req.payload)
  const plugins = (getSite().plugins ?? []).map((m) => ({
    slug: m.slug, label: say(m.label, req.i18n.language), description: say(m.description, req.i18n.language), version: m.version ?? '', author: m.author ?? '', on: state[m.slug],
    settings: m.settings?.length ? `/admin/globals/${pluginSettingsSlug(m.slug)}` : null,
  }))
  return (
    <DefaultTemplate i18n={req.i18n} locale={locale} params={params} payload={req.payload} permissions={permissions} req={req} searchParams={searchParams} user={req.user ?? undefined} visibleEntities={visibleEntities}>
      <PluginList plugins={plugins} />
    </DefaultTemplate>
  )
}
