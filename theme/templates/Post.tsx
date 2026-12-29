import { Media } from '@word-next/core/render'
import { pathOf, getContext, RenderBlocks, type Doc } from '@word-next/core/site'
import React from 'react'
import { registry } from '@/blocks/registry'
import { formatDate } from '../format'

/** A single post, or a single item of a custom content type. */
export async function Post({ doc, collection }: { doc: Doc; collection: string; path: string }) {
  const { site } = await getContext()
  const author = (doc.author as { name?: string } | null)?.name
  const categories = (Array.isArray(doc.categories) ? doc.categories : []) as { id: number; name: string; slug: string }[]
  return (
    <article>
      <header className="narrow post-head">
        <h1>{doc.title}</h1>
        <p className="meta">
          {doc.publishedAt && <time dateTime={doc.publishedAt}>{formatDate(doc.publishedAt)}</time>}
          {collection === 'posts' && author && <> · {author}</>}
          {categories.map((c) => <React.Fragment key={c.id}> · <a href={pathOf('categories', c.slug, site)}>{c.name}</a></React.Fragment>)}
        </p>
        {Boolean(doc.excerpt) && <p className="lead">{String(doc.excerpt)}</p>}
        {Boolean(doc.image) && <div className="post-image"><Media media={doc.image} sizes="720px" priority /></div>}
      </header>
      <RenderBlocks blocks={doc.layout} registry={registry} />
    </article>
  )
}
