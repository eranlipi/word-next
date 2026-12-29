import { editable } from '@word-next/core/render'
import './visit.css'

type Props = { title?: string; hours?: { id?: string; day?: string; time?: string }[]; arrival?: string; mapLabel?: string; data?: unknown }

export default function Visit({ title, hours, arrival, mapLabel, data }: Props) {
  const { phone = '', address = '' } = (data ?? {}) as { phone?: string; address?: string }
  return (
    <section className="section wrap visit" id="visit">
      <h2 {...editable('title')}>{title}</h2>
      <table>
        <tbody>
          {hours?.map((x, i) => <tr key={x.id ?? i}><th scope="row" {...editable(`hours.${i}.day`)}>{x.day}</th><td {...editable(`hours.${i}.time`)}>{x.time}</td></tr>)}
        </tbody>
      </table>
      <div>
        {address && <p className="visit-address">{address}</p>}
        {phone && <p><a href={`tel:${phone.replace(/[^\d+]/g, '')}`} dir="ltr">{phone}</a></p>}
        {arrival && <p {...editable('arrival')}>{arrival}</p>}
        {address && mapLabel && <p><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`} target="_blank" rel="noopener noreferrer" {...editable('mapLabel')}>{mapLabel}</a></p>}
      </div>
    </section>
  )
}
