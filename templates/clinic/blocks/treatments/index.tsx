import { editable } from '@word-next/core/render'
import './treatments.css'

type Item = { id?: string; name?: string; text?: string; length?: string }

export default function Treatments({ title, items }: { title?: string; items?: Item[] }) {
  return (
    <section className="section wrap" id="treatments">
      <h2 {...editable('title')}>{title}</h2>
      <ul className="treatments">
        {items?.map((x, i) => (
          <li key={x.id ?? i}>
            <h3 {...editable(`items.${i}.name`)}>{x.name}</h3>
            {x.text && <p {...editable(`items.${i}.text`)}>{x.text}</p>}
            {x.length && <p className="treatments-length" {...editable(`items.${i}.length`)}>{x.length}</p>}
          </li>
        ))}
      </ul>
    </section>
  )
}
