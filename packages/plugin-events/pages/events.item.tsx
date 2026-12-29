import { Media, safeHref } from '@word-next/core/render'
import { getPluginSettings, type Doc } from '@word-next/core/site'
import React from 'react'
import { texts, whenText } from '../texts'
import '../events.css'

/** One event. Its facts come first; the blocks written in the editor follow as `children`. */
export default async function Event({ doc, children }: { doc: Doc; children?: React.ReactNode }) {
  const e = doc as Doc & { startsAt?: string; endsAt?: string | null; place?: string | null; price?: string | null; signUpLink?: string | null; excerpt?: string | null }
  const settings = await getPluginSettings('events')
  const over = (e.endsAt || e.startsAt || '') < new Date().toISOString()
  return (
    <article>
      <header className="narrow post-head">
        <h1>{e.title}</h1>
        {e.excerpt && <p className="lead">{e.excerpt}</p>}
        <dl className="event-facts">
          {e.startsAt && <><dt>{texts.when}</dt><dd><time dateTime={e.startsAt}>{whenText(e.startsAt, e.endsAt)}</time></dd></>}
          {e.place && <><dt>{texts.where}</dt><dd>{e.place}</dd></>}
          {e.price && <><dt>{texts.price}</dt><dd>{e.price}</dd></>}
        </dl>
        {over ? <p><strong>{texts.past}</strong></p> : (
          <p className="event-actions">
            {e.signUpLink && <a className="button" href={safeHref(e.signUpLink)}>{String(settings?.signUpLabel || texts.signUp)}</a>}
            <a href={`/api/plugins/events/calendar/${e.id}`}>{texts.calendar}</a>
          </p>
        )}
        {Boolean(e.image) && <div className="post-image"><Media media={e.image} sizes="720px" priority /></div>}
      </header>
      {children}
    </article>
  )
}
