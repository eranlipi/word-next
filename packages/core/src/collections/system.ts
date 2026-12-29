import { APIError, type CollectionConfig } from 'payload'
import { adminField, admins, anyone, editors, isAdmin, isEditor, loggedIn } from '../access'
import type { SiteDefinition } from '../define'
import { maySetUp } from '../lib/setup-code'
import { emit } from '../events'
import { refreshAfterChange, refreshAfterDelete, slugField } from '../fields'
import { all, words } from '../lib/words'

const LIST = '@word-next/core/admin/ListView#ListView'

export const categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: all('Category'), plural: all('Categories') },
  access: { read: anyone, create: editors, update: editors, delete: editors },
  admin: { useAsTitle: 'name', components: { views: { list: { Component: LIST } } } },
  custom: { wn: { columns: ['slug'] } },
  hooks: { afterChange: [refreshAfterChange], afterDelete: [refreshAfterDelete] },
  fields: [
    { name: 'name', label: all('Name'), type: 'text', required: true },
    { name: 'description', label: all('Description'), type: 'textarea' },
    slugField(),
  ],
}

export const media: CollectionConfig = {
  slug: 'media',
  labels: { singular: all('File'), plural: all('Media') },
  access: {
    read: anyone,
    create: loggedIn,
    update: loggedIn,
    delete: editors,
  },
  admin: { useAsTitle: 'filename', components: { views: { list: { Component: '@word-next/core/admin/MediaLibrary#MediaLibraryView' } } } },
  hooks: { afterChange: [refreshAfterChange], afterDelete: [refreshAfterDelete] },
  upload: {
    staticDir: process.env.MEDIA_DIR || 'media',
    // SVG is left out on purpose: it can carry scripts.
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif', 'application/pdf', 'video/mp4'],
    adminThumbnail: 'small',
    focalPoint: true,
    imageSizes: [
      { name: 'small', width: 480, withoutEnlargement: true, formatOptions: { format: 'webp', options: { quality: 80 } } },
      { name: 'medium', width: 960, withoutEnlargement: true, formatOptions: { format: 'webp', options: { quality: 80 } } },
      { name: 'large', width: 1600, withoutEnlargement: true, formatOptions: { format: 'webp', options: { quality: 80 } } },
    ],
  },
  fields: [
    { name: 'alt', label: all('Alt text'), type: 'text', admin: { description: all('What the picture shows. It matters for accessibility and for search.') } },
    { name: 'caption', label: all('Caption'), type: 'text' },
  ],
}

export const menus = (site: SiteDefinition): CollectionConfig => {
  const linkFields = [
    { name: 'label', label: all('Text'), type: 'text' as const, required: true },
    {
      name: 'page', label: all('Page on this site'), type: 'relationship' as const,
      relationTo: ['pages', 'posts', 'categories', ...(site.content ?? []).map((c) => c.slug)] as never,
    },
    { name: 'url', label: all('Or another address'), type: 'text' as const, admin: { description: all('Such as {path} or https://example.com', { path: `/${site.blogPath}` }) } },
    { name: 'newTab', label: all('Open in a new tab'), type: 'checkbox' as const },
  ]
  return {
    slug: 'menus',
    labels: { singular: all('Menu|singular'), plural: all('Menus') },
    access: { read: loggedIn, create: editors, update: editors, delete: editors },
    admin: { useAsTitle: 'name', components: { views: { list: { Component: LIST } } } },
    custom: { wn: { columns: ['location'] } },
    hooks: { afterChange: [refreshAfterChange], afterDelete: [refreshAfterDelete] },
    fields: [
      { name: 'name', label: all('Menu name'), type: 'text', required: true },
      {
        name: 'location', label: all('Location'), type: 'select', required: true, unique: true,
        options: [{ label: all('Top of the site'), value: 'header' }, { label: all('Bottom of the site'), value: 'footer' }],
      },
      {
        name: 'items', label: all('Items'), type: 'array', labels: { singular: all('Item'), plural: all('Items') },
        fields: [...linkFields, { name: 'children', label: all('Submenu'), type: 'array', labels: { singular: all('Item'), plural: all('Items') }, fields: linkFields }],
      },
    ],
  }
}

export const users: CollectionConfig = {
  slug: 'users',
  labels: { singular: all('User'), plural: all('Users') },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000,
    tokenExpiration: 12 * 60 * 60,
    cookies: { sameSite: 'Lax', secure: process.env.NODE_ENV === 'production' && (process.env.SITE_URL ?? '').startsWith('https') },
  },
  access: {
    admin: ({ req }) => Boolean(req.user),
    create: admins,
    read: ({ req }) => (isEditor(req) ? true : req.user ? { id: { equals: req.user.id } } : false),
    update: ({ req }) => (isAdmin(req) ? true : req.user ? { id: { equals: req.user.id } } : false),
    delete: admins,
    unlock: admins,
  },
  admin: { useAsTitle: 'name', components: { views: { list: { Component: LIST } } } },
  custom: { wn: { columns: ['email', 'role'] } },
  hooks: {
    beforeValidate: [
      ({ data, req }) => {
        if (data?.password && String(data.password).length < 10) throw new APIError(words(req.i18n.language)('The password must have at least 10 characters.'), 400, undefined, true)
        return data
      },
    ],
    beforeChange: [
      async ({ data, operation, req }) => {
        // The first person to register runs the site.
        if (operation === 'create' && (await req.payload.count({ collection: 'users' as never, req, overrideAccess: true })).totalDocs === 0) {
          // The site's own scripts are trusted. Anyone from outside needs the owner's link, when there is one.
          if (req.payloadAPI !== 'local' && !maySetUp(req.headers)) throw new APIError(words(req.i18n.language)('Open the setup link you received to create the first manager.'), 403, undefined, true)
          data.role = 'admin'
        }
        return data
      },
    ],
    beforeDelete: [
      async ({ id, req }) => {
        const target = (await req.payload.findByID({ collection: 'users' as never, id, req, overrideAccess: true })) as { role?: string }
        const others = await req.payload.count({ collection: 'users' as never, req, overrideAccess: true, where: { and: [{ role: { equals: 'admin' } }, { id: { not_equals: id } }] } })
        if (target.role === 'admin' && others.totalDocs === 0) throw new APIError(words(req.i18n.language)('You cannot delete the last manager.'), 400, undefined, true)
      },
    ],
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation === 'create') await emit('user.created', { doc, req })
        return doc
      },
    ],
  },
  fields: [
    { name: 'name', label: all('Name'), type: 'text', required: true },
    {
      name: 'role', label: all('Role'), type: 'select', required: true, defaultValue: 'author', saveToJWT: true,
      access: { create: adminField, update: adminField },
      options: [{ label: all('Manager'), value: 'admin' }, { label: all('Editor'), value: 'editor' }, { label: all('Author'), value: 'author' }],
      admin: { className: 'wn-role', description: all('Authors save drafts. Editors publish. Managers also handle users, plugins and settings.') },
    },
  ],
}
