import { editable } from '@word-next/core/render'
import './faq.css'

type Item = { id?: string; question?: string; answer?: string }

export default function Faq({ title, items }: { title?: string; items?: Item[] }) {
  return (
    <section className="section narrow faq">
      {title && <h2 {...editable('title')}>{title}</h2>}
      {items?.map((x, i) => <details key={x.id ?? i}><summary>{x.question}</summary><p>{x.answer}</p></details>)}
    </section>
  )
}
