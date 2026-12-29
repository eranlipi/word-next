import { APIError, type CollectionConfig } from 'payload'
import { adminField, admins, anyone, editors, isAdmin, isEditor, loggedIn } from '../access'
import type { SiteDefinition } from '../define'
import { emit } from '../events'
import { refreshAfterChange, refreshAfterDelete, slugField } from '../fields'

const LIST = '@word-next/core/admin/ListView#ListView'

export const categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'קטגוריה', plural: 'קטגוריות' },
  access: { read: anyone, create: editors, update: editors, delete: editors },
  admin: { useAsTitle: 'name', components: { views: { list: { Component: LIST } } } },
  custom: { wn: { columns: ['slug'] } },
  hooks: { afterChange: [refreshAfterChange], afterDelete: [refreshAfterDelete] },
  fields: [
    { name: 'name', label: 'שם', type: 'text', required: true },
    { name: 'description', label: 'תיאור', type: 'textarea' },
    slugField(),
  ],
}

export const media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'קובץ', plural: 'מדיה' },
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
    { name: 'alt', label: 'טקסט חלופי', type: 'text', admin: { description: 'מה רואים בתמונה. חשוב לנגישות ולגוגל.' } },
    { name: 'caption', label: 'כיתוב', type: 'text' },
  ],
}

export const menus = (site: SiteDefinition): CollectionConfig => {
  const linkFields = [
    { name: 'label', label: 'טקסט', type: 'text' as const, required: true },
    {
      name: 'page', label: 'עמוד באתר', type: 'relationship' as const,
      relationTo: ['pages', 'posts', 'categories', ...(site.content ?? []).map((c) => c.slug)] as never,
    },
    { name: 'url', label: 'או כתובת אחרת', type: 'text' as const, admin: { description: `למשל /${site.blogPath} או https://example.com` } },
    { name: 'newTab', label: 'לפתוח בלשונית חדשה', type: 'checkbox' as const },
  ]
  return {
    slug: 'menus',
    labels: { singular: 'תפריט', plural: 'תפריטים' },
    access: { read: loggedIn, create: editors, update: editors, delete: editors },
    admin: { useAsTitle: 'name', components: { views: { list: { Component: LIST } } } },
    custom: { wn: { columns: ['location'] } },
    hooks: { afterChange: [refreshAfterChange], afterDelete: [refreshAfterDelete] },
    fields: [
      { name: 'name', label: 'שם התפריט', type: 'text', required: true },
      {
        name: 'location', label: 'מיקום', type: 'select', required: true, unique: true,
        options: [{ label: 'ראש האתר', value: 'header' }, { label: 'תחתית האתר', value: 'footer' }],
      },
      {
        name: 'items', label: 'פריטים', type: 'array', labels: { singular: 'פריט', plural: 'פריטים' },
        fields: [...linkFields, { name: 'children', label: 'תת-תפריט', type: 'array', labels: { singular: 'פריט', plural: 'פריטים' }, fields: linkFields }],
      },
    ],
  }
}

export const users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'משתמש', plural: 'משתמשים' },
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
      ({ data }) => {
        if (data?.password && String(data.password).length < 10) throw new APIError('הסיסמה צריכה להיות באורך 10 תווים לפחות.', 400, undefined, true)
        return data
      },
    ],
    beforeChange: [
      async ({ data, operation, req }) => {
        // The first person to register runs the site.
        if (operation === 'create' && (await req.payload.count({ collection: 'users' as never, req, overrideAccess: true })).totalDocs === 0) data.role = 'admin'
        return data
      },
    ],
    beforeDelete: [
      async ({ id, req }) => {
        const target = (await req.payload.findByID({ collection: 'users' as never, id, req, overrideAccess: true })) as { role?: string }
        const others = await req.payload.count({ collection: 'users' as never, req, overrideAccess: true, where: { and: [{ role: { equals: 'admin' } }, { id: { not_equals: id } }] } })
        if (target.role === 'admin' && others.totalDocs === 0) throw new APIError('אי אפשר למחוק את המנהל האחרון.', 400, undefined, true)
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
    { name: 'name', label: 'שם', type: 'text', required: true },
    {
      name: 'role', label: 'תפקיד', type: 'select', required: true, defaultValue: 'author', saveToJWT: true,
      access: { create: adminField, update: adminField },
      options: [{ label: 'מנהל', value: 'admin' }, { label: 'עורך', value: 'editor' }, { label: 'כותב', value: 'author' }],
      admin: { description: 'כותב שומר טיוטות. עורך מפרסם. מנהל גם מנהל משתמשים, מודולים והגדרות.' },
    },
  ],
}
