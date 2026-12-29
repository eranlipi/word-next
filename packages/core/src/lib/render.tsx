import React from 'react'
import { safeHref } from './href'

export { safeHref } from './href'

/** Marks an element as editable in place in the block editor. Spread it on the element that shows the field. */
export const editable = (field: string) => ({ 'data-wn-field': field })

type Mark = { type: string; attrs?: Record<string, unknown> }
export type RichNode = { type?: string; text?: string; marks?: Mark[]; attrs?: Record<string, unknown>; content?: RichNode[] }

const mark = (node: React.ReactNode, m: Mark): React.ReactNode => {
  switch (m.type) {
    case 'bold': return <strong>{node}</strong>
    case 'italic': return <em>{node}</em>
    case 'underline': return <u>{node}</u>
    case 'strike': return <s>{node}</s>
    case 'code': return <code>{node}</code>
    case 'link': {
      const href = safeHref(m.attrs?.href)
      const external = /^https?:/i.test(href)
      return <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{node}</a>
    }
    default: return node
  }
}

const children = (node: RichNode) => (node.content ?? []).map((c, i) => <Node key={i} node={c} />)

function Node({ node }: { node: RichNode }): React.ReactNode {
  switch (node.type) {
    case 'text': return (node.marks ?? []).reduce<React.ReactNode>(mark, node.text ?? '')
    case 'paragraph': return <p>{node.content?.length ? children(node) : <br />}</p>
    case 'heading': {
      const level = Math.min(4, Math.max(2, Number(node.attrs?.level) || 2))
      const Tag = `h${level}` as 'h2' | 'h3' | 'h4'
      return <Tag>{children(node)}</Tag>
    }
    case 'bulletList': return <ul>{children(node)}</ul>
    case 'orderedList': return <ol>{children(node)}</ol>
    case 'listItem': return <li>{children(node)}</li>
    case 'blockquote': return <blockquote>{children(node)}</blockquote>
    case 'codeBlock': return <pre><code>{children(node)}</code></pre>
    case 'horizontalRule': return <hr />
    case 'hardBreak': return <br />
    default: return <>{children(node)}</>
  }
}

/** Renders rich text from its JSON. No HTML is ever injected, so content cannot carry scripts. */
export function RichText({ value, field, className }: { value: unknown; field: string; className?: string }) {
  const doc = value as RichNode | null | undefined
  return (
    <div className={className} data-wn-richtext={field}>
      {doc?.content ? children(doc) : null}
    </div>
  )
}

export type MediaDoc = { id: number | string; url?: string | null; alt?: string | null; width?: number | null; height?: number | null; sizes?: Record<string, { url?: string | null; width?: number | null } | undefined> }

/** An image from the media library, with its smaller sizes and alt text. */
export function Media({ media, className, sizes = '100vw', priority }: { media: unknown; className?: string; sizes?: string; priority?: boolean }) {
  const m = media && typeof media === 'object' ? (media as MediaDoc) : null
  if (!m?.url) return null
  const srcSet = [...Object.values(m.sizes ?? {}), { url: m.url, width: m.width }]
    .filter((s): s is { url: string; width: number } => Boolean(s?.url && s?.width))
    .map((s) => `${s.url} ${s.width}w`)
    .join(', ')
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={m.url} srcSet={srcSet || undefined} sizes={sizes} alt={m.alt ?? ''} width={m.width ?? undefined} height={m.height ?? undefined}
      loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} decoding="async" className={className} />
  )
}
