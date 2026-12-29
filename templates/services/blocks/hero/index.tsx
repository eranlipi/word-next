import { editable, Media, safeHref } from '@word-next/core/render'
import type { CSSProperties } from 'react'
import './hero.css'

type Props = { title?: string; text?: string; callLabel?: string; hours?: string; buttonLabel?: string; buttonLink?: string; image?: unknown; data?: unknown }

export default function Hero({ title, text, callLabel, hours, buttonLabel, buttonLink, image, data }: Props) {
  const phone = (data as { phone?: string } | undefined)?.phone
  return (
    <section className="hero">
      <div className="wrap" data-image={Boolean(image) || undefined}>
        <div className="hero-copy">
          <h1 {...editable('title')}>{title}</h1>
          {text && <p className="hero-text" {...editable('text')}>{text}</p>}
          {phone && (
            <div className="hero-call">
              {callLabel && <p {...editable('callLabel')}>{callLabel}</p>}
              <a className="call" href={`tel:${phone.replace(/[^\d+]/g, '')}`} dir="ltr" style={{ '--digits': phone.length } as CSSProperties}>{phone}</a>
              {hours && <p {...editable('hours')}>{hours}</p>}
            </div>
          )}
          {buttonLabel && <a className={phone ? 'hero-link' : 'call hero-button'} href={safeHref(buttonLink)} {...editable('buttonLabel')}>{buttonLabel}</a>}
        </div>
        <Media media={image} sizes="(max-width: 900px) 100vw, 460px" priority />
      </div>
    </section>
  )
}
