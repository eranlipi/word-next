import type { BlockLoader } from '@word-next/core'
import type { EventCard } from '../../list'

const load: BlockLoader<EventCard[]> = async ({ block, payload }) => {
  const { docs } = await payload.find({
    collection: 'events' as never, sort: 'startsAt', depth: 0, limit: Math.min(20, Math.max(1, Number(block.count) || 3)),
    where: { and: [{ _status: { equals: 'published' } }, { startsAt: { greater_than: new Date().toISOString() } }] },
  })
  return (docs as unknown as EventCard[]).map(({ id, title, slug, startsAt, endsAt, place, excerpt }) => ({ id, title, slug, startsAt, endsAt, place, excerpt }))
}
export default load
