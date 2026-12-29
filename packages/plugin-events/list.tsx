import React from 'react'
import { texts, whenText } from './texts'
import './events.css'

export type EventCard = { id: number | string; title?: string; slug?: string; startsAt?: string; endsAt?: string | null; place?: string | null; excerpt?: string | null }

export const EventList = ({ events, level = 3 }: { events: EventCard[]; level?: 2 | 3 }) => {
  const Title = `h${level}` as 'h2' | 'h3'
  if (!events.length) return <p className="meta">{texts.none}</p>
  return (
    <ul className="events">
      {events.map((e) => (
        <li key={e.id}>
          <p className="events-when">{e.startsAt && <time dateTime={e.startsAt}>{whenText(e.startsAt, e.endsAt)}</time>}</p>
          <div>
            <Title><a href={`/events/${e.slug}`}>{e.title}</a></Title>
            {e.place && <p>{e.place}</p>}
            {e.excerpt && <p className="meta">{e.excerpt}</p>}
          </div>
        </li>
      ))}
    </ul>
  )
}
