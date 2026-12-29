import { editable, Media } from '@word-next/core/render'
import './team.css'

type Item = { id?: string; name?: string; role?: string; text?: string; image?: unknown }

export default function Team({ title, items }: { title?: string; items?: Item[] }) {
  return (
    <section className="section surface" id="team">
      <div className="wrap">
        <h2 {...editable('title')}>{title}</h2>
        <ul className="team">
          {items?.map((x, i) => (
            <li key={x.id ?? i}>
              <Media media={x.image} sizes="(max-width: 760px) 100vw, 340px" />
              <h3 {...editable(`items.${i}.name`)}>{x.name}</h3>
              {x.role && <p className="team-role" {...editable(`items.${i}.role`)}>{x.role}</p>}
              {x.text && <p {...editable(`items.${i}.text`)}>{x.text}</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
