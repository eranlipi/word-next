'use client'
import React, { useEffect, useId, useRef, useState } from 'react'
import { defaultsFor, newId, setPath } from '../lib/blocks'
import type { FieldSchema } from '../lib/editor-types'
import { api } from './api'
import { MediaGrid, type MediaItem } from './MediaLibrary'
import { useWords } from './useWords'

/** The time as the person editing sees it on their own clock. */
const localTime = (iso: string) => { const d = new Date(iso); return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16) }

type Change = (path: string, value: unknown) => void

/** The side panel's form, built from a block's fields. */
export function Fields({ fields, value, onChange, prefix = '' }: { fields: FieldSchema[]; value: Record<string, unknown>; onChange: Change; prefix?: string }) {
  return <>{fields.map((f) => <FieldInput key={f.name} field={f} value={value?.[f.name!]} onChange={(v, sub) => onChange(`${prefix}${f.name}${sub ? `.${sub}` : ''}`, v)} />)}</>
}

function FieldInput({ field: f, value, onChange }: { field: FieldSchema; value: unknown; onChange: (value: unknown, sub?: string) => void }) {
  const _ = useWords()
  const id = useId()
  const hint = f.description ? <small id={`${id}-hint`}>{f.description}</small> : null
  const common = { id, 'aria-describedby': f.description ? `${id}-hint` : undefined, required: f.required }
  const wrap = (input: React.ReactNode) => <div className="wn-field"><label htmlFor={id}>{f.label}{f.required && <span aria-hidden="true"> *</span>}</label>{input}{hint}</div>

  switch (f.type) {
    case 'text':
    case 'email':
      return wrap(<input {...common} type={f.type} dir="auto" value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} />)
    case 'textarea':
      return wrap(<textarea {...common} rows={3} dir="auto" value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} />)
    case 'number':
      return wrap(<input {...common} type="number" min={f.min} max={f.max} value={value == null ? '' : Number(value)} onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))} />)
    case 'date':
      if (f.withTime) return wrap(<input {...common} type="datetime-local" value={value ? localTime(String(value)) : ''} onChange={(e) => onChange(e.target.value ? new Date(e.target.value).toISOString() : null)} />)
      return wrap(<input {...common} type="date" value={value ? String(value).slice(0, 10) : ''} onChange={(e) => onChange(e.target.value ? new Date(`${e.target.value}T09:00:00Z`).toISOString() : null)} />)
    case 'checkbox':
      return <div className="wn-field wn-field--check"><input {...common} required={false} type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} /><label htmlFor={id}>{f.label}</label>{hint}</div>
    case 'select':
    case 'radio':
      return wrap(
        <select {...common} value={String(value ?? '')} onChange={(e) => onChange(e.target.value || null)}>
          {!f.required && <option value="">{_('None')}</option>}
          {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>,
      )
    case 'upload':
      return <MediaInput field={f} value={value} onChange={onChange} />
    case 'relationship':
      return <RelationInput field={f} value={value} onChange={onChange} />
    case 'group':
      return (
        <details className="wn-group"><summary>{f.label}</summary>
          <Fields fields={f.fields ?? []} value={(value ?? {}) as Record<string, unknown>} onChange={(path, v) => onChange(v, path)} />
        </details>
      )
    case 'array':
      return <ArrayInput field={f} value={value} onChange={onChange} />
    case 'json':
      return <p className="wn-hint">{_('{label}: edited on the page itself. Click the text and start typing.', { label: f.label ?? '' })}</p>
    default:
      return <p className="wn-hint">{_('The block editor does not support the field "{label}" ({type}).', { label: f.label ?? '', type: f.type })}</p>
  }
}

function ArrayInput({ field: f, value, onChange }: { field: FieldSchema; value: unknown; onChange: (value: unknown) => void }) {
  const _ = useWords()
  const rows = (Array.isArray(value) ? value : []) as (Record<string, unknown> & { id: string })[]
  const swap = (i: number, j: number) => { const next = [...rows]; [next[i], next[j]] = [next[j], next[i]]; onChange(next) }
  const titleField = f.fields?.find((x) => x.type === 'text' || x.type === 'textarea')?.name
  return (
    <div className="wn-field">
      <span className="wn-label">{f.label}</span>
      {rows.map((row, i) => (
        <details key={row.id} className="wn-row">
          <summary>{String((titleField && row[titleField]) || `${f.label} ${i + 1}`)}</summary>
          <Fields fields={f.fields ?? []} value={row} onChange={(path, v) => onChange(rows.map((r) => (r.id === row.id ? setPath(r, path, v) : r)))} />
          <div className="wn-actions wn-actions--show">
            <button type="button" disabled={i === 0} onClick={() => swap(i, i - 1)}>{_('Move up|row')}</button>
            <button type="button" disabled={i === rows.length - 1} onClick={() => swap(i, i + 1)}>{_('Move down|row')}</button>
            <button type="button" className="wn-danger" onClick={() => onChange(rows.filter((r) => r.id !== row.id))}>{_('Remove')}</button>
          </div>
        </details>
      ))}
      <button type="button" className="wn-btn wn-btn--outline" onClick={() => onChange([...rows, { ...defaultsFor(f.fields ?? []), id: newId() }])}>{_('Add')}</button>
    </div>
  )
}

function MediaInput({ field: f, value, onChange }: { field: FieldSchema; value: unknown; onChange: (value: unknown) => void }) {
  const _ = useWords()
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const current = value && typeof value === 'object' ? (value as MediaItem) : null
  const title = f.video ? _('Choose a video') : _('Choose an image')
  useEffect(() => { if (open) dialog.current?.showModal() }, [open])
  return (
    <div className="wn-field">
      <span className="wn-label">{f.label}</span>
      {current && (f.video
        ? <video className="wn-thumb" src={`${current.url}#t=0.1`} preload="metadata" muted playsInline aria-label={current.alt || current.filename} />
        // eslint-disable-next-line @next/next/no-img-element
        : <img className="wn-thumb" src={current.sizes?.small?.url || current.url} alt={current.alt ?? ''} />
      )}
      <div className="wn-inline">
        <button type="button" className="wn-btn wn-btn--outline" onClick={() => setOpen(true)}>{current ? _('Replace') : _('Choose from media')}</button>
        {current && <button type="button" className="wn-link wn-danger" onClick={() => onChange(null)}>{_('Remove')}</button>}
      </div>
      {f.description && <small>{f.description}</small>}
      {open && (
        <dialog ref={dialog} className="wn-dialog" onClose={() => setOpen(false)} aria-label={title}>
          <header><h2>{title}</h2><button type="button" onClick={() => dialog.current?.close()} aria-label={_('Close')}>✕</button></header>
          <MediaGrid only={f.video ? 'video' : 'image'} activeId={current?.id} onPick={(m) => { if (m) { onChange(m); dialog.current?.close() } }} />
        </dialog>
      )}
    </div>
  )
}

type Related = { id: number | string; name?: string; title?: string; email?: string }

function RelationInput({ field: f, value, onChange }: { field: FieldSchema; value: unknown; onChange: (value: unknown) => void }) {
  const _ = useWords()
  const [options, setOptions] = useState<Related[]>([])
  const [adding, setAdding] = useState('')
  const [error, setError] = useState('')
  const id = useId()
  useEffect(() => {
    api<{ docs: Related[] }>(`/${f.relationTo}?limit=200&depth=0`).then((r) => setOptions(r.docs)).catch((e: Error) => setError(e.message))
  }, [f.relationTo])
  const idOf = (v: unknown) => (v && typeof v === 'object' ? (v as Related).id : v)
  const text = (o: Related) => o.name || o.title || o.email || String(o.id)

  if (!f.hasMany) {
    return (
      <div className="wn-field"><label htmlFor={id}>{f.label}</label>
        <select id={id} value={String(idOf(value) ?? '')} onChange={(e) => onChange(options.find((o) => String(o.id) === e.target.value) ?? null)}>
          <option value="">{_('None')}</option>{options.map((o) => <option key={o.id} value={o.id}>{text(o)}</option>)}
        </select>{error && <small>{error}</small>}
      </div>
    )
  }
  const chosen = (Array.isArray(value) ? value : []).map(idOf)
  const byId = (ids: unknown[]) => options.filter((o) => ids.includes(o.id))
  return (
    <div className="wn-field" role="group" aria-label={f.label}>
      <span className="wn-label">{f.label}</span>
      <div className="wn-checks">
        {options.map((o) => <label key={o.id}><input type="checkbox" checked={chosen.includes(o.id)} onChange={(e) => onChange(byId(e.target.checked ? [...chosen, o.id] : chosen.filter((x) => x !== o.id)))} /> {text(o)}</label>)}
        {options.length === 0 && !error && <small>{_('There is nothing here yet.')}</small>}
      </div>
      {f.relationTo === 'categories' && (
        <div className="wn-inline">
          <input value={adding} onChange={(e) => setAdding(e.target.value)} placeholder={_('New category')} aria-label={_('New category')} />
          <button type="button" className="wn-btn wn-btn--outline" disabled={!adding.trim()} onClick={async () => {
            try {
              const { doc } = await api<{ doc: Related }>('/categories?depth=0', { method: 'POST', body: { name: adding.trim() } })
              setOptions([...options, doc])
              onChange([...byId(chosen), doc])
              setAdding('')
              setError('')
            } catch (e) { setError((e as Error).message) }
          }}>{_('Add')}</button>
        </div>
      )}
      {error && <small>{error}</small>}
    </div>
  )
}
