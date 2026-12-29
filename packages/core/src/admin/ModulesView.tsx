import { DefaultTemplate } from '@payloadcms/next/templates'
import type { AdminViewServerProps } from 'payload'
import { redirect } from 'next/navigation'
import React from 'react'
import { isAdmin } from '../access'
import { getModuleState, moduleSettingsSlug } from '../lib/modules'
import { getSite } from '../lib/registry'
import { say } from '../lib/words'
import { ModuleList } from './ModuleList'

export async function ModulesView({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { req, permissions, visibleEntities, locale } = initPageResult
  if (!isAdmin(req)) redirect('/admin')
  const state = await getModuleState(req.payload)
  const modules = (getSite().modules ?? []).map((m) => ({
    slug: m.slug, label: say(m.label, req.i18n.language), description: say(m.description, req.i18n.language), version: m.version ?? '', on: state[m.slug],
    settings: m.settings?.length ? `/admin/globals/${moduleSettingsSlug(m.slug)}` : null,
  }))
  return (
    <DefaultTemplate i18n={req.i18n} locale={locale} params={params} payload={req.payload} permissions={permissions} req={req} searchParams={searchParams} user={req.user ?? undefined} visibleEntities={visibleEntities}>
      <ModuleList modules={modules} />
    </DefaultTemplate>
  )
}
