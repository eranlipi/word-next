import type { BlockLoader } from '@word-next/core'

/** Only the public contact details leave Settings. */
const load: BlockLoader<{ phone: string; address: string }> = async ({ payload }) => {
  const s = (await payload.findGlobal({ slug: 'settings' as never, depth: 0 })) as { phone?: string | null; address?: string | null }
  return { phone: s.phone ?? '', address: s.address ?? '' }
}
export default load
