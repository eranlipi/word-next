import type { Block, CollectionConfig, Field, Payload } from 'payload'
import type { EventHandlers } from './events'
import type { Text } from './lib/words'

/** Everything the block editor needs to know about a block, beyond its fields. */
export type BlockMeta = {
  /** One emoji or a short symbol, shown on the block's tile. */
  icon?: string
  /** Group heading in the block inserter. */
  category?: Text
  /** Slug of the module this block belongs to. The block disappears when the module is off. */
  module?: string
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
  custom: { wn: { icon: def.icon ?? '▦', category: def.category, module: def.module } },
})

export type ContentDefinition = {
  /** Collection slug, in English. */
  slug: string
  singular: Text
  plural: Text
  /** URL prefix without slashes: "projects" gives /projects and /projects/<slug>. */
  path: string
  /** Extra fields, shown in the editor's side panel. */
  fields?: Field[]
}

export const defineContent = (def: ContentDefinition): ContentDefinition => def

export type NavItem = { label: Text; href: string }

export type ModuleDefinition = {
  slug: string
  label: Text
  description: Text
  version?: string
  /** On by default? Site managers can switch it at /admin/modules. */
  defaultEnabled?: boolean
  collections?: CollectionConfig[]
  /** Fields for the module's settings screen. */
  settings?: Field[]
  /** Links added to the side menu, relative to /admin. */
  nav?: NavItem[]
  /** Reactions to core events. They run only while the module is on. */
  on?: EventHandlers
}

export const defineModule = (def: ModuleDefinition): ModuleDefinition => def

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
  modules?: ModuleDefinition[]
}

export const defineSite = (def: SiteDefinition): SiteDefinition => def

/** What a block's optional data.ts receives and returns. */
export type BlockLoader<T = unknown> = (args: { block: Record<string, unknown>; payload: Payload; site: SiteDefinition }) => Promise<T>
