import 'server-only'
import config from '@payload-config'
import { draftMode, headers } from 'next/headers'
import { getPayload, type Payload, type Where } from 'payload'
import { cache } from 'react'
import type { SiteDefinition } from '../define'
import { getPluginState, liveContent, pluginSettingsSlug } from '../lib/plugins'
import { getSite } from '../lib/registry'
import { toSharedValues, type SharedValues } from '../lib/tokens'
import { say, words } from '../lib/words'
import { pathOf } from './paths'

export { pathOf } from './paths'

export type Doc = Record<string, unknown> & { id: number | string; title?: string; slug?: string; layout?: Record<string, unknown>[]; publishedAt?: string; updatedAt?: string; _status?: string }

export type SiteContext = {
  payload: Payload
  site: SiteDefinition
  settings: Record<string, unknown>
  appearance: Record<string, unknown>
  plugins: Record<string, boolean>
  values: SharedValues
  /** True when a signed-in user is previewing a draft. */
  preview: boolean
}

const isPreview = cache(async (payload: Payload) => {
  if (!(await draftMode()).isEnabled) return false
  const { user } = await payload.auth({ headers: await headers() })
  return Boolean(user)
})

/** Everything a page needs that is not the page itself. Read once per request. */
export const getContext = cache(async (): Promise<SiteContext> => {
  const payload = await getPayload({ config })
  const [settings, appearance, plugins, preview] = await Promise.all([
    payload.findGlobal({ slug: 'settings' as never, depth: 1 }) as Promise<Record<string, unknown>>,
    payload.findGlobal({ slug: 'appearance' as never, depth: 1 }) as Promise<Record<string, unknown>>,
    getPluginState(payload),
    isPreview(payload),
  ])
  return { payload, site: getSite(), settings, appearance, plugins, values: toSharedValues(settings.values), preview }
})

export const getPluginSettings = cache(async (slug: string): Promise<Record<string, unknown> | null> => {
  const { payload, plugins } = await getContext()
  if (!plugins[slug]) return null
  return (await payload.findGlobal({ slug: pluginSettingsSlug(slug) as never, depth: 1 })) as Record<string, unknown>
})

const published = { _status: { equals: 'published' } } as const

export const findBySlug = cache(async (collection: string, slug: string): Promise<Doc | null> => {
  const { payload, preview } = await getContext()
  const where: Where = preview ? { slug: { equals: slug } } : { and: [{ slug: { equals: slug } }, published] }
  const res = await payload.find({ collection: collection as never, where, draft: preview, limit: 1, depth: 2, pagination: false })
  return hideAuthor(res.docs[0] as unknown as Doc) ?? null
})

export const findById = cache(async (collection: string, id: number | string): Promise<Doc | null> => {
  const { payload, preview } = await getContext()
  const doc = (await payload.findByID({ collection: collection as never, id, draft: preview, depth: 2, disableErrors: true })) as Doc | null
  return doc && (preview || doc._status === 'published') ? hideAuthor(doc) : null
})

export async function listDocs(collection: string, { page = 1, limit = 9, where, sort = '-publishedAt' }: { page?: number; limit?: number; where?: Where; sort?: string } = {}) {
  const { payload } = await getContext()
  const res = await payload.find({ collection: collection as never, where: where ? { and: [published, where] } : published, sort, page, limit, depth: 1 })
  return { docs: (res.docs as unknown as Doc[]).map((d) => hideAuthor(d)), page: res.page ?? 1, totalPages: res.totalPages }
}

/** Only the author's name ever reaches the public site. */
function hideAuthor<T extends Doc | undefined | null>(doc: T): T {
  if (!doc) return doc
  const author = doc.author as { name?: string } | number | null | undefined
  return { ...doc, author: author && typeof author === 'object' ? { name: author.name } : null }
}

export type Archive = { title: string; collection: string; path: string; docs: Doc[]; page: number; totalPages: number }
export type Route =
  | { kind: 'page'; doc: Doc }
  | { kind: 'post'; doc: Doc; collection: string; path: string }
  | { kind: 'archive'; archive: Archive; home?: boolean }

/** Finds what a URL shows. The order is the same idea as WordPress's template hierarchy. */
export const resolveRoute = cache(async (joined: string): Promise<Route | null> => {
  const { site, settings, plugins } = await getContext()
  const parts = joined ? joined.split('/') : []
  const limit = Number(settings.postsPerPage) || 9
  const blog = { slug: 'posts', path: site.blogPath, plural: words(site.lang)('Blog'), sort: undefined }

  if (parts.length === 0) {
    const home = settings.homepage as { id: number } | number | null | undefined
    const id = home && typeof home === 'object' ? home.id : home
    const doc = id ? await findById('pages', id) : null
    if (doc) return { kind: 'page', doc }
    return { kind: 'archive', home: true, archive: { title: String(settings.siteName ?? ''), collection: 'posts', path: blog.path, ...(await listDocs('posts', { limit })) } }
  }

  const type = [blog, ...liveContent(site, plugins)].find((t) => t.path === parts[0])
  if (type) {
    const rest = parts.slice(1)
    if (type.slug === 'posts' && rest[0] === 'category' && rest[1]) {
      const { payload } = await getContext()
      const cat = (await payload.find({ collection: 'categories' as never, where: { slug: { equals: rest[1] } }, limit: 1 })).docs[0] as unknown as { id: number; name: string } | undefined
      const page = pageNumber(rest.slice(2))
      if (!cat || !page) return null
      const list = await listDocs('posts', { limit, page, where: { categories: { in: [cat.id] } } })
      if (page > 1 && !list.docs.length) return null
      return { kind: 'archive', archive: { title: cat.name, collection: 'posts', path: `${type.path}/category/${rest[1]}`, ...list } }
    }
    const page = pageNumber(rest)
    if (page) {
      const list = await listDocs(type.slug, { limit, page, sort: type.sort })
      if (page > 1 && !list.docs.length) return null
      return { kind: 'archive', archive: { title: say(type.plural, site.lang), collection: type.slug, path: type.path, ...list } }
    }
    if (rest.length !== 1) return null
    const doc = await findBySlug(type.slug, rest[0])
    return doc ? { kind: 'post', doc, collection: type.slug, path: type.path } : null
  }

  if (parts.length !== 1) return null
  const doc = await findBySlug('pages', parts[0])
  return doc ? { kind: 'page', doc } : null
})

/** [] is page 1, ['page','3'] is page 3, anything else is not a page number. */
const pageNumber = (rest: string[]): number | null => {
  if (!rest.length) return 1
  if (rest.length === 2 && rest[0] === 'page' && /^[1-9]\d{0,4}$/.test(rest[1]) && rest[1] !== '1') return Number(rest[1])
  return null
}

export type MenuLink = { label: string; href: string; newTab: boolean; children: MenuLink[] }

export const getMenu = cache(async (location: 'header' | 'footer'): Promise<MenuLink[]> => {
  const { payload, site, settings, plugins } = await getContext()
  const homeId = (settings.homepage as { id?: number } | null)?.id
  const off = new Set((site.content ?? []).filter((c) => c.plugin && !plugins[c.plugin]).map((c) => c.slug))
  const res = await payload.find({ collection: 'menus' as never, where: { location: { equals: location } }, limit: 1, depth: 1 })
  const toLinks = (rows: unknown): MenuLink[] =>
    (Array.isArray(rows) ? rows : []).flatMap((row) => {
      const target = row.page?.value as Doc | null | undefined
      const isDoc = target && typeof target === 'object'
      // A link to something unpublished or deleted is left out instead of leading to a 404.
      if (row.page && (!isDoc || off.has(row.page.relationTo) || target.deletedAt || (row.page.relationTo !== 'categories' && target._status !== 'published'))) return []
      const href = isDoc ? (row.page.relationTo === 'pages' && target.id === homeId ? '/' : pathOf(row.page.relationTo, String(target.slug), site)) : String(row.url || '/')
      return [{ label: String(row.label), href, newTab: Boolean(row.newTab), children: toLinks(row.children) }]
    })
  return toLinks((res.docs[0] as unknown as { items?: unknown })?.items)
})
