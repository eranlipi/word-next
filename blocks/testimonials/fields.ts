import { defineBlock } from '@word-next/core'

export default defineBlock({
  slug: 'testimonials', label: { en: 'Testimonials', he: 'המלצות' }, icon: '❝', category: { en: 'Content', he: 'תוכן' },
  fields: [
    { name: 'title', label: { en: 'Title', he: 'כותרת' }, type: 'text', defaultValue: { en: 'What customers say', he: 'לקוחות מספרים' } },
    {
      name: 'items', label: { en: 'Testimonials', he: 'המלצות' }, type: 'array',
      admin: { description: { en: 'Only real testimonials, with permission from the people who wrote them.', he: 'רק המלצות אמיתיות, באישור מי שכתב אותן.' } },
      fields: [{ name: 'quote', label: { en: 'Quote', he: 'ציטוט' }, type: 'textarea', required: true }, { name: 'name', label: { en: 'Name', he: 'שם' }, type: 'text', required: true }, { name: 'role', label: { en: 'Role or company', he: 'תפקיד או חברה' }, type: 'text' }],
    },
  ],
})
