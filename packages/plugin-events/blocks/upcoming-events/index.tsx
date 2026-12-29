import { editable } from '@word-next/core/render'
import { EventList, type EventCard } from '../../list'

export default function UpcomingEvents({ title, data }: { title?: string; data?: unknown }) {
  return (
    <section className="section wrap">
      {title && <h2 {...editable('title')}>{title}</h2>}
      <EventList events={(data ?? []) as EventCard[]} />
    </section>
  )
}
