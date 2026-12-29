import { editable } from '@word-next/core/render'
import { ContactForm } from './Form'
import './form.css'

export default function ContactFormBlock({ title, text, consent }: { title?: string; text?: string; consent?: string }) {
  return (
    <section className="section narrow" id="contact">
      {title && <h2 {...editable('title')}>{title}</h2>}
      {text && <p className="lead" {...editable('text')}>{text}</p>}
      <ContactForm consent={consent} />
    </section>
  )
}
