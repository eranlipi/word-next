import { editable } from '@word-next/core/render'

type Item = { id?: string; quote?: string; name?: string; role?: string }

export default function Testimonials({ title, items }: { title?: string; items?: Item[] }) {
  return (
    <section className="section wrap">
      {title && <h2 {...editable('title')}>{title}</h2>}
      <ul className="cards">
        {items?.map((x, i) => (
          <li className="card" key={x.id ?? i}>
            <div>
              <blockquote style={{ margin: '0 0 1rem' }} {...editable(`items.${i}.quote`)}>{x.quote}</blockquote>
              <p><strong>{x.name}</strong>{x.role && <span className="meta"> · {x.role}</span>}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
