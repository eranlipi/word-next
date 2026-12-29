import { editable } from '@word-next/core/render'
import { DocCard } from '@/theme/parts/DocCard'
import { strings } from '@/theme/strings'
import type { LatestPosts as Data } from './data'

export default function LatestPosts({ title, data }: { title?: string; data?: unknown }) {
  const { docs = [], path = '' } = (data ?? {}) as Partial<Data>
  return (
    <section className="section wrap">
      {title && <h2 {...editable('title')}>{title}</h2>}
      {docs.length ? <ul className="cards">{docs.map((d) => <DocCard key={d.id} doc={d} path={path} level={3} />)}</ul> : <p className="meta">{strings.empty}</p>}
    </section>
  )
}
