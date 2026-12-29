import type { SiteDefinition } from '../define'

// The site definition, set once when the Payload config is built.
let current: SiteDefinition | null = null
export const setSite = (site: SiteDefinition) => {
  current = site
}
export const getSite = (): SiteDefinition => {
  if (!current) throw new Error('word-next: the site definition was read before payload.config.ts was loaded')
  return current
}
