'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { cloneWithNewIds, defaultsFor, moveBlock, newId, setPath, toSaved } from '../lib/blocks'
import type { BlockData, BlockSchema, FieldSchema, FromCanvas, ToCanvas } from '../lib/editor-types'
import { isRTL, shortDate } from '../lib/words'
import { api } from './api'
import { Fields } from './EditorFields'
import { useWords } from './useWords'

type Props = {
  collection: string; labels: { singular: string; plural: string }; id: number | string | null
  doc: Record<string, unknown>; layout: BlockData[]; fields: FieldSchema[]; blocks: BlockSchema[]; allLabels: Record<string, string>
  published: boolean; liveURL: string | null; pathPrefix: string; canEdit: boolean; canPublish: boolean; timeZone?: string
}
type State = { title: string; layout: BlockData[]; meta: Record<string, unknown> }
type Width = 'full' | 'tablet' | 'phone'

type Note = { text: string; bad?: boolean; link?: string }
/** The message of a first save, kept while the editor moves from "new" to the saved page's address. */
let carried: { id: number | string; note: Note; at: number } | null = null

export function BlockEditor(p: Props) {
  const _ = useWords()
  const router = useRouter()
  const frame = useRef<HTMLIFrameElement>(null)
  const list = `/admin/collections/${p.collection}`
  const pick = useCallback((doc: Record<string, unknown>) => Object.fromEntries(p.fields.map((f) => [f.name!, doc[f.name!]])), [p.fields])

  const [state, setState] = useState<State>(() => ({ title: String(p.doc.title ?? ''), layout: p.layout, meta: { ...(p.id ? {} : defaultsFor(p.fields)), ...pick(p.doc) } }))
  const [selected, setSelected] = useState<string | null>(null)
  const [tab, setTab] = useState<'doc' | 'block'>('doc')
  const [panel, setPanel] = useState<'blocks' | 'outline' | null>('blocks')
  const [sidebar, setSidebar] = useState(true)
  const [width, setWidth] = useState<Width>('full')
  const [search, setSearch] = useState('')
  const [dirty, setDirty] = useState(false)
  const [busy, setBusy] = useState(false)
  const [saves, setSaves] = useState(0)
  const [published, setPublished] = useState(p.published)
  const [liveURL, setLiveURL] = useState(p.liveURL)
  const [note, setNote] = useState<Note | null>(null)
  useEffect(() => {
    if (carried && String(carried.id) === String(p.id) && Date.now() - carried.at < 15_000) setNote(carried.note)
  }, [p.id])
  const updatedAt = useRef(p.doc.updatedAt as string | undefined)
  const current = useRef(state)
  const history = useRef<{ past: State[]; future: State[]; stamp: number; key: string }>({ past: [], future: [], stamp: 0, key: '' })
  current.current = state

  /** Every change goes through here. Quick changes to the same thing count as one undo step. */
  const change = useCallback((key: string, make: (s: State) => State) => {
    if (!p.canEdit) return
    const h = history.current
    const now = Date.now()
    if (h.key !== key || now - h.stamp > 900) h.past = [...h.past.slice(-79), current.current]
    history.current = { past: h.past, future: [], stamp: now, key }
    const next = make(current.current)
    current.current = next
    setState(next)
    setDirty(true)
  }, [p.canEdit])

  const travel = useCallback((direction: 'undo' | 'redo') => {
    const h = history.current
    const [from, to] = direction === 'undo' ? [h.past, h.future] : [h.future, h.past]
    const target = from.at(-1)
    if (!target) return
    const rest = from.slice(0, -1)
    const other = [...to, current.current]
    history.current = { past: direction === 'undo' ? rest : other, future: direction === 'undo' ? other : rest, stamp: 0, key: '' }
    current.current = target
    setState(target)
    setDirty(true)
  }, [])

  const select = useCallback((id: string | null) => {
    setSelected(id)
    setTab(id ? 'block' : 'doc')
  }, [])

  const insert = useCallback((slug: string, at?: number) => {
    const schema = p.blocks.find((b) => b.slug === slug)
    if (!schema) return
    const block = { ...defaultsFor(schema.fields), id: newId(), blockType: slug } as BlockData
    change(`insert-${block.id}`, (s) => {
      const after = s.layout.findIndex((b) => b.id === selected)
      const index = at ?? (after < 0 ? s.layout.length : after + 1)
      return { ...s, layout: [...s.layout.slice(0, index), block, ...s.layout.slice(index)] }
    })
    select(block.id)
  }, [change, p.blocks, select, selected])

  const setField = useCallback((id: string, path: string, value: unknown) => {
    change(`${id}.${path}`, (s) => ({ ...s, layout: s.layout.map((b) => (b.id === id ? setPath(b, path, value) : b)) }))
  }, [change])

  const act = useCallback((id: string, action: 'up' | 'down' | 'duplicate' | 'remove') => {
    const index = current.current.layout.findIndex((b) => b.id === id)
    if (index < 0) return
    if (action === 'duplicate') {
      const source = current.current.layout[index]
      const copy = cloneWithNewIds(source, p.blocks.find((b) => b.slug === source.blockType)?.fields ?? [])
      change(`copy-${copy.id}`, (s) => ({ ...s, layout: [...s.layout.slice(0, index + 1), copy, ...s.layout.slice(index + 1)] }))
      select(copy.id)
    } else if (action === 'remove') {
      change(`remove-${id}`, (s) => ({ ...s, layout: s.layout.filter((b) => b.id !== id) }))
      select(null)
    } else {
      change(`move-${id}-${Date.now()}`, (s) => ({ ...s, layout: moveBlock(s.layout, id, action === 'up' ? index - 1 : index + 2) }))
    }
  }, [change, p.blocks, select])

  const save = useCallback(async (status: 'draft' | 'published'): Promise<{ id: number | string; slug?: string } | null> => {
    if (!p.canEdit) return null
    const s = current.current
    if (!s.title.trim()) { setNote({ text: _('Add a title before saving.'), bad: true }); return null }
    setBusy(true)
    setNote(null)
    try {
      // Someone else may have saved this page since it was opened here.
      if (p.id && updatedAt.current) {
        const now = await api<{ updatedAt: string }>(`/${p.collection}/${p.id}?draft=true&depth=0`)
        if (now.updatedAt !== updatedAt.current && !window.confirm(_('Someone else saved this page after you opened it. Save anyway? Their changes stay in the version history.'))) return null
      }
      const layout = s.layout.map((b) => toSaved(b, p.blocks.find((x) => x.slug === b.blockType)?.fields ?? []))
      const body = { ...toSaved(s.meta, p.fields), title: s.title.trim(), layout, _status: status }
      const query = `?depth=0${status === 'draft' ? '&draft=true' : ''}`
      const { doc } = await api<{ doc: { id: number; slug?: string; updatedAt: string; publishedAt?: string } }>(p.id ? `/${p.collection}/${p.id}${query}` : `/${p.collection}${query}`, { method: p.id ? 'PATCH' : 'POST', body })
      updatedAt.current = doc.updatedAt
      setSaves((n) => n + 1)
      setState((old) => ({ ...old, meta: { ...old.meta, slug: doc.slug, publishedAt: doc.publishedAt } }))
      // Keep the dirty flag if something changed while the request was on its way.
      if (current.current === s) setDirty(false)
      const url = doc.slug ? `${p.pathPrefix}${doc.slug}` : null
      if (status === 'published') { setPublished(true); setLiveURL(url) }
      const message: Note = status === 'published'
        ? { text: _(published ? '{singular} updated on the site.' : '{singular} published.', { singular: p.labels.singular }), link: url ?? undefined }
        : { text: published ? _('Changes saved as a draft. The site still shows the published version.') : _('Draft saved.') }
      setNote(message)
      if (!p.id) {
        setDirty(false)
        // The editor opens again at the new address, so the message has to travel with it.
        carried = { id: doc.id, note: message, at: Date.now() }
        router.replace(`${list}/${doc.id}`)
      }
      return doc
    } catch (e) {
      setNote({ text: (e as Error).message, bad: true })
      return null
    } finally {
      setBusy(false)
    }
  }, [_, list, p, published, router])

  const unpublish = async () => {
    if (!window.confirm(_('Take this off the site and turn it back into a draft?'))) return
    setBusy(true)
    try {
      const { doc } = await api<{ doc: { updatedAt: string } }>(`/${p.collection}/${p.id}?depth=0`, { method: 'PATCH', body: { _status: 'draft' } })
      updatedAt.current = doc.updatedAt
      setPublished(false)
      setLiveURL(null)
      setNote({ text: _('Taken off the site and saved as a draft.') })
    } catch (e) { setNote({ text: (e as Error).message, bad: true }) } finally { setBusy(false) }
  }

  const preview = async () => {
    // Open the tab during the click, or the browser blocks it as a pop-up.
    const tabWindow = window.open('about:blank', '_blank')
    const slug = dirty || !p.id ? (await save('draft'))?.slug : (state.meta.slug as string | undefined)
    if (!slug || !tabWindow) return tabWindow?.close()
    tabWindow.location.href = `/preview?path=${encodeURIComponent(`${p.pathPrefix}${slug}`)}`
  }

  const push = useCallback(() => {
    const msg: ToCanvas = { type: 'wn:state', blocks: current.current.layout, selected, labels: p.allLabels, lang: _.lang, saves }
    frame.current?.contentWindow?.postMessage(msg, window.location.origin)
  }, [_, p.allLabels, selected, saves])
  useEffect(push, [push, state.layout])

  const saveRef = useRef(save)
  saveRef.current = save
  useEffect(() => {
    const onMessage = (e: MessageEvent<FromCanvas>) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return
      const m = e.data
      if (m?.type === 'wn:ready') push()
      else if (m?.type === 'wn:select') select(m.id)
      else if (m?.type === 'wn:field') setField(m.id, m.path, m.value)
      else if (m?.type === 'wn:move') change(`move-${m.id}-${Date.now()}`, (s) => ({ ...s, layout: moveBlock(s.layout, m.id, m.to) }))
      else if (m?.type === 'wn:insert') insert(m.slug, m.at)
      else if (m?.type === 'wn:action') act(m.id, m.action)
      else if (m?.type === 'wn:key') m.key === 'save' ? void saveRef.current('draft') : travel(m.key)
    }
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return
      const typing = (e.target as HTMLElement).matches?.('input, textarea')
      if (e.code === 'KeyS') { e.preventDefault(); void saveRef.current('draft') }
      else if (e.code === 'KeyZ' && !typing) { e.preventDefault(); travel(e.shiftKey ? 'redo' : 'undo') }
    }
    window.addEventListener('message', onMessage)
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('message', onMessage); window.removeEventListener('keydown', onKey) }
  }, [act, change, insert, push, select, setField, travel])

  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const block = state.layout.find((b) => b.id === selected)
  const schema = block && p.blocks.find((b) => b.slug === block.blockType)
  const groups = useMemo(() => {
    const term = search.trim().toLowerCase()
    const out = new Map<string, BlockSchema[]>()
    for (const b of p.blocks) if (!term || b.label.toLowerCase().includes(term)) out.set(b.category, [...(out.get(b.category) ?? []), b])
    return [...out]
  }, [p.blocks, search])
  const leave = (e: React.MouseEvent) => { if (dirty && !window.confirm(_('You have unsaved changes. Leave anyway?'))) e.preventDefault() }

  return (
    <div className="wn-editor">
      <header className="wn-editor__bar">
        <Link href={list} onClick={leave} className="wn-editor__back" aria-label={_('Back to {plural}', { plural: p.labels.plural })}>{isRTL(_.lang) ? '›' : '‹'} {p.labels.plural}</Link>
        <div className="wn-editor__tools">
          <button type="button" aria-pressed={panel === 'blocks'} onClick={() => setPanel(panel === 'blocks' ? null : 'blocks')} disabled={!p.canEdit}>+ {_('Blocks')}</button>
          <button type="button" aria-pressed={panel === 'outline'} onClick={() => setPanel(panel === 'outline' ? null : 'outline')}>☰ {_('Outline')}</button>
          <button type="button" onClick={() => travel('undo')} disabled={!history.current.past.length} aria-label={_('Undo')}>↶</button>
          <button type="button" onClick={() => travel('redo')} disabled={!history.current.future.length} aria-label={_('Redo')}>↷</button>
        </div>
        <span className="wn-editor__state">{!p.canEdit ? _('Read only') : busy ? _('Saving…') : dirty ? _('Unsaved changes') : p.id ? (published ? _('Published') : _('Draft')) : _('New')}</span>
        <div className="wn-editor__tools">
          <span className="wn-editor__widths" role="group" aria-label={_('Preview width')}>
            {([['full', _('Desktop')], ['tablet', _('Tablet')], ['phone', _('Phone')]] as [Width, string][]).map(([w, text]) => <button key={w} type="button" aria-pressed={width === w} onClick={() => setWidth(w)}>{text}</button>)}
          </span>
          {p.canEdit && <button type="button" onClick={() => void save('draft')} disabled={busy}>{_('Save draft')}</button>}
          {p.canEdit && <button type="button" onClick={() => void preview()} disabled={busy}>{_('Preview')}</button>}
          {p.canEdit && p.canPublish && <button type="button" className="wn-btn" onClick={() => void save('published')} disabled={busy}>{published ? _('Update') : _('Publish')}</button>}
          <button type="button" aria-pressed={sidebar} onClick={() => setSidebar(!sidebar)}>{_('Settings')}</button>
        </div>
      </header>

      {note && (
        <p className="wn-notice wn-editor__note" data-bad={note.bad || undefined} role="status">
          {note.text} {note.link && <a href={note.link} target="_blank" rel="noreferrer">{_('View site')}</a>}
          <button type="button" onClick={() => setNote(null)} aria-label={_('Close message')}>✕</button>
        </p>
      )}

      <div className="wn-editor__body">
        {panel === 'blocks' && p.canEdit && (
          <aside className="wn-editor__blocks" aria-label={_('Add a block')}>
            <input type="search" placeholder={_('Search blocks')} aria-label={_('Search blocks')} value={search} onChange={(e) => setSearch(e.target.value)} />
            {groups.map(([name, items]) => (
              <section key={name}>
                <h2>{name}</h2>
                <div className="wn-tiles">
                  {items.map((b) => (
                    <button key={b.slug} type="button" draggable onDragStart={(e) => e.dataTransfer.setData('text/wn-insert', b.slug)} onClick={() => insert(b.slug)}>
                      <span aria-hidden="true">{b.icon}</span>{b.label}
                    </button>
                  ))}
                </div>
              </section>
            ))}
            {groups.length === 0 && <p className="wn-hint">{_('No block matches.')}</p>}
          </aside>
        )}
        {panel === 'outline' && (
          <aside className="wn-editor__blocks" aria-label={_('Page outline')}>
            <h2>{_('Page outline')}</h2>
            <ol className="wn-outline">
              {state.layout.map((b) => <li key={b.id}><button type="button" data-current={b.id === selected || undefined} onClick={() => select(b.id)}>{p.allLabels[b.blockType] ?? b.blockType}</button></li>)}
            </ol>
            {state.layout.length === 0 && <p className="wn-hint">{_('No blocks yet.')}</p>}
          </aside>
        )}

        <main className="wn-editor__stage">
          <input className="wn-editor__title" placeholder={_('Add a title')} aria-label={_('Title')} value={state.title} readOnly={!p.canEdit} onChange={(e) => change('title', (s) => ({ ...s, title: e.target.value }))} />
          <iframe ref={frame} src="/editor-canvas" title={_('The page')} data-width={width} />
        </main>

        {sidebar && (
          <aside className="wn-editor__side" aria-label={_('Settings')}>
            <div className="wn-tabs" role="tablist">
              <button type="button" role="tab" aria-selected={tab === 'doc'} onClick={() => setTab('doc')}>{p.labels.singular}</button>
              <button type="button" role="tab" aria-selected={tab === 'block'} onClick={() => setTab('block')}>{_('Block')}</button>
            </div>
            {tab === 'doc' ? (
              <fieldset disabled={!p.canEdit} className="wn-form">
                <dl className="wn-facts">
                  <div><dt>{_('Status')}</dt><dd>{published ? _('Published') : _('Draft')}</dd></div>
                  {Boolean(p.doc.updatedAt) && <div><dt>{_('Updated')}</dt><dd>{shortDate(updatedAt.current, _.lang, p.timeZone)}</dd></div>}
                </dl>
                <div className="wn-actions wn-actions--show">
                  {liveURL && <a href={liveURL} target="_blank" rel="noreferrer">{_('View site')}</a>}
                  {p.id && <Link href={`${list}/${p.id}/versions`} onClick={leave}>{_('Older versions')}</Link>}
                  {published && p.canPublish && <button type="button" className="wn-danger" onClick={() => void unpublish()}>{_('Move to draft')}</button>}
                </div>
                <Fields fields={p.fields} value={state.meta} onChange={(path, v) => change(`meta.${path}`, (s) => ({ ...s, meta: setPath(s.meta, path, v) }))} />
              </fieldset>
            ) : block && schema ? (
              <fieldset disabled={!p.canEdit} className="wn-form" key={block.id}>
                <h2>{schema.icon} {schema.label}</h2>
                <Fields fields={schema.fields} value={block} onChange={(path, v) => setField(block.id, path, v)} />
              </fieldset>
            ) : <p className="wn-hint wn-pad">{block ? _('This block belongs to a plugin that is off, so visitors do not see it.') : _('Click a block on the page to edit it.')}</p>}
          </aside>
        )}
      </div>
    </div>
  )
}
