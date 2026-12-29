'use client'
import { useAuth, useListDrawerContext } from '@payloadcms/ui'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { shortDate } from '../lib/words'
import { api } from './api'
import { useWords } from './useWords'

export type MediaItem = {
  id: number | string; filename: string; url: string; alt?: string | null; caption?: string | null; mimeType: string; filesize: number
  width?: number | null; height?: number | null; createdAt: string; sizes?: Record<string, { url?: string | null; width?: number | null }>
}
const thumb = (m: MediaItem) => m.sizes?.small?.url || m.url
const weight = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(1)}MB` : `${Math.max(1, Math.round(n / 1024))}KB`)

const IMAGES = 'image/jpeg,image/png,image/webp,image/avif,image/gif'
const ACCEPT = { image: IMAGES, video: 'video/mp4', all: `${IMAGES},application/pdf,video/mp4` }

/** The grid itself, shared by the Media screen and by the "choose an image" window. */
export function MediaGrid({ onPick, only, activeId }: { onPick: (m: MediaItem | null) => void; only?: 'image' | 'video'; activeId?: number | string }) {
  const _ = useWords()
  const [items, setItems] = useState<MediaItem[]>([])
  const [page, setPage] = useState(1)
  const [more, setMore] = useState(false)
  const [search, setSearch] = useState('')
  const [state, setState] = useState<{ text: string; bad?: boolean } | null>(null)
  const [over, setOver] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  const load = useCallback(async (nextPage: number, term: string) => {
    const q = new URLSearchParams({ limit: '40', page: String(nextPage), sort: '-createdAt', depth: '0' })
    if (term) { q.set('where[and][0][or][0][filename][like]', term); q.set('where[and][0][or][1][alt][like]', term) }
    if (only) q.set('where[and][1][mimeType][like]', `${only}/`)
    try {
      const res = await api<{ docs: MediaItem[]; hasNextPage: boolean }>(`/media?${q}`)
      setItems((old) => (nextPage === 1 ? res.docs : [...old, ...res.docs]))
      setMore(res.hasNextPage)
      setPage(nextPage)
    } catch (e) { setState({ text: (e as Error).message, bad: true }) }
  }, [only])

  useEffect(() => {
    const t = setTimeout(() => void load(1, search), search ? 250 : 0)
    return () => clearTimeout(t)
  }, [load, search])

  const upload = async (files: FileList | null) => {
    if (!files?.length) return
    let last: MediaItem | null = null
    try {
      for (const [i, file] of [...files].entries()) {
        setState({ text: _('Uploading {n} of {total}: {name}', { n: i + 1, total: files.length, name: file.name }) })
        const form = new FormData()
        form.append('file', file)
        form.append('_payload', JSON.stringify({ alt: '' }))
        last = (await api<{ doc: MediaItem }>('/media?depth=0', { method: 'POST', form })).doc
      }
      setState({ text: files.length === 1 ? _('File uploaded. Add alt text so everyone knows what it shows.') : _('{n} files uploaded.', { n: files.length }) })
    } catch (e) { setState({ text: (e as Error).message, bad: true }) }
    if (input.current) input.current.value = ''
    await load(1, search)
    if (last) onPick(last)
  }

  return (
    <div className="wn-media" data-over={over || undefined}
      onDragOver={(e) => { if (e.dataTransfer.types.includes('Files')) { e.preventDefault(); setOver(true) } }}
      onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); void upload(e.dataTransfer.files) }}>
      <div className="wn-media__bar">
        <button type="button" className="wn-btn" onClick={() => input.current?.click()}>{_('Upload files')}</button>
        <input ref={input} type="file" multiple hidden accept={ACCEPT[only ?? 'all']} onChange={(e) => void upload(e.target.files)} />
        <span className="wn-hint">{_('or drag them here')}</span>
        <input type="search" placeholder={_('Search media')} aria-label={_('Search media')} value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      {state && <p className="wn-notice" data-bad={state.bad || undefined} role="status">{state.text}</p>}
      {items.length === 0 && <p className="wn-none">{search ? _('No files found.') : _('The library is empty. Upload the first file here.')}</p>}
      <ul className="wn-media__grid">
        {items.map((m) => (
          <li key={m.id}>
            <button type="button" onClick={() => onPick(m)} data-active={activeId === m.id || undefined} title={m.filename} aria-label={m.alt || m.filename}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {m.mimeType.startsWith('image/') ? <img src={thumb(m)} alt="" loading="lazy" /> : <span dir="ltr">{m.filename}</span>}
            </button>
          </li>
        ))}
      </ul>
      {more && <button type="button" className="wn-btn wn-btn--outline" onClick={() => void load(page + 1, search)}>{_('Load more')}</button>}
    </div>
  )
}

/** The Media screen. In a drawer it only picks a file. */
export function MediaLibraryView() {
  const _ = useWords()
  const { isInDrawer, onSelect } = useListDrawerContext()
  const { user } = useAuth()
  const [active, setActive] = useState<MediaItem | null>(null)
  const [version, setVersion] = useState(0)
  const [note, setNote] = useState<{ text: string; bad?: boolean } | null>(null)
  const pick = (m: MediaItem | null) => {
    if (isInDrawer && m) return onSelect?.({ collectionSlug: 'media' as never, doc: m as never, docID: String(m.id) })
    setNote(null)
    setActive(m)
  }
  const mayDelete = (user as { role?: string } | null)?.role !== 'author'
  return (
    <div className="wn-page">
      <div className="wn-head"><h1>{_('Media library')}</h1></div>
      <div className="wn-media__cols">
        <MediaGrid key={version} onPick={pick} activeId={active?.id} />
        {active && (
          <aside className="wn-media__side" aria-label={_('File details')}>
            <button type="button" className="wn-close" onClick={() => setActive(null)} aria-label={_('Close')}>✕</button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {active.mimeType.startsWith('image/') && <img src={thumb(active)} alt="" />}
            <p dir="ltr">{active.filename}</p>
            <p className="wn-hint">{shortDate(active.createdAt, _.lang)}<br />{weight(active.filesize)}{active.width ? `, ${active.width}×${active.height}` : ''}</p>
            <form key={active.id} onSubmit={async (e) => {
              e.preventDefault()
              const f = new FormData(e.currentTarget)
              try {
                await api(`/media/${active.id}?depth=0`, { method: 'PATCH', body: { alt: f.get('alt'), caption: f.get('caption') } })
                setNote({ text: _('Saved.') })
              } catch (err) { setNote({ text: (err as Error).message, bad: true }) }
            }}>
              <label>{_('Alt text')}<textarea name="alt" rows={2} defaultValue={active.alt ?? ''} /></label>
              <label>{_('Caption')}<input name="caption" defaultValue={active.caption ?? ''} /></label>
              <button className="wn-btn">{_('Save')}</button>
            </form>
            {note && <p className="wn-notice" data-bad={note.bad || undefined} role="status">{note.text}</p>}
            <div className="wn-actions wn-actions--show">
              <a href={active.url} target="_blank" rel="noreferrer">{_('Open file')}</a>
              {mayDelete && <button type="button" className="wn-danger" onClick={async () => {
                if (!window.confirm(_('Delete {name} permanently? It will also disappear from pages that use it.', { name: active.filename }))) return
                try { await api(`/media/${active.id}`, { method: 'DELETE' }); setActive(null); setVersion((v) => v + 1) } catch (err) { setNote({ text: (err as Error).message, bad: true }) }
              }}>{_('Delete permanently')}</button>}
            </div>
          </aside>
        )}
      </div>
    </div>
  )
}
