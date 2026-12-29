import type { BlockLoader } from '@word-next/core'

/** Only the public phone number leaves Settings. */
const load: BlockLoader<{ phone: string }> = async ({ payload }) => {
  const settings = (await payload.findGlobal({ slug: 'settings' as never, depth: 0 })) as { phone?: string | null }
  return { phone: settings.phone ?? '' }
}
export default load
