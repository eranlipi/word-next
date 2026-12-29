import type { Endpoint } from 'payload'

type Event = { title?: string; slug?: string; startsAt?: string; endsAt?: string | null; place?: string | null; excerpt?: string | null }

const stamp = (iso: string | Date) => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, '')
// Text in calendar files escapes these characters, and a line break may not appear as it is.
const plain = (s: string) => s.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\r?\n/g, '\\n')
// Lines longer than 75 bytes are folded, counting bytes and not letters, so Hebrew stays whole.
const fold = (line: string) => {
  const parts: string[] = []
  let part = ''
  for (const letter of line) {
    if (Buffer.byteLength(part + letter) > 73) { parts.push(part); part = '' }
    part += letter
  }
  return [...parts, part].join('\r\n ')
}

export const toCalendar = (event: Event, id: string, site: string, now = new Date()): string => {
  const start = event.startsAt!
  const end = event.endsAt && event.endsAt > start ? event.endsAt : new Date(new Date(start).getTime() + 3_600_000)
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//word-next//events//EN', 'BEGIN:VEVENT',
    `UID:event-${id}@${new URL(site).hostname}`, `DTSTAMP:${stamp(now)}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`,
    `SUMMARY:${plain(event.title ?? '')}`, ...(event.place ? [`LOCATION:${plain(event.place)}`] : []), ...(event.excerpt ? [`DESCRIPTION:${plain(event.excerpt)}`] : []),
    `URL:${site}/events/${encodeURIComponent(event.slug ?? '')}`, 'END:VEVENT', 'END:VCALENDAR', '',
  ].map(fold).join('\r\n')
}

export const calendarFile: Endpoint['handler'] = async (req) => {
  const id = String(req.routeParams?.id ?? '')
  // Published events only: this address is open to everyone.
  const found = /^\d+$/.test(id) ? await req.payload.find({ collection: 'events' as never, where: { and: [{ id: { equals: Number(id) } }, { _status: { equals: 'published' } }] }, limit: 1, depth: 0 }) : null
  const event = found?.docs[0] as unknown as Event | undefined
  if (!event?.startsAt) return new Response(null, { status: 404 })
  return new Response(toCalendar(event, id, req.payload.config.serverURL || new URL(req.url!).origin), { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': 'attachment; filename="event.ics"' } })
}
