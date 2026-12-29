import { editable, safeHref } from '@word-next/core/render'
import './areas.css'

type Item = { id?: string; name?: string; link?: string }

export default function Areas({ title, items, text }: { title?: string; items?: Item[]; text?: string }) {
  return (
    <section className="section wrap areas" id="areas">
      <h2 {...editable('title')}>{title}</h2>
      <div>
        <ul>
          {items?.map((x, i) => <li key={x.id ?? i}>{x.link ? <a href={safeHref(x.link)} {...editable(`items.${i}.name`)}>{x.name}</a> : <span {...editable(`items.${i}.name`)}>{x.name}</span>}</li>)}
        </ul>
        {text && <p {...editable('text')}>{text}</p>}
      </div>
    </section>
  )
}
