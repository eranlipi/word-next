import { APIError, type Block, type CollectionBeforeChangeHook, type CollectionAfterChangeHook, type CollectionAfterDeleteHook, type Field, type FieldHook, type GlobalAfterChangeHook } from 'payload'
import { editorField } from './access'
import { emit } from './events'
import { slugify } from './lib/slug'
import { all, words } from './lib/words'

const fillSlug =
  (reserved: string[]): FieldHook =>
  async ({ value, data, originalDoc, collection, req }) => {
    const typed = typeof value === 'string' ? slugify(value) : ''
    const base = typed || slugify(String(data?.title ?? data?.name ?? originalDoc?.title ?? ''))
    if (!base || !collection) return value || undefined
    let candidate = reserved.includes(base) ? `${base}-1` : base
    for (let n = 2; n < 50; n++) {
      const clash = await req.payload.find({
        collection: collection.slug as never, req, depth: 0, limit: 1, trash: true, overrideAccess: true,
        where: { and: [{ slug: { equals: candidate } }, ...(originalDoc?.id ? [{ id: { not_equals: originalDoc.id } }] : [])] },
      })
      if (!clash.totalDocs) break
      candidate = `${base}-${n}`
    }
    return candidate
  }

export const slugField = (reserved: string[] = []): Field => ({
  name: 'slug',
  label: all('URL'),
  type: 'text',
  unique: true,
  index: true,
  admin: { position: 'sidebar', description: all('Created from the title. You can change it.') },
  hooks: { beforeValidate: [fillSlug(reserved)] },
})

export const seoField: Field = {
  name: 'seo',
  label: all('Search engines'),
  type: 'group',
  fields: [
    { name: 'title', label: all('Title in search results'), type: 'text', admin: { description: all('Empty: the page title') } },
    { name: 'description', label: all('Description'), type: 'textarea', admin: { description: all('Up to 160 characters') } },
    { name: 'image', label: all('Sharing image'), type: 'upload', relationTo: 'media' as never },
    { name: 'noindex', label: all('Hide from search engines'), type: 'checkbox', defaultValue: false },
  ],
}

export const layoutField = (blocks: Block[]): Field => ({ name: 'layout', label: all('Content'), type: 'blocks', blocks })

export const authorField: Field = {
  name: 'author',
  label: all('Author|of a post'),
  type: 'relationship',
  relationTo: 'users' as never,
  defaultValue: ({ user }) => user?.id,
  access: { update: editorField },
  admin: { position: 'sidebar' },
}

/** Authors can write, but only editors and admins can publish. The author is always the signed-in user for them. */
export const guardPublishing: CollectionBeforeChangeHook = ({ data, req, operation }) => {
  const role = (req.user as { role?: string } | null)?.role
  if (role === 'author') {
    if (data._status === 'published') throw new APIError(words(req.i18n.language)('Only an editor or a manager can publish. You can save a draft.'), 403, undefined, true)
    if (operation === 'create') data.author = req.user!.id
  }
  if (data._status === 'published' && !data.publishedAt) data.publishedAt = new Date().toISOString()
  return data
}

/** Pages are built once and served from cache. Any published change marks them as stale, and each is rebuilt on its next visit. */
export async function refreshSite() {
  try {
    const { revalidatePath } = await import('next/cache')
    revalidatePath('/', 'layout')
  } catch {
    // Outside a Next.js request (seed scripts, migrations) there is no page cache to refresh.
  }
}

export const afterContentChange: CollectionAfterChangeHook = async ({ doc, previousDoc, collection, req }) => {
  const now = doc._status === 'published'
  const before = previousDoc?._status === 'published'
  if (now || before) await refreshSite()
  if (now && !before) await emit('content.published', { collection: collection.slug, doc, req })
  if (!now && before) await emit('content.unpublished', { collection: collection.slug, doc, req })
  return doc
}

export const afterContentDelete: CollectionAfterDeleteHook = async ({ doc, collection, req }) => {
  await refreshSite()
  await emit('content.deleted', { collection: collection.slug, doc, req })
}

export const refreshAfterChange: CollectionAfterChangeHook = async ({ doc }) => { await refreshSite(); return doc }
export const refreshAfterDelete: CollectionAfterDeleteHook = async () => { await refreshSite() }
export const refreshAfterGlobal: GlobalAfterChangeHook = async ({ doc }) => { await refreshSite(); return doc }
