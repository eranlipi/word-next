import { defineBlock } from '@word-next/core'

export default defineBlock({
  slug: 'cta', label: { en: 'Call to action', he: 'קריאה לפעולה' }, icon: '➤', category: { en: 'Layout', he: 'מבנה' },
  fields: [
    { name: 'title', label: { en: 'Title', he: 'כותרת' }, type: 'text', required: true, defaultValue: { en: 'Want to know more?', he: 'רוצים לשמוע עוד?' } },
    { name: 'text', label: { en: 'Text', he: 'טקסט' }, type: 'textarea' },
    { name: 'buttonLabel', label: { en: 'Button text', he: 'טקסט הכפתור' }, type: 'text', required: true, defaultValue: { en: 'Get in touch', he: 'יצירת קשר' } },
    { name: 'buttonLink', label: { en: 'Button link', he: 'קישור הכפתור' }, type: 'text', required: true, defaultValue: '/contact' },
  ],
})
