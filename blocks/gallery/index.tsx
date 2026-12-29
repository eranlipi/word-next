import { editable, Media } from '@word-next/core/render'

type Item = { id?: string; image?: unknown; caption?: string }

export default function Gallery({ title, images }: { title?: string; images?: Item[] }) {
  return (
    <section className="section wrap">
      {title && <h2 {...editable('title')}>{title}</h2>}
      <ul className="cards">
        {images?.map((x, i) => (
          <li key={x.id ?? i}><figure style={{ margin: 0 }}><Media media={x.image} sizes="(max-width: 760px) 100vw, 370px" className="gallery-image" />{x.caption && <figcaption className="meta">{x.caption}</figcaption>}</figure></li>
        ))}
      </ul>
    </section>
  )
}
