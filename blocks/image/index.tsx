import { editable, Media } from '@word-next/core/render'

export default function Image({ image, caption, width }: { image?: unknown; caption?: string; width?: string }) {
  return (
    <figure className={`section image-block ${width === 'wide' ? 'wrap' : 'narrow'}`} style={{ marginBlock: 0 }}>
      <Media media={image} sizes={width === 'wide' ? '1120px' : '720px'} className="rounded" />
      {caption && <figcaption className="meta" {...editable('caption')}>{caption}</figcaption>}
    </figure>
  )
}
