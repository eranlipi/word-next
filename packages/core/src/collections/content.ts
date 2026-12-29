import type { CollectionConfig, Field } from 'payload'
import { editors, loggedIn, ownDraftsOrEditor, publishedOrLoggedIn } from '../access'
import type { ContentDefinition, SiteDefinition } from '../define'
import { all, type Text } from '../lib/words'
import { afterContentChange, afterContentDelete, authorField, guardPublishing, layoutField, seoField, slugField } from '../fields'

const LIST = '@word-next/core/admin/ListView#ListView'
const EDITOR = '@word-next/core/admin/EditorView#EditorView'

type Options = { slug: string; singular: Text; plural: Text; path: string; site: SiteDefinition; fields?: Field[]; authorsCanCreate: boolean; reserved?: string[]; columns: string[] }

function contentCollection(o: Options): CollectionConfig {
  return {
    slug: o.slug,
    labels: { singular: o.singular, plural: o.plural },
    trash: true,
    defaultSort: '-updatedAt',
    lockDocuments: false,
    versions: { maxPerDoc: 30, drafts: { autosave: false } },
    access: {
      read: publishedOrLoggedIn,
      readVersions: loggedIn,
      create: o.authorsCanCreate ? loggedIn : editors,
      update: ownDraftsOrEditor,
      delete: ownDraftsOrEditor,
    },
    admin: {
      useAsTitle: 'title',
      components: { views: { list: { Component: LIST }, edit: { default: { Component: EDITOR } } } },
    },
    custom: { wn: { kind: 'content', path: o.path, columns: o.columns } },
    hooks: { beforeChange: [guardPublishing], afterChange: [afterContentChange], afterDelete: [afterContentDelete] },
    fields: [
      { name: 'title', label: all('Title'), type: 'text', required: true },
      layoutField(o.site.blocks),
      slugField(o.reserved),
      { name: 'publishedAt', label: all('Publish date'), type: 'date', admin: { position: 'sidebar' } },
      authorField,
      ...(o.fields ?? []),
      seoField,
    ],
  }
}

export const postsCollection = (site: SiteDefinition) =>
  contentCollection({
    slug: 'posts', singular: all('Post'), plural: all('Posts'), path: site.blogPath, site, authorsCanCreate: true, columns: ['author', 'categories'],
    reserved: ['page', 'category'],
    fields: [
      { name: 'categories', label: all('Categories'), type: 'relationship', relationTo: 'categories' as never, hasMany: true },
      { name: 'excerpt', label: all('Excerpt'), type: 'textarea' },
      { name: 'image', label: all('Main image'), type: 'upload', relationTo: 'media' as never },
    ],
  })

export const pagesCollection = (site: SiteDefinition) =>
  contentCollection({
    slug: 'pages', singular: all('Page'), plural: all('Pages'), path: '', site, authorsCanCreate: false, columns: ['author'],
    reserved: ['admin', 'api', 'preview', 'editor-canvas', site.blogPath, ...(site.content ?? []).map((c) => c.path)],
  })

export const customCollection = (def: ContentDefinition, site: SiteDefinition) =>
  contentCollection({ ...def, site, authorsCanCreate: true, columns: ['author'], reserved: ['page'] })
