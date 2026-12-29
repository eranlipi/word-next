import type { Payload } from 'payload'
import { getSite } from './registry'

/** { forms: true, whatsapp: false }: which installed modules are on. */
export async function getModuleState(payload: Payload): Promise<Record<string, boolean>> {
  const doc = (await payload.findGlobal({ slug: 'module-state' as never, overrideAccess: true })) as { state?: Record<string, boolean> | null }
  const saved = doc?.state ?? {}
  return Object.fromEntries((getSite().modules ?? []).map((m) => [m.slug, saved[m.slug] ?? m.defaultEnabled ?? true]))
}

export const moduleSettingsSlug = (slug: string) => `module-${slug}`
