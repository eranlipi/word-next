import type { Block, CollectionConfig, Endpoint, Field, Payload } from 'payload'
import type { DatabaseFactory } from './database'
import type { EventHandlers } from './events'
import type { Text } from './lib/words'

/** Everything the block editor needs to know about a block, beyond its fields. */
export type BlockMeta = {
  /** One emoji or a short symbol, shown on the block's tile. */
  icon?: string
  /** Group heading in the block inserter. */
  category?: Text
  /** Slug of the plugin this block belongs to. The block disappears when the plugin is off. Blocks inside a plugin get it by themselves. */
  plugin?: string
}

export type BlockDefinition = {
  slug: string
  /** Plain text, or one per admin language: { en: 'Hero', he: 'פתיח' }. */
  label: Text
  fields: Field[]
} & BlockMeta

export const defineBlock = (def: BlockDefinition): Block => ({
  slug: def.slug,
  labels: { singular: def.label, plural: def.label },
  fields: def.fields,
  custom: { wn: { icon: def.icon ?? '▦', category: def.category, plugin: def.plugin } },
})

/** Used by the generated registries: ties a block to the plugin whose folder it is in. */
export const ownedBy = (plugin: string, block: Block): Block => ({ ...block, custom: { ...block.custom, wn: { ...(block.custom?.wn as object), plugin } } })

export type ContentDefinition = {
  /** Collection slug, in English. */
  slug: string
  singular: Text
  plural: Text
  /** URL prefix without slashes: "projects" gives /projects and /projects/<slug>. */
  path: string
  /** Extra fields, shown in the editor's side panel. */
  fields?: Field[]
  /** Order of the list page, such as "-startsAt". Newest first when left out. */
  sort?: string
  /** Filled in by the core for content types that come from a plugin. */
  plugin?: string
}

export const defineContent = (def: ContentDefinition): ContentDefinition => def

export type NavItem = { label: Text; href: string }

export type PluginDefinition = {
  slug: string
  label: Text
  description: Text
  version?: string
  author?: string
  /** On right after it is installed? Off when left out. Site managers can switch it at /admin/plugins. */
  defaultEnabled?: boolean
  /** Collections for data that has no pages of its own, such as messages or orders. */
  collections?: CollectionConfig[]
  /** Content types with pages, such as events. They show in the menu and the sitemap while the plugin is on. */
  content?: ContentDefinition[]
  /** Addresses other services can call, at /api/plugins/<slug>/<path>. Check who is calling: anyone can. */
  endpoints?: Endpoint[]
  /** Fields for the plugin's settings screen. Only managers can read them, so keys may be kept here. */
  settings?: Field[]
  /** Links added to the side menu, relative to /admin. */
  nav?: NavItem[]
  /** Reactions to core events. They run only while the plugin is on. */
  on?: EventHandlers
}

export const definePlugin = (def: PluginDefinition): PluginDefinition => def

export type SiteDefinition = {
  name: string
  /** Language of the public site. The admin opens in it too, if it is one of the admin's languages. */
  lang: string
  /** Follows the language when left out. */
  dir?: 'rtl' | 'ltr'
  /** For dates, such as "Europe/London". The server's own time zone when left out. */
  timeZone?: string
  /** URL prefix of the blog. */
  blogPath: string
  blocks: Block[]
  content?: ContentDefinition[]
  plugins?: PluginDefinition[]
  /** Connects a database other than the built-in ones. Left out, DATABASE_URL decides. See docs/database.md. */
  database?: DatabaseFactory
}

export const defineSite = (def: SiteDefinition): SiteDefinition => def

/** What a block's optional data.ts receives and returns. */
export type BlockLoader<T = unknown> = (args: { block: Record<string, unknown>; payload: Payload; site: SiteDefinition }) => Promise<T>
