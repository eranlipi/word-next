import { editable, safeHref } from '@word-next/core/render'

type Props = { title?: string; text?: string; buttonLabel?: string; buttonLink?: string }

export default function Cta({ title, text, buttonLabel, buttonLink }: Props) {
  return (
    <section className="section surface">
      <div className="narrow" style={{ textAlign: 'center' }}>
        <h2 {...editable('title')}>{title}</h2>
        {text && <p className="lead" {...editable('text')}>{text}</p>}
        <a className="button" href={safeHref(buttonLink)} {...editable('buttonLabel')}>{buttonLabel}</a>
      </div>
    </section>
  )
}
