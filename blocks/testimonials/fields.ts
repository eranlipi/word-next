import { defineBlock } from '@word-next/core'

export default defineBlock({
  slug: 'testimonials', label: 'המלצות', icon: '❝', category: 'תוכן',
  fields: [
    { name: 'title', label: 'כותרת', type: 'text', defaultValue: 'לקוחות מספרים' },
    {
      name: 'items', label: 'המלצות', type: 'array',
      admin: { description: 'רק המלצות אמיתיות, באישור מי שכתב אותן.' },
      fields: [{ name: 'quote', label: 'ציטוט', type: 'textarea', required: true }, { name: 'name', label: 'שם', type: 'text', required: true }, { name: 'role', label: 'תפקיד או חברה', type: 'text' }],
    },
  ],
})
