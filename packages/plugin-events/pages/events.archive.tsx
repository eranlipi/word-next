import type { Archive } from '@word-next/core/site'
import React from 'react'
import { EventList, type EventCard } from '../list'
import { texts } from '../texts'

/** The list page: what is coming first, and then what has been. */
export default function EventsArchive({ archive }: { archive: Archive }) {
  const events = archive.docs as unknown as EventCard[]
  const now = new Date().toISOString()
  const coming = events.filter((e) => (e.endsAt || e.startsAt || '') >= now).reverse()
  const past = events.filter((e) => !coming.includes(e))
  const link = (page: number) => (page === 1 ? `/${archive.path}` : `/${archive.path}/page/${page}`)
  return (
    <div className="wrap section">
      <h1>{archive.title}</h1>
      {(coming.length > 0 || archive.page === 1) && <><h2>{texts.upcoming}</h2><EventList events={coming} /></>}
      {past.length > 0 && <div style={{ marginTop: '3rem' }}><h2>{texts.earlier}</h2><EventList events={past} /></div>}
      {archive.totalPages > 1 && <nav className="pager">{Array.from({ length: archive.totalPages }, (_, i) => <a key={i} href={link(i + 1)} aria-current={archive.page === i + 1 ? 'page' : undefined}>{i + 1}</a>)}</nav>}
    </div>
  )
}
