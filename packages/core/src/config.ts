import path from 'node:path'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { s3Storage } from '@payloadcms/storage-s3'
import { en } from '@payloadcms/translations/languages/en'
import { he } from '@payloadcms/translations/languages/he'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { customCollection, pagesCollection, postsCollection } from './collections/content'
import { categories, media, menus, users } from './collections/system'
import type { SiteDefinition } from './define'
import { registerHandlers } from './events'
import { appearance, pluginSettings, pluginState, settings } from './globals'
import { closedWhenOff, pluginEndpoints } from './lib/plugins'
import { setSite } from './lib/registry'
import { isRTL, pickDefaults, LANGUAGES } from './lib/words'

const need = (name: string): string => {
  const value = process.env[name]
  // "next build" compiles pages without touching the database, so it may run without secrets.
  if (!value && process.env.NEXT_PHASE !== 'phase-production-build') throw new Error(`Missing ${name}. Run "npm run setup" or see .env.example.`)
  return value ?? ''
}

/** Builds the Payload config for one site. */
export function createConfig(definition: SiteDefinition, root: string) {
  const { lang } = definition
  const plugins = definition.plugins ?? []
  const site: SiteDefinition = {
    ...definition,
    dir: definition.dir ?? (isRTL(lang) ? 'rtl' : 'ltr'),
    content: [...(definition.content ?? []), ...plugins.flatMap((p) => (p.content ?? []).map((c) => ({ ...c, plugin: p.slug })))],
    blocks: definition.blocks.map((b) => ({ ...b, fields: pickDefaults(b.fields, lang) })),
  }
  setSite(site)
  registerHandlers(plugins.filter((m) => m.on).map((m) => ({ plugin: m.slug, handlers: m.on! })))
  const siteURL = process.env.SITE_URL || ''
  const smtp = process.env.SMTP_HOST

  const collections = [
    pagesCollection(site), postsCollection(site), ...(site.content ?? []).map((c) => (c.plugin ? closedWhenOff(customCollection(c, site), c.plugin) : customCollection(c, site))),
    categories, media, menus(site), users, ...plugins.flatMap((p) => (p.collections ?? []).map((c) => closedWhenOff(c, p.slug))),
  ]
  const globals = [settings, appearance, pluginState, ...plugins.filter((m) => m.settings?.length).map(pluginSettings)]

  return buildConfig({
    secret: need('PAYLOAD_SECRET'),
    serverURL: siteURL,
    csrf: siteURL ? [siteURL] : [],
    telemetry: false,
    graphQL: { disable: true },
    endpoints: pluginEndpoints(plugins),
    db: postgresAdapter({
      pool: { connectionString: need('DATABASE_URL') },
      migrationDir: path.resolve(root, 'migrations'),
      // Schema changes always go through migration files, in development too.
      push: false,
      // Blocks live in a JSON column, so a new block needs no migration.
      blocksAsJSON: true,
    }),
    sharp,
    i18n: { fallbackLanguage: lang in LANGUAGES ? (lang as keyof typeof LANGUAGES) : 'en', supportedLanguages: { en, he } },
    // Editors have no use for the raw API tab.
    collections: collections.map((c) => ({ ...c, admin: { ...c.admin, hideAPIURL: true } })),
    globals: globals.map((g) => ({ ...g, admin: { ...g.admin, hideAPIURL: true } })),
    admin: {
      user: users.slug,
      theme: 'light',
      avatar: 'default',
      meta: { titleSuffix: ` | ${site.name}`, robots: 'noindex, nofollow' },
      importMap: { baseDir: root, importMapFile: path.resolve(root, 'app/(payload)/admin/importMap.js') },
      components: {
        header: ['@word-next/core/admin/TopBar#TopBar'],
        Nav: '@word-next/core/admin/Nav#Nav',
        graphics: { Logo: '@word-next/core/admin/Logo#Logo', Icon: '@word-next/core/admin/Logo#Icon' },
        views: {
          dashboard: { Component: '@word-next/core/admin/Dashboard#Dashboard' },
          plugins: { Component: '@word-next/core/admin/PluginsView#PluginsView', path: '/plugins', exact: true },
        },
      },
    },
    ...(smtp
      ? {
          email: nodemailerAdapter({
            defaultFromAddress: process.env.SMTP_FROM || 'no-reply@example.com',
            defaultFromName: site.name,
            transportOptions: { host: smtp, port: Number(process.env.SMTP_PORT || 587), auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } },
          }),
        }
      : {}),
    plugins: [
      s3Storage({
        enabled: Boolean(process.env.S3_BUCKET),
        collections: { media: true },
        bucket: process.env.S3_BUCKET || '',
        config: {
          region: process.env.S3_REGION || 'auto',
          endpoint: process.env.S3_ENDPOINT || undefined,
          forcePathStyle: Boolean(process.env.S3_ENDPOINT),
          credentials: { accessKeyId: process.env.S3_ACCESS_KEY_ID || '', secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '' },
        },
      }),
    ],
    typescript: { outputFile: path.resolve(root, 'payload-types.ts') },
  })
}
