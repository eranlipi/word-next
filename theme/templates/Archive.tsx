import type { Archive as ArchiveData } from '@word-next/core/site'
import React from 'react'
import { DocCard } from '../parts/DocCard'
import { strings } from '../strings'

export function Archive({ archive: a }: { archive: ArchiveData; home?: boolean }) {
  const base = a.collection === 'posts' ? a.path.split('/')[0] : a.path
  const link = (page: number) => (page === 1 ? `/${a.path}` : `/${a.path}/page/${page}`)
  return (
    <div className="wrap section">
      <h1>{a.title}</h1>
      {a.docs.length ? <ul className="cards">{a.docs.map((d) => <DocCard key={d.id} doc={d} path={base} />)}</ul> : <p className="lead">{strings.empty}</p>}
      {a.totalPages > 1 && (
        <nav className="pager" aria-label={strings.pages}>
          {a.page > 1 && <a href={link(a.page - 1)}>{strings.newer}</a>}
          <span>{strings.page} {a.page} {strings.of} {a.totalPages}</span>
          {a.page < a.totalPages && <a href={link(a.page + 1)}>{strings.older}</a>}
        </nav>
      )}
    </div>
  )
}
