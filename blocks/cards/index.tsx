import { editable, Media, safeHref } from '@word-next/core/render'

type Item = { id?: string; title?: string; text?: string; link?: string; image?: unknown }

export default function Cards({ title, items }: { title?: string; items?: Item[] }) {
  return (
    <section className="section wrap">
      {title && <h2 {...editable('title')}>{title}</h2>}
      <ul className="cards">
        {items?.map((x, i) => (
          <li className="card" key={x.id ?? i}>
            <Media media={x.image} sizes="(max-width: 760px) 100vw, 370px" />
            <div>
              <h3>{x.link ? <a href={safeHref(x.link)} {...editable(`items.${i}.title`)}>{x.title}</a> : <span {...editable(`items.${i}.title`)}>{x.title}</span>}</h3>
              <p {...editable(`items.${i}.text`)}>{x.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
