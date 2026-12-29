'use client'
import { useListDrawerContext } from '@payloadcms/ui'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import React, { useEffect, useState } from 'react'
import { api, shortDate } from './api'

export type Row = {
  id: number | string; title: string; slug: string; published: boolean; pending: boolean; date: string; publishedAt: string | null
  url: string | null; cells: Record<string, string>; createdAt: string; editable: boolean
}
type Props = {
  collection: string; plural: string; singular: string; rows: Row[]; columns: { name: string; label: string }[]
  counts: Record<string, number> | null; status: string; search: string; page: number; totalPages: number; totalDocs: number
  canCreate: boolean; canPublish: boolean; canDelete: boolean; isContent: boolean; lang: string
}
const STATUS = { all: 'הכול', published: 'פורסמו', draft: 'טיוטות', trash: 'אשפה' } as const

export function ListTable(p: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const { isInDrawer, onSelect } = useListDrawerContext()
  const [picked, setPicked] = useState<(number | string)[]>([])
  const [bulk, setBulk] = useState('')
  const [quick, setQuick] = useState<number | string | null>(null)
  const [message, setMessage] = useState<{ text: string; bad?: boolean } | null>(null)
  const [busy, setBusy] = useState(false)
  const base = `/admin/collections/${p.collection}`
  const inTrash = p.status === 'trash'
  useEffect(() => setPicked([]), [p.rows])

  const go = (changes: Record<string, string | number>) => {
    const q = new URLSearchParams()
    const next: Record<string, string | number> = { status: p.status, search: p.search, page: 1, ...changes }
    if (next.status !== 'all') q.set('status', String(next.status))
    if (next.search) q.set('search', String(next.search))
    if (Number(next.page) > 1) q.set('page', String(next.page))
    router.push(`${pathname}${q.size ? `?${q}` : ''}`)
  }

  const run = async (text: string, action: () => Promise<unknown>) => {
    setBusy(true)
    setMessage(null)
    try {
      await action()
      setMessage({ text })
      router.refresh()
    } catch (e) {
      setMessage({ text: (e as Error).message, bad: true })
    } finally {
      setBusy(false)
    }
  }
  const q = (id: number | string, extra = '') => `/${p.collection}/${id}?depth=0${extra}`
  const act = {
    trash: (id: number | string) => api(q(id), { method: 'PATCH', body: { deletedAt: new Date().toISOString() } }),
    restore: (id: number | string) => api(q(id, '&trash=true'), { method: 'PATCH', body: { deletedAt: null } }),
    remove: (id: number | string) => api(q(id, inTrash ? '&trash=true' : ''), { method: 'DELETE' }),
    publish: (id: number | string) => api(q(id), { method: 'PATCH', body: { _status: 'published' } }),
    draft: (id: number | string) => api(q(id), { method: 'PATCH', body: { _status: 'draft' } }),
  }
  const bulkOptions = inTrash
    ? [['restore', 'שחזור'], ['remove', 'מחיקה לצמיתות']]
    : p.isContent
      ? [...(p.canPublish ? [['publish', 'פרסום'], ['draft', 'העברה לטיוטה']] : []), ['trash', 'העברה לאשפה']]
      : p.canDelete ? [['remove', 'מחיקה לצמיתות']] : []

  const applyBulk = () => {
    if (!bulk || !picked.length) return
    if (bulk === 'remove' && !window.confirm(`למחוק לצמיתות ${picked.length} פריטים? אי אפשר לשחזר אותם.`)) return
    void run(`הפעולה בוצעה על ${picked.length} פריטים.`, async () => {
      for (const id of picked) await act[bulk as keyof typeof act](id)
    })
  }
  const editHref = (id: number | string) => `${base}/${id}`
  const selectable = !isInDrawer && bulkOptions.length > 0

  return (
    <div className="wn-page">
      <div className="wn-head">
        <h1>{p.plural}</h1>
        {p.canCreate && !isInDrawer && <Link className="wn-btn wn-btn--outline" href={`${base}/create`}>הוספת {p.singular}</Link>}
      </div>
      {message && <p className="wn-notice" data-bad={message.bad || undefined} role="status">{message.text}</p>}

      <div className="wn-filters">
        {p.counts ? (
          <ul className="wn-status">
            {Object.entries(STATUS).filter(([key]) => key === 'all' || p.counts![key]).map(([key, text]) => (
              <li key={key}><button type="button" data-current={p.status === key || undefined} onClick={() => go({ status: key })}>{text} <span>({p.counts![key]})</span></button></li>
            ))}
          </ul>
        ) : <span />}
        <form className="wn-search" onSubmit={(e) => { e.preventDefault(); go({ search: String(new FormData(e.currentTarget).get('search') ?? '') }) }}>
          <input key={p.search} name="search" type="search" defaultValue={p.search} aria-label={`חיפוש ${p.plural}`} />
          <button className="wn-btn wn-btn--outline">חיפוש</button>
        </form>
      </div>

      <div className="wn-tablenav">
        {selectable ? (
          <div className="wn-bulk">
            <select value={bulk} onChange={(e) => setBulk(e.target.value)} aria-label="פעולות מרובות">
              <option value="">פעולות מרובות</option>
              {bulkOptions.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
            </select>
            <button type="button" className="wn-btn wn-btn--outline" disabled={busy || !bulk || !picked.length} onClick={applyBulk}>החלה</button>
          </div>
        ) : <span />}
        <Pager page={p.page} total={p.totalPages} docs={p.totalDocs} go={(page) => go({ page })} />
      </div>

      <table className="wn-table">
        <thead>
          <tr>
            {selectable && <td className="wn-check"><input type="checkbox" aria-label="בחירת הכול" checked={p.rows.length > 0 && picked.length === p.rows.length} onChange={(e) => setPicked(e.target.checked ? p.rows.map((r) => r.id) : [])} /></td>}
            <th scope="col">{p.isContent ? 'כותרת' : 'שם'}</th>
            {p.columns.map((c) => <th scope="col" key={c.name} className="wn-wide">{c.label}</th>)}
            {p.isContent && <th scope="col" className="wn-wide">תאריך</th>}
          </tr>
        </thead>
        <tbody>
          {p.rows.length === 0 && <tr><td colSpan={9} className="wn-none">{p.search ? 'לא נמצאו תוצאות לחיפוש.' : inTrash ? 'האשפה ריקה.' : `עוד אין כאן ${p.plural}.`}</td></tr>}
          {p.rows.map((r) => quick === r.id ? (
            <QuickEdit key={r.id} row={r} span={p.columns.length + 3} canPublish={p.canPublish} busy={busy} cancel={() => setQuick(null)}
              save={(body, asDraft) => run('נשמר.', async () => { await api(q(r.id, asDraft ? '&draft=true' : ''), { method: 'PATCH', body }); setQuick(null) })} />
          ) : (
            <tr key={r.id}>
              {selectable && <td className="wn-check"><input type="checkbox" aria-label={`בחירת ${r.title}`} checked={picked.includes(r.id)} onChange={(e) => setPicked(e.target.checked ? [...picked, r.id] : picked.filter((x) => x !== r.id))} /></td>}
              <td>
                {isInDrawer
                  ? <button type="button" className="wn-title" onClick={() => onSelect?.({ collectionSlug: p.collection as never, doc: { id: r.id } as never, docID: String(r.id) })}>{r.title}</button>
                  : inTrash || !r.editable ? <strong className="wn-title">{r.title}</strong> : <Link className="wn-title" href={editHref(r.id)}>{r.title}</Link>}
                {p.isContent && !inTrash && !r.published && <span className="wn-tag"> – טיוטה</span>}
                {r.pending && <span className="wn-tag"> – יש שינויים שלא פורסמו</span>}
                {!isInDrawer && (
                  <div className="wn-actions">
                    {inTrash ? (
                      <>
                        {r.editable && <button type="button" onClick={() => run('הפריט שוחזר.', () => act.restore(r.id))}>שחזור</button>}
                        {r.editable && <button type="button" className="wn-danger" onClick={() => window.confirm(`למחוק לצמיתות את "${r.title}"? אי אפשר לשחזר.`) && run('נמחק לצמיתות.', () => act.remove(r.id))}>מחיקה לצמיתות</button>}
                      </>
                    ) : (
                      <>
                        {r.editable && <Link href={editHref(r.id)}>עריכה</Link>}
                        {r.editable && p.isContent && <button type="button" onClick={() => setQuick(r.id)}>עריכה מהירה</button>}
                        {r.editable && p.isContent && <button type="button" className="wn-danger" onClick={() => run('הועבר לאשפה.', () => act.trash(r.id))}>אשפה</button>}
                        {!p.isContent && p.canDelete && <button type="button" className="wn-danger" onClick={() => window.confirm(`למחוק לצמיתות את "${r.title}"? אי אפשר לשחזר.`) && run('נמחק.', () => act.remove(r.id))}>מחיקה</button>}
                        {r.url && (r.published ? <a href={r.url} target="_blank" rel="noreferrer">הצגה</a> : <a href={`/preview?path=${encodeURIComponent(r.url)}`} target="_blank" rel="noreferrer">תצוגה מקדימה</a>)}
                      </>
                    )}
                  </div>
                )}
              </td>
              {p.columns.map((c) => <td key={c.name} className="wn-wide">{c.name === 'createdAt' ? shortDate(r.createdAt) : r.cells[c.name] || '—'}</td>)}
              {p.isContent && <td className="wn-wide">{r.published ? 'פורסם' : 'עודכן'}<br />{shortDate(r.date)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="wn-tablenav"><span /><Pager page={p.page} total={p.totalPages} docs={p.totalDocs} go={(page) => go({ page })} /></div>
    </div>
  )
}

function Pager({ page, total, docs, go }: { page: number; total: number; docs: number; go: (page: number) => void }) {
  return (
    <div className="wn-pager">
      <span>{docs === 1 ? 'פריט אחד' : `${docs} פריטים`}</span>
      {total > 1 && (
        <>
          <button type="button" className="wn-btn wn-btn--outline" disabled={page <= 1} onClick={() => go(page - 1)} aria-label="העמוד הקודם">›</button>
          <span>{page} מתוך {total}</span>
          <button type="button" className="wn-btn wn-btn--outline" disabled={page >= total} onClick={() => go(page + 1)} aria-label="העמוד הבא">‹</button>
        </>
      )}
    </div>
  )
}

function QuickEdit({ row, span, canPublish, busy, cancel, save }: { row: Row; span: number; canPublish: boolean; busy: boolean; cancel: () => void; save: (body: Record<string, unknown>, asDraft: boolean) => void }) {
  return (
    <tr className="wn-quick">
      <td colSpan={span}>
        <form onSubmit={(e) => {
          e.preventDefault()
          const f = new FormData(e.currentTarget)
          const status = canPublish ? String(f.get('status')) : 'draft'
          const date = String(f.get('date') ?? '')
          // Only a post that was never published is saved as a draft version; otherwise the change goes live.
          save({ title: f.get('title'), slug: f.get('slug'), _status: status, ...(date ? { publishedAt: new Date(`${date}T09:00:00Z`).toISOString() } : {}) }, status === 'draft' && !row.published)
        }}>
          <h2>עריכה מהירה</h2>
          <label>כותרת<input name="title" defaultValue={row.title} required /></label>
          <label>כתובת<input name="slug" defaultValue={row.slug} dir="auto" /></label>
          <label>תאריך<input name="date" type="date" defaultValue={row.publishedAt?.slice(0, 10) ?? ''} /></label>
          {canPublish && <label>מצב<select name="status" defaultValue={row.published ? 'published' : 'draft'}><option value="published">מפורסם</option><option value="draft">טיוטה</option></select></label>}
          <div><button className="wn-btn" disabled={busy}>עדכון</button> <button type="button" className="wn-btn wn-btn--outline" onClick={cancel}>ביטול</button></div>
        </form>
      </td>
    </tr>
  )
}
