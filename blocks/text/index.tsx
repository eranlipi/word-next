import { RichText } from '@word-next/core/render'

export default function Text({ content }: { content?: unknown }) {
  return <section className="section text-block"><RichText className="narrow prose" field="content" value={content} /></section>
}
