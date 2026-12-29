import type { BlockLoader } from '@word-next/core'

export type LatestPosts = { path: string; docs: { id: number | string; title?: string; slug?: string; excerpt?: unknown; image?: unknown; publishedAt?: string }[] }

const load: BlockLoader<LatestPosts> = async ({ block, payload, site }) => {
  const category = block.category && typeof block.category === 'object' ? (block.category as { id: number }).id : (block.category as number | undefined)
  const { docs } = await payload.find({
    collection: 'posts' as never, sort: '-publishedAt', depth: 1, limit: Math.min(12, Math.max(1, Number(block.count) || 3)),
    where: { and: [{ _status: { equals: 'published' } }, ...(category ? [{ categories: { in: [category] } }] : [])] },
  })
  return {
    path: site.blogPath,
    // Pick only what the card shows, so nothing else is sent to the browser.
    docs: (docs as unknown as LatestPosts['docs']).map(({ id, title, slug, excerpt, image, publishedAt }) => ({ id, title, slug, excerpt, image, publishedAt })),
  }
}

export default load
