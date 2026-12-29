import { APIError, type CollectionConfig } from 'payload'
import { anyone, defineModule, editors, say } from '@word-next/core'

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
        const state = (await req.payload.findGlobal({ slug: 'module-state' as never, req })) as { state?: Record<string, boolean> }
        if (state.state?.forms === false) throw new APIError(say({ en: 'This form is closed.', he: 'הטופס סגור.' }, req.i18n.language), 403, undefined, true)
        // People never see this field. Only bots fill it in.
        if (data?.website) throw new APIError(say({ en: 'The message was not sent.', he: 'ההודעה לא נשלחה.' }, req.i18n.language), 400, undefined, true)
        const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local'
        if (tooMany(ip)) throw new APIError(say({ en: 'Too many messages were sent. Try again in a few minutes.', he: 'נשלחו יותר מדי הודעות. אפשר לנסות שוב בעוד כמה דקות.' }, req.i18n.language), 429, undefined, true)
        return data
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

export default defineModule({
  slug: 'forms',
  label: { en: 'Forms and messages', he: 'טפסים ופניות' },
  description: { en: 'Adds a contact form block and keeps what people send on the Messages screen.', he: 'מוסיף בלוק של טופס יצירת קשר ושומר את הפניות במסך "פניות".' },
  version: '0.1.0',
  collections: [submissions],
  nav: [{ label: { en: 'Messages', he: 'פניות' }, href: '/collections/form-submissions' }],
})
