import { editable } from '@word-next/core/render'
import './steps.css'

type Item = { id?: string; title?: string; text?: string }

export default function Steps({ title, items }: { title?: string; items?: Item[] }) {
  return (
    <section className="section surface">
      <div className="wrap">
        <h2 {...editable('title')}>{title}</h2>
        <ol className="steps">
          {items?.map((x, i) => (
            <li key={x.id ?? i}>
              <h3 {...editable(`items.${i}.title`)}>{x.title}</h3>
              {x.text && <p {...editable(`items.${i}.text`)}>{x.text}</p>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
