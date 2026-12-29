import { APIError, type CollectionConfig } from 'payload'
import { sendMail } from '@word-next/core/mail'
import { lang } from '@/site.locale'
import { anyone, definePlugin, editors, emit, say } from '@word-next/core'

// A simple brake on automated sending: 5 messages per address in 10 minutes, per server.
const recent = new Map<string, number[]>()
const tooMany = (key: string, now = Date.now()) => {
  const times = (recent.get(key) ?? []).filter((t) => now - t < 600_000)
  if (recent.size > 5000) recent.clear()
  recent.set(key, [...times, now])
  return times.length >= 5
}

const submissions: CollectionConfig = {
  slug: 'form-submissions',
  labels: { singular: { en: 'Message', he: 'פנייה' }, plural: { en: 'Messages', he: 'פניות' } },
  defaultSort: '-createdAt',
  access: { create: anyone, read: editors, update: () => false, delete: editors },
  admin: { useAsTitle: 'name', components: { views: { list: { Component: '@word-next/core/admin/ListView#ListView' } } } },
  custom: { wn: { columns: ['email', 'phone', 'createdAt'], readOnly: true } },
  hooks: {
    beforeValidate: [
      async ({ data, req, operation }) => {
        if (operation !== 'create') return data
        // People never see this field. Only bots fill it in.
        if (data?.website) throw new APIError(say({ en: 'The message was not sent.', he: 'ההודעה לא נשלחה.' }, req.i18n.language), 400, undefined, true)
        const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local'
        if (tooMany(ip)) throw new APIError(say({ en: 'Too many messages were sent. Try again in a few minutes.', he: 'נשלחו יותר מדי הודעות. אפשר לנסות שוב בעוד כמה דקות.' }, req.i18n.language), 429, undefined, true)
        return data
      },
    ],
    afterChange: [
      async ({ doc, operation, req }) => {
        if (operation === 'create') await emit('form.submitted', { doc, req })
        return doc
      },
    ],
  },
  fields: [
    { name: 'name', label: { en: 'Name', he: 'שם' }, type: 'text', required: true, maxLength: 120 },
    { name: 'email', label: { en: 'Email', he: 'אימייל' }, type: 'email', required: true },
    { name: 'phone', label: { en: 'Phone', he: 'טלפון' }, type: 'text', maxLength: 40 },
    { name: 'message', label: { en: 'Message', he: 'הודעה' }, type: 'textarea', required: true, maxLength: 5000 },
    { name: 'page', label: { en: 'Sent from page', he: 'נשלח מהעמוד' }, type: 'text', maxLength: 300 },
    { name: 'consent', label: { en: 'Consent text they accepted', he: 'נוסח ההסכמה שאושר' }, type: 'textarea', maxLength: 2000 },
    { name: 'website', type: 'text', virtual: true, admin: { hidden: true } },
  ],
}

export default definePlugin({
  slug: 'forms',
  label: { en: 'Forms and messages', he: 'טפסים ופניות' },
  description: { en: 'Adds a contact form block, keeps what people send on the Messages screen and emails it to you.', he: 'מוסיף בלוק של טופס יצירת קשר שומר את הפניות במסך "פניות" ושולח אותן במייל.' },
  version: '0.1.0',
  author: 'word-next',
  defaultEnabled: true,
  collections: [submissions],
  on: {
    'form.submitted': ({ doc, req }) => {
      const line = (label: { en: string; he: string }, value: unknown) => (value ? `${say(label, lang)}: ${String(value)}\n` : '')
      const text = `${line({ en: 'Name', he: 'שם' }, doc.name)}${line({ en: 'Email', he: 'אימייל' }, doc.email)}${line({ en: 'Phone', he: 'טלפון' }, doc.phone)}${line({ en: 'Page', he: 'עמוד' }, doc.page)}\n${String(doc.message ?? '')}\n\n${process.env.SITE_URL ?? ''}/admin/collections/form-submissions/${String(doc.id)}`
      // The visitor does not wait for the mail server, and the message is already saved if it fails.
      void sendMail(req.payload, { subject: `${say({ en: 'New message from the site', he: 'פנייה חדשה מהאתר' }, lang)}: ${String(doc.name ?? '')}`, text, replyTo: String(doc.email ?? '') || undefined })
        .catch((e: Error) => req.payload.logger.error({ msg: e.message }))
    },
  },
  nav: [{ label: { en: 'Messages', he: 'פניות' }, href: '/collections/form-submissions' }],
})
