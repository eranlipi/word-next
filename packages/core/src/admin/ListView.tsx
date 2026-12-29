import type { CollectionConfig, ListViewServerProps, Where } from 'payload'
import React from 'react'
import { isEditor } from '../access'
import { pathOf } from '../site/paths'
import { getSite } from '../lib/registry'
import { say, words } from '../lib/words'
import { ListTable, type Row } from './ListTable'

const PER_PAGE = 20
const one = (v: unknown) => (Array.isArray(v) ? v[0] : v) as string | undefined

/** Posts, pages and every other list: status filters, search, bulk actions, quick edit and trash. */
export async function ListView(props: ListViewServerProps) {
  const { payload, user, searchParams, i18n } = props
  const _ = words(i18n.language)
  const label = (v: unknown) => say(v, i18n.language)
  const config = props.collectionConfig as CollectionConfig
  const slug = config.slug as never
  const meta = (config.custom?.wn ?? {}) as { kind?: string; columns?: string[]; readOnly?: boolean }
  const isContent = meta.kind === 'content'
  const params = searchParams ?? {}
  const status = (one(params.status) ?? 'all') as 'all' | 'published' | 'draft' | 'trash'
  const search = one(params.search)?.trim() ?? ''
  const page = Math.max(1, Number(one(params.page)) || 1)
  const base = { collection: slug, user, overrideAccess: false } as const
  const titleField = config.admin?.useAsTitle ?? 'id'

  const byStatus: Record<string, Where> = {
    all: {}, published: { _status: { equals: 'published' } }, draft: { _status: { not_equals: 'published' } }, trash: { deletedAt: { exists: true } },
  }
  const and: Where[] = isContent ? [byStatus[status] ?? {}] : []
  if (search) {
    // Unpublished edits live in the versions table, so search there and then filter by the ids it finds.
    const hits = await payload.find({ ...base, draft: isContent, trash: status === 'trash', where: { [titleField]: { like: search } }, limit: 500, depth: 0, pagination: false })
    and.push({ id: { in: hits.docs.map((d) => (d as { id: number }).id) } })
  }
  const found = await payload.find({
    ...base, where: { and }, trash: status === 'trash', limit: PER_PAGE, page, depth: 1,
    sort: isContent ? '-updatedAt' : titleField,
  })
  const live = found.docs as unknown as Record<string, any>[]
  const drafts = isContent && live.length
    ? ((await payload.find({ ...base, draft: true, trash: status === 'trash', where: { id: { in: live.map((d) => d.id) } }, limit: PER_PAGE, depth: 1 })).docs as unknown as Record<string, any>[])
    : []
  const editor = isEditor({ user } as never)

  const field = (name: string) => config.fields.find((f) => 'name' in f && f.name === name) as { label?: unknown; options?: { label: unknown; value: string }[] } | undefined
  const cell = (doc: Record<string, any>, name: string): string => {
    const v = doc[name]
    const option = field(name)?.options?.find((o) => o.value === v)
    if (option) return label(option.label)
    if (Array.isArray(v)) return v.map((x) => x?.name ?? x?.title ?? '').filter(Boolean).join(', ')
    if (v && typeof v === 'object') return String(v.name ?? v.title ?? v.email ?? '')
    return v == null ? '' : String(v)
  }
  const columns = (meta.columns ?? []).map((name) => ({ name, label: label(field(name)?.label) || (name === 'email' ? _('Email') : name === 'createdAt' ? _('Received') : name) }))

  const rows: Row[] = live.map((d) => {
    const latest = drafts.find((x) => x.id === d.id) ?? d
    const published = d._status === 'published'
    const mine = editor || ((d.author?.id ?? d.author) === user?.id && !published)
    return {
      id: d.id,
      title: String(latest[titleField] || _('(no title)')),
      slug: latest.slug ?? '',
      published,
      pending: published && latest._status === 'draft',
      date: String((published ? d.publishedAt : latest.updatedAt) ?? d.updatedAt ?? ''),
      publishedAt: d.publishedAt ?? null,
      url: isContent && d.slug ? pathOf(config.slug, d.slug, getSite()) : null,
      cells: Object.fromEntries(columns.map((c) => [c.name, c.name === 'createdAt' ? '' : cell(latest, c.name)])),
      createdAt: String(d.createdAt ?? ''),
      editable: isContent ? mine : Boolean(props.hasCreatePermission || editor),
    }
  })

  const counts = isContent
    ? Object.fromEntries(
        await Promise.all(Object.entries(byStatus).map(async ([key, where]) => [key, (await payload.count({ ...base, where, trash: key === 'trash' })).totalDocs])),
      )
    : null

  return (
    <ListTable
      collection={config.slug} plural={label(config.labels?.plural)} singular={label(config.labels?.singular)}
      rows={rows} columns={columns} counts={counts} status={status} search={search}
      page={found.page ?? 1} totalPages={found.totalPages} totalDocs={found.totalDocs}
      canCreate={Boolean(props.hasCreatePermission) && !meta.readOnly} canPublish={editor} canDelete={Boolean(props.hasDeletePermission)} isContent={isContent}
      timeZone={getSite().timeZone}
    />
  )
}
