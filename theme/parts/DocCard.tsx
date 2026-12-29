import { Media } from '@word-next/core/render'
import React from 'react'
import { formatDate } from '../format'

export type CardDoc = { id: number | string; title?: string; slug?: string; excerpt?: unknown; image?: unknown; publishedAt?: string }

export function DocCard({ doc, path, level = 2 }: { doc: CardDoc; path: string; level?: 2 | 3 }) {
  const Title = `h${level}` as 'h2' | 'h3'
  return (
    <li className="card">
      <Media media={doc.image} sizes="(max-width: 760px) 100vw, 370px" />
      <div>
        <Title><a href={`/${path}/${doc.slug}`}>{doc.title}</a></Title>
        {doc.publishedAt && <p className="meta"><time dateTime={doc.publishedAt}>{formatDate(doc.publishedAt)}</time></p>}
        {Boolean(doc.excerpt) && <p>{String(doc.excerpt)}</p>}
      </div>
    </li>
  )
}
