import { APIError, type CollectionConfig } from 'payload'
import { anyone, defineModule, editors } from '@word-next/core'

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
  labels: { singular: 'פנייה', plural: 'פניות' },
  defaultSort: '-createdAt',
  access: { create: anyone, read: editors, update: () => false, delete: editors },
  admin: { useAsTitle: 'name', components: { views: { list: { Component: '@word-next/core/admin/ListView#ListView' } } } },
  custom: { wn: { columns: ['email', 'phone', 'createdAt'], readOnly: true } },
  hooks: {
    beforeValidate: [
      async ({ data, req, operation }) => {
        if (operation !== 'create') return data
        const state = (await req.payload.findGlobal({ slug: 'module-state' as never, req })) as { state?: Record<string, boolean> }
        if (state.state?.forms === false) throw new APIError('הטופס סגור.', 403, undefined, true)
        // People never see this field. Only bots fill it in.
        if (data?.website) throw new APIError('ההודעה לא נשלחה.', 400, undefined, true)
        const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local'
        if (tooMany(ip)) throw new APIError('נשלחו יותר מדי הודעות. אפשר לנסות שוב בעוד כמה דקות.', 429, undefined, true)
        return data
      },
    ],
  },
  fields: [
    { name: 'name', label: 'שם', type: 'text', required: true, maxLength: 120 },
    { name: 'email', label: 'אימייל', type: 'email', required: true },
    { name: 'phone', label: 'טלפון', type: 'text', maxLength: 40 },
    { name: 'message', label: 'הודעה', type: 'textarea', required: true, maxLength: 5000 },
    { name: 'page', label: 'נשלח מהעמוד', type: 'text', maxLength: 300 },
    { name: 'consent', label: 'נוסח ההסכמה שאושר', type: 'textarea', maxLength: 2000 },
    { name: 'website', type: 'text', virtual: true, admin: { hidden: true } },
  ],
}

export default defineModule({
  slug: 'forms',
  label: 'טפסים ופניות',
  description: 'מוסיף בלוק של טופס יצירת קשר ושומר את הפניות במסך "פניות".',
  version: '0.1.0',
  collections: [submissions],
  nav: [{ label: 'פניות', href: '/collections/form-submissions' }],
})
