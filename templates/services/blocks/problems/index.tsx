import { editable } from '@word-next/core/render'
import './problems.css'

type Item = { id?: string; problem?: string; work?: string; price?: string }

export default function Problems({ title, items, note }: { title?: string; items?: Item[]; note?: string }) {
  return (
    <section className="section wrap" id="prices">
      <h2 {...editable('title')}>{title}</h2>
      <ul className="problems">
        {items?.map((x, i) => (
          <li key={x.id ?? i}>
            <h3 {...editable(`items.${i}.problem`)}>{x.problem}</h3>
            {x.work && <p {...editable(`items.${i}.work`)}>{x.work}</p>}
            {x.price && <strong {...editable(`items.${i}.price`)}>{x.price}</strong>}
          </li>
        ))}
      </ul>
      {note && <p className="problems-note" {...editable('note')}>{note}</p>}
    </section>
  )
}
