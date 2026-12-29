import { editable, Media, safeHref } from '@word-next/core/render'
import './hero.css'

type Props = { title?: string; text?: string; buttonLabel?: string; buttonLink?: string; image?: unknown }

export default function Hero({ title, text, buttonLabel, buttonLink, image }: Props) {
  return (
    <section className="hero section surface">
      <div className="wrap" data-image={Boolean(image) || undefined}>
        <div>
          <h1 {...editable('title')}>{title}</h1>
          <p className="lead" {...editable('text')}>{text}</p>
          {buttonLabel && <a className="button" href={safeHref(buttonLink)} {...editable('buttonLabel')}>{buttonLabel}</a>}
        </div>
        <Media media={image} sizes="(max-width: 900px) 100vw, 540px" priority />
      </div>
    </section>
  )
}
