import type { Access, CollectionConfig, Endpoint, Payload } from 'payload'
import type { PluginDefinition, SiteDefinition } from '../define'
import { getSite } from './registry'

/** { forms: true, whatsapp: false }: which installed plugins are on. */
export async function getPluginState(payload: Payload): Promise<Record<string, boolean>> {
  const doc = (await payload.findGlobal({ slug: 'module-state' as never, overrideAccess: true })) as { state?: Record<string, boolean> | null }
  const saved = doc?.state ?? {}
  return Object.fromEntries((getSite().plugins ?? []).map((m) => [m.slug, saved[m.slug] ?? m.defaultEnabled ?? false]))
}

// These names are also the names of database tables, so they stay as they were first written.
export const pluginSettingsSlug = (slug: string) => `module-${slug}`

/** The site's content types, without those of plugins that are off. */
export const liveContent = (site: SiteDefinition, state: Record<string, boolean>) => (site.content ?? []).filter((c) => !c.plugin || state[c.plugin])

/** While a plugin is off, visitors cannot reach its data through the API either. People who are signed in still can. */
export const closedWhenOff = (collection: CollectionConfig, plugin: string): CollectionConfig => {
  const gate = (original?: Access): Access => async (args) => {
    if (!args.req.user && !(await getPluginState(args.req.payload))[plugin]) return false
    return original ? original(args) : Boolean(args.req.user)
  }
  const { create, read, update, delete: remove, ...rest } = collection.access ?? {}
  return { ...collection, access: { ...rest, create: gate(create), read: gate(read), update: gate(update), delete: gate(remove) } }
}

/** A plugin's own addresses, at /api/plugins/<plugin>/… They answer 404 while the plugin is off. */
export const pluginEndpoints = (plugins: PluginDefinition[]): Endpoint[] =>
  plugins.flatMap((p) => (p.endpoints ?? []).map((e) => ({
    ...e,
    path: `/plugins/${p.slug}${e.path}`,
    handler: async (req) => ((await getPluginState(req.payload))[p.slug] ? e.handler(req) : Response.json({ error: 'not found' }, { status: 404 })),
  } satisfies Endpoint)))
